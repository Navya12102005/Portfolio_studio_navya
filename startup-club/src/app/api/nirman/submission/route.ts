import { json, limited } from "@/lib/http";
import { store } from "@/lib/store";
import { safeEqual, sha256 } from "@/lib/crypto";
import { submissionOpen } from "@/lib/dates";
import { saveUpload } from "@/lib/uploads";

export async function POST(req: Request) {
  const rl = limited(req, "nsub", 10, 30 * 60_000);
  if (rl) return rl;
  if (!submissionOpen()) return json({ error: "PPT submissions are closed." }, 403);
  if (Number(req.headers.get("content-length") ?? 0) > 12 * 1024 * 1024) return json({ error: "Upload too large" }, 413);
  let form: FormData;
  try { form = await req.formData(); } catch { return json({ error: "Invalid request" }, 400); }
  const id = String(form.get("teamId") ?? ""), key = String(form.get("key") ?? ""), file = form.get("ppt");
  const team = await store.getTeam(id);
  // Same error for unknown team and wrong key so ids cannot be probed.
  if (!team || !safeEqual(sha256(key), team.keyHash)) return json({ error: "Invalid link" }, 403);
  if (!(file instanceof File) || !file.size) return json({ error: "Choose a file" }, 422);
  const up = await saveUpload("ppt", file);
  if (!up.ok) return json({ error: up.error }, 422);
  await store.updateTeam(id, (t) => {
    t.ppt = { file: up.name, originalName: up.originalName, size: up.size, uploadedAt: new Date().toISOString() };
    t.log.push({ at: new Date().toISOString(), round: 1, kind: "ppt", subject: "PPT uploaded" });
  });
  return json({ ok: true, name: up.originalName });
}
