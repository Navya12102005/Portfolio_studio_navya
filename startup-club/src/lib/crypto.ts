import "server-only";
import { createHash, createHmac, randomBytes, randomInt, scryptSync, timingSafeEqual } from "node:crypto";
import { env } from "./env";

const b64url = (b: Buffer) => b.toString("base64url");

export const randomId = (prefix: string, bytes = 12) => `${prefix}_${b64url(randomBytes(bytes))}`;
export const randomToken = (bytes = 24) => b64url(randomBytes(bytes));
export const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

export function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return timingSafeEqual(ab, bb);
}

export function hmac(secret: string, data: string): string {
  return createHmac("sha256", secret).update(data).digest("base64url");
}

// ---------------------------------------------------------------- tickets
// No 0/O/1/I/L so codes survive being read aloud at the gate.
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
export function newTicketCode(): string {
  let s = "";
  for (let i = 0; i < 8; i++) s += ALPHABET[randomInt(ALPHABET.length)];
  return `SS27-${s}`;
}
export function newBookingRef(): string {
  let s = "";
  for (let i = 0; i < 6; i++) s += ALPHABET[randomInt(ALPHABET.length)];
  return `BK-${s}`;
}

/** QR payload = code + short signature, so a QR cannot be forged from a guessed code. */
export function ticketToken(code: string): string {
  return `${code}.${hmac(env.ticketSecret, `ticket:${code}`).slice(0, 12)}`;
}
export function parseTicketToken(input: string): { code: string; signed: boolean } | null {
  const v = input.trim().toUpperCase().replace(/\s+/g, "");
  const m = /^(SS27-[A-Z0-9]{8})$/.exec(v);
  if (m) return { code: m[1], signed: false }; // manual entry by an authenticated admin
  const raw = input.trim();
  const dot = raw.lastIndexOf(".");
  if (dot < 0) return null;
  const code = raw.slice(0, dot).toUpperCase();
  const sig = raw.slice(dot + 1);
  if (!/^SS27-[A-Z0-9]{8}$/.test(code)) return null;
  const expected = hmac(env.ticketSecret, `ticket:${code}`).slice(0, 12);
  return safeEqual(sig, expected) ? { code, signed: true } : null;
}

// ---------------------------------------------------------------- passwords
export function verifyAdminPassword(candidate: string): boolean {
  const hash = env.adminPasswordHash();
  if (hash) {
    const [scheme, salt, expected] = hash.split("$");
    if (scheme !== "scrypt" || !salt || !expected) return false;
    const got = scryptSync(candidate, salt, 32).toString("hex");
    return safeEqual(got, expected);
  }
  const plain = env.adminPassword();
  if (!plain || plain === "change-me") return false;
  if (env.isProd) return false; // production must use a hash
  return safeEqual(candidate, plain);
}
