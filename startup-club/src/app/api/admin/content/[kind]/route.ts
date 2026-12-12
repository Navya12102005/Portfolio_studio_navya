import { z } from "zod";
import { json, readJson, requireAdmin } from "@/lib/http";
import { store } from "@/lib/store";
import { flattenIssues, galleryItemSchema, teamCardSchema } from "@/lib/validation";
import { randomId } from "@/lib/crypto";

const kinds = z.enum(["team", "gallery"]);

export async function GET(req: Request, ctx: { params: Promise<{ kind: string }> }) {
  const deny = await requireAdmin(req); if (deny) return deny;
  const k = kinds.safeParse((await ctx.params).kind);
  if (!k.success) return json({ error: "Not found" }, 404);
  return json({ items: k.data === "team" ? await store.listContent("team") : await store.listContent("gallery") });
}

export async function POST(req: Request, ctx: { params: Promise<{ kind: string }> }) {
  const deny = await requireAdmin(req); if (deny) return deny;
  const k = kinds.safeParse((await ctx.params).kind);
  if (!k.success) return json({ error: "Not found" }, 404);
  const schema = k.data === "team" ? teamCardSchema : galleryItemSchema;
  const p = schema.safeParse(await readJson(req));
  if (!p.success) return json({ error: "Please fix the highlighted fields", fields: flattenIssues(p.error) }, 422);
  const item = { ...p.data, id: p.data.id || randomId(k.data === "team" ? "t" : "g", 6) };
  await store.upsertContent(k.data, item as any);
  return json({ item });
}

export async function DELETE(req: Request, ctx: { params: Promise<{ kind: string }> }) {
  const deny = await requireAdmin(req); if (deny) return deny;
  const k = kinds.safeParse((await ctx.params).kind);
  const id = new URL(req.url).searchParams.get("id") ?? "";
  if (!k.success || !id) return json({ error: "Invalid request" }, 400);
  return json({ deleted: await store.deleteContent(k.data, id) });
}
