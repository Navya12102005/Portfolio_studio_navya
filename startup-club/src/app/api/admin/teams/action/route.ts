import { site } from "@/config/site";
import { json, readJson, requireAdmin } from "@/lib/http";
import { teamActionSchema } from "@/lib/validation";
import { store } from "@/lib/store";
import { notifyTeam } from "@/lib/nirman-service";

/** Advance / eliminate / message selected teams and optionally email each team leader. */
export async function POST(req: Request) {
  const deny = await requireAdmin(req); if (deny) return deny;
  const p = teamActionSchema.safeParse(await readJson(req));
  if (!p.success) return json({ error: "Invalid request" }, 400);
  const { ids, action, round, message, sendEmail } = p.data;
  const title = site.nirman.rounds[round - 1]?.title ?? `Round ${round}`;
  let updated = 0, emailed = 0;
  for (const id of ids) {
    const subject =
      action === "advance" ? `Nirman 2.0: you advance to Round ${round}` :
      action === "eliminate" ? `Nirman 2.0: update on Round ${round}` : `Nirman 2.0: a message for your team`;
    const body =
      message ||
      (action === "advance" ? `Congratulations! Your team has advanced to Round ${round}: ${title}. Check the schedule on the Nirman 2.0 page.` :
       action === "eliminate" ? `Thank you for taking part. Your team will not continue beyond Round ${round}. We hope to see you at S²-27 and in the next edition.` : "");
    if (!body) continue;
    const t = await store.updateTeam(id, (t) => {
      if (action === "advance") { t.round = round as 1 | 2 | 3 | 4; t.status = "active"; }
      if (action === "eliminate") { t.round = round as 1 | 2 | 3 | 4; t.status = "eliminated"; }
      t.log.push({ at: new Date().toISOString(), round, kind: action, subject });
    });
    if (!t) continue;
    updated++;
    if (sendEmail && (await notifyTeam(t, round, subject, body))) emailed++;
  }
  return json({ updated, emailed });
}
