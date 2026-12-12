import { requireAdmin } from "@/lib/http";
import { store } from "@/lib/store";
import { MIME, readUpload } from "@/lib/uploads";

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const deny = await requireAdmin(req); if (deny) return deny;
  const team = await store.getTeam((await ctx.params).id);
  if (!team?.ppt) return new Response("Not found", { status: 404 });
  const f = await readUpload("ppt", team.ppt.file);
  if (!f) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(f.data), {
    headers: { "Content-Type": MIME[f.ext] ?? "application/octet-stream", "Content-Disposition": `attachment; filename="${team.ref}-${team.ppt.originalName.replace(/"/g, "")}"`, "X-Content-Type-Options": "nosniff" },
  });
}
