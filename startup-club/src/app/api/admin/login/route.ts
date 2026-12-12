import { json, limited, readJson, sameOrigin } from "@/lib/http";
import { loginSchema } from "@/lib/validation";
import { checkCredentials, startSession } from "@/lib/auth";

export async function POST(req: Request) {
  const rl = limited(req, "login", 6, 15 * 60_000);
  if (rl) return rl;
  if (!sameOrigin(req)) return json({ error: "Bad origin" }, 403);
  const p = loginSchema.safeParse(await readJson(req, 2000));
  if (!p.success || !checkCredentials(p.data.email, p.data.password)) return json({ error: "Incorrect email or password" }, 401);
  await startSession(p.data.email);
  return json({ ok: true });
}
