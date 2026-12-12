import { MIME, readUpload } from "@/lib/uploads";
export async function GET(_: Request, ctx: { params: Promise<{ name: string }> }) {
  const f = await readUpload("img", (await ctx.params).name);
  if (!f || !MIME[f.ext]?.startsWith("image/")) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(f.data), { headers: { "Content-Type": MIME[f.ext], "Cache-Control": "public, max-age=86400", "X-Content-Type-Options": "nosniff" } });
}
