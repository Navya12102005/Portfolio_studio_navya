import "server-only";
import { NextResponse } from "next/server";
import { hit } from "./ratelimit";
import { env } from "./env";

export const json = (data: unknown, status = 200, headers?: Record<string, string>) =>
  NextResponse.json(data, { status, headers: { "Cache-Control": "no-store", ...headers } });

export function clientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  return (xff?.split(",")[0] ?? req.headers.get("x-real-ip") ?? "local").trim();
}

/** Returns a 429 response if the caller is over the limit, otherwise null. */
export function limited(req: Request, name: string, limit: number, windowMs: number) {
  const r = hit(`${name}:${clientIp(req)}`, limit, windowMs);
  if (r.ok) return null;
  return json({ error: "Too many requests. Please wait a moment and try again." }, 429, { "Retry-After": String(r.retryAfter) });
}

/** Parse a JSON body with a size cap. Returns null on any problem. */
export async function readJson(req: Request, maxBytes = 64_000): Promise<unknown | null> {
  const len = Number(req.headers.get("content-length") ?? 0);
  if (len > maxBytes) return null;
  try {
    const text = await req.text();
    if (text.length > maxBytes) return null;
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/** Cookie-authenticated state changes must come from our own origin. */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return !env.isProd; // non-browser clients (scripts) have no Origin; allow only outside production
  try {
    return new URL(origin).host === (req.headers.get("x-forwarded-host") ?? req.headers.get("host"));
  } catch {
    return false;
  }
}

import { isAdmin } from "./auth";
/** Returns an error response unless the caller is a logged-in admin (and, for writes, same-origin). */
export async function requireAdmin(req: Request): Promise<Response | null> {
  if (!(await isAdmin())) return json({ error: "Unauthorized" }, 401);
  if (req.method !== "GET" && !sameOrigin(req)) return json({ error: "Bad origin" }, 403);
  return null;
}
