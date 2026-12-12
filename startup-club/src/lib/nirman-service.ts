import "server-only";
import { site } from "@/config/site";
import { env } from "./env";
import { randomId, randomToken, sha256 } from "./crypto";
import { esc, layout, sendMail } from "./email";
import { store } from "./store";
import type { NirmanTeam } from "./types";
import type { z } from "zod";
import type { teamSchema } from "./validation";

export const isVitBhopal = (college: string) => /vit\s*,?\s*bhopal|vitb\b|vit-?bhopal/i.test(college);

export async function registerTeam(input: z.infer<typeof teamSchema>, ppt?: NirmanTeam["ppt"]) {
  const key = randomToken(18);
  const now = new Date().toISOString();
  const team: NirmanTeam = {
    id: randomId("tm", 12),
    ref: "NR-" + randomToken(4).replace(/[^A-Za-z0-9]/g, "A").slice(0, 6).toUpperCase(),
    name: input.name,
    nameKey: input.name.toLowerCase().replace(/[^a-z0-9]/g, ""),
    track: input.track,
    members: input.members,
    idea: input.idea,
    internal: isVitBhopal(input.members[0].college),
    ppt,
    keyHash: sha256(key),
    createdAt: now,
    round: 1,
    status: "active",
    log: [{ at: now, round: 1, kind: "registered", subject: "Registered for Nirman 2.0" }],
  };
  const r = await store.createTeam(team, site.nirman.maxTeams);
  if (r.kind !== "created") return r;
  const link = `${env.siteUrl()}/nirman/submission/${team.id}?key=${key}`;
  await sendMail({
    to: input.members[0].email!,
    subject: `Nirman 2.0 registration confirmed: ${team.name}`,
    html: layout(
      "You are registered for Nirman 2.0",
      `<p>Team <b>${esc(team.name)}</b> (${team.track === "HW" ? "Hardware" : "Software"} track) is registered. Reference: <b>${esc(team.ref)}</b>.</p>
       <p>${ppt ? "We received your idea deck." : "We have not received your idea deck yet."} You can upload or replace it until ${site.nirman.rounds[0].window.split("·")[1]?.trim() ?? "10 Jan"} using your private link:</p>
       <p><a href="${link}">${link}</a></p><p>Keep this link private: anyone with it can replace your deck.</p>`,
    ),
    text: `Team ${team.name} is registered for Nirman 2.0 (ref ${team.ref}).\nUpload or replace your PPT until 10 Jan: ${link}`,
  });
  return { kind: "created" as const, team, key, link };
}

export async function notifyTeam(team: NirmanTeam, round: number, subject: string, message: string) {
  const lead = team.members[0];
  if (!lead.email) return false;
  return sendMail({
    to: lead.email,
    subject,
    html: layout(subject, `<p>Hi ${esc(lead.name)},</p><p>${esc(message).replace(/\n/g, "<br>")}</p><p>Team: <b>${esc(team.name)}</b> (${esc(team.ref)})</p>`),
    text: `${message}\n\nTeam: ${team.name} (${team.ref})`,
  });
}
