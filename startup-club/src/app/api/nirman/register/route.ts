import { site } from "@/config/site";
import { json, limited } from "@/lib/http";
import { flattenIssues, teamSchema } from "@/lib/validation";
import { nirmanRegistration } from "@/lib/dates";
import { saveUpload } from "@/lib/uploads";
import { registerTeam } from "@/lib/nirman-service";

export async function POST(req: Request) {
  const rl = limited(req, "nirman", 6, 30 * 60_000);
  if (rl) return rl;
  const { state } = nirmanRegistration();
  if (state !== "open") return json({ error: state === "upcoming" ? "Registration has not opened yet." : "Registration is closed." }, 403);
  if (Number(req.headers.get("content-length") ?? 0) > 12 * 1024 * 1024) return json({ error: "Upload too large" }, 413);
  let form: FormData;
  try { form = await req.formData(); } catch { return json({ error: "Invalid request" }, 400); }
  let raw: unknown;
  try { raw = JSON.parse(String(form.get("payload") ?? "")); } catch { return json({ error: "Invalid request" }, 400); }
  const parsed = teamSchema.safeParse(raw);
  if (!parsed.success) return json({ error: "Please fix the highlighted fields", fields: flattenIssues(parsed.error) }, 422);

  let ppt;
  const file = form.get("ppt");
  if (file instanceof File && file.size > 0) {
    const up = await saveUpload("ppt", file);
    if (!up.ok) return json({ error: up.error, fields: { ppt: up.error } }, 422);
    ppt = { file: up.name, originalName: up.originalName, size: up.size, uploadedAt: new Date().toISOString() };
  }
  const r = await registerTeam(parsed.data, ppt);
  if (r.kind === "full") return json({ error: `All ${site.nirman.maxTeams} team slots are taken.` }, 409);
  if (r.kind === "duplicate") return json({ error: "That team name is already registered.", fields: { name: "Team name already taken" } }, 409);
  return json({ teamId: r.team.id, ref: r.team.ref, submissionLink: r.link }, 201);
}
