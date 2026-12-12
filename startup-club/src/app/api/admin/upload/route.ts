import { json, requireAdmin } from "@/lib/http";
import { saveUpload } from "@/lib/uploads";

/** Image upload for team photos and gallery. Returns a URL to paste into the item. */
export async function POST(req: Request) {
  const deny = await requireAdmin(req); if (deny) return deny;
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return json({ error: "Choose an image" }, 422);
  const up = await saveUpload("img", file);
  if (!up.ok) return json({ error: up.error }, 422);
  return json({ url: `/uploads/img/${up.name}` });
}
