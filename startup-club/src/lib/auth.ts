import "server-only";
import { cookies } from "next/headers";
import { env } from "./env";
import { hmac, safeEqual, verifyAdminPassword } from "./crypto";

const COOKIE = "sc_admin";
const TTL_S = 60 * 60 * 8;

const sign = (payload: string) => `${payload}.${hmac(env.sessionSecret, `session:${payload}`)}`;

export function checkCredentials(email: string, password: string): boolean {
  const want = env.adminEmail();
  // Always run the password check so timing does not reveal whether the email matched.
  const passOk = verifyAdminPassword(password);
  return !!want && safeEqual(email.trim().toLowerCase(), want) && passOk;
}

export async function startSession(email: string) {
  const payload = Buffer.from(JSON.stringify({ e: email.toLowerCase(), x: Date.now() + TTL_S * 1000 })).toString("base64url");
  (await cookies()).set(COOKIE, sign(payload), {
    httpOnly: true,
    sameSite: "strict",
    secure: env.isProd,
    path: "/",
    maxAge: TTL_S,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin(): Promise<boolean> {
  const v = (await cookies()).get(COOKIE)?.value;
  if (!v) return false;
  const dot = v.lastIndexOf(".");
  if (dot < 0) return false;
  const payload = v.slice(0, dot);
  if (!safeEqual(v, sign(payload))) return false;
  try {
    const { e, x } = JSON.parse(Buffer.from(payload, "base64url").toString());
    return typeof x === "number" && x > Date.now() && e === env.adminEmail();
  } catch {
    return false;
  }
}
