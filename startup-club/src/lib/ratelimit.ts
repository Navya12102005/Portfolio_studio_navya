// In-memory sliding-window limiter. Good enough for one Node process.
// On Vercel (many short-lived instances) swap `hit` for Upstash Redis / Vercel KV, see README.
const buckets: Map<string, number[]> = ((globalThis as any).__rl ??= new Map());

export function hit(key: string, limit: number, windowMs: number): { ok: boolean; retryAfter: number } {
  const now = Date.now();
  const arr = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (arr.length >= limit) {
    buckets.set(key, arr);
    return { ok: false, retryAfter: Math.ceil((windowMs - (now - arr[0])) / 1000) };
  }
  arr.push(now);
  buckets.set(key, arr);
  if (buckets.size > 5000) for (const [k, v] of buckets) if (!v.length || now - v[v.length - 1] > windowMs) buckets.delete(k);
  return { ok: true, retryAfter: 0 };
}
