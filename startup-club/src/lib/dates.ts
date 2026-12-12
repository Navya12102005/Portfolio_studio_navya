import { site } from "@/config/site";
import { env } from "./env";

export type RegState = "upcoming" | "open" | "closed";

export function nirmanRegistration(now = new Date()): { state: RegState; opens: Date; closes: Date; submissionCloses: Date } {
  const opens = new Date(site.nirman.registrationOpens);
  const closes = new Date(site.nirman.registrationCloses);
  const submissionCloses = new Date(site.nirman.submissionCloses);
  let state: RegState = now < opens ? "upcoming" : now <= closes ? "open" : "closed";
  if (env.nirmanIgnoreWindow()) state = "open";
  return { state, opens, closes, submissionCloses };
}

export function submissionOpen(now = new Date()): boolean {
  if (env.nirmanIgnoreWindow()) return true;
  const { opens, submissionCloses } = nirmanRegistration(now);
  return now >= opens && now <= submissionCloses;
}
