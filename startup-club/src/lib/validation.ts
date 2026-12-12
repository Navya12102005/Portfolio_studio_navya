import { z } from "zod";
import { site } from "@/config/site";

// Strip control characters and collapse whitespace; reject anything that becomes empty.
const clean = (max: number, min = 1) =>
  z
    .string()
    .transform((s) => s.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim())
    .pipe(z.string().min(min, "Required").max(max, `Max ${max} characters`));

const email = z
  .string()
  .transform((s) => s.trim().toLowerCase())
  .pipe(z.email("Enter a valid email address").max(120));

// Indian mobile: optional +91/0 prefix, then 10 digits starting 6-9.
const phone = z
  .string()
  .transform((s) => s.replace(/[\s-]/g, ""))
  .pipe(z.string().regex(/^(?:\+91|91|0)?[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"))
  .transform((s) => s.slice(-10));

export const attendeeSchema = z.object({
  name: clean(80, 2),
  email,
  phone,
  college: clean(120, 2),
  branchYear: clean(60),
});

export const extraAttendeeSchema = z.object({
  name: clean(80, 2),
  email: email.or(z.literal("").transform(() => "")).optional().default(""),
  college: clean(120, 2),
  branchYear: clean(60),
});

export const bookingSchema = z
  .object({
    idemKey: z.string().min(8).max(64).regex(/^[A-Za-z0-9_-]+$/),
    audience: z.enum(["vit", "external"]),
    scope: z.enum(["day1", "day2", "full"]),
    quantity: z.number().int().min(1).max(site.tickets.maxPerBooking),
    buyer: attendeeSchema,
    extras: z.array(extraAttendeeSchema).max(site.tickets.maxPerBooking - 1),
    // Informational only; the server recomputes the real total.
    clientTotalPaise: z.number().int().optional(),
  })
  .refine((v) => v.extras.length === v.quantity - 1, { message: "Provide details for every ticket", path: ["extras"] });

const member = z.object({
  name: clean(80, 2),
  email: email.or(z.literal("")).optional().default(""),
  phone: phone.or(z.literal("")).optional().default(""),
  college: clean(120, 2),
  branch: clean(60),
  year: clean(20),
});

export const teamSchema = z
  .object({
    name: clean(60, 2),
    track: z.enum(["HW", "SW"]),
    idea: clean(1200, 50),
    members: z.array(member).min(1).max(site.nirman.maxMembers),
  })
  .superRefine((v, ctx) => {
    const lead = v.members[0];
    if (!lead.email) ctx.addIssue({ code: "custom", path: ["members", 0, "email"], message: "Team leader email is required" });
    if (!lead.phone) ctx.addIssue({ code: "custom", path: ["members", 0, "phone"], message: "Team leader phone is required" });
  });

export const loginSchema = z.object({ email: z.string().max(120), password: z.string().max(200) });

export const teamCardSchema = z.object({
  id: z.string().max(40).optional(),
  group: z.enum(site.teamGroups.map((g) => g.id) as [string, ...string[]]),
  name: clean(80, 2),
  role: clean(60, 2),
  bio: clean(400, 0),
  linkedin: z.url().max(300).or(z.literal("")),
  photo: z.string().max(300).regex(/^(\/|https:\/\/)/).or(z.literal("")),
  sort: z.number().int().min(0).max(999),
});

export const galleryItemSchema = z.object({
  id: z.string().max(40).optional(),
  event: z.enum(site.galleryEvents.map((g) => g.id) as [string, ...string[]]),
  title: clean(80, 2),
  caption: clean(240, 0),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  src: z.string().max(300).regex(/^(\/|https:\/\/)/).or(z.literal("")),
  tone: z.number().int().min(1).max(12).default(1),
});

export const teamActionSchema = z.object({
  ids: z.array(z.string()).min(1).max(200),
  action: z.enum(["advance", "eliminate", "message"]),
  round: z.number().int().min(1).max(4),
  message: clean(1000, 0).optional().default(""),
  sendEmail: z.boolean().default(true),
});

export function flattenIssues(err: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const i of err.issues) {
    const key = i.path.join(".") || "_";
    if (!out[key]) out[key] = i.message;
  }
  return out;
}
