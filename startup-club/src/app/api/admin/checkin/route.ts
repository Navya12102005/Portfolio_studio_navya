import { z } from "zod";
import { json, readJson, requireAdmin } from "@/lib/http";
import { store } from "@/lib/store";
import { parseTicketToken } from "@/lib/crypto";

const schema = z.object({ token: z.string().min(4).max(80), day: z.enum(["day1", "day2"]) });

export async function POST(req: Request) {
  const deny = await requireAdmin(req); if (deny) return deny;
  const p = schema.safeParse(await readJson(req, 1000));
  if (!p.success) return json({ error: "Invalid request" }, 400);
  const t = parseTicketToken(p.data.token);
  if (!t) return json({ result: "invalid", message: "Not a valid ticket QR" });
  const r = await store.checkIn(t.code, p.data.day);
  if (r.kind === "not_found") return json({ result: "invalid", message: "Ticket not found" });
  if (r.kind === "unpaid") return json({ result: "unpaid", message: "Booking is not paid" });
  const tk = r.booking.tickets[r.ticketIndex];
  const info = { code: tk.code, name: tk.attendee.name, college: tk.attendee.college, audience: r.booking.audience, ref: r.booking.ref };
  if (r.kind === "wrong_day") return json({ result: "wrong_day", message: "Ticket is not valid for this day", ...info });
  if (r.kind === "already") return json({ result: "already", message: `Already checked in at ${new Date(r.at).toLocaleTimeString("en-IN")}`, ...info });
  return json({ result: "ok", message: "Checked in", ...info });
}
