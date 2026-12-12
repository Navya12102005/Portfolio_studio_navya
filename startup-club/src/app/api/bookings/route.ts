import { flattenIssues, bookingSchema } from "@/lib/validation";
import { json, limited, readJson } from "@/lib/http";
import { createBooking } from "@/lib/booking-service";

export async function POST(req: Request) {
  const rl = limited(req, "booking", 8, 10 * 60_000);
  if (rl) return rl;
  const body = await readJson(req);
  if (!body) return json({ error: "Invalid request" }, 400);
  const parsed = bookingSchema.safeParse(body);
  if (!parsed.success) return json({ error: "Please fix the highlighted fields", fields: flattenIssues(parsed.error) }, 422);
  try {
    const r = await createBooking(parsed.data);
    if (r.kind === "soldout") return json({ error: "Sold out for the selected day(s)", soldOut: r.days, availability: r.availability }, 409);
    return json({ bookingId: r.booking.id, ref: r.booking.ref, amountPaise: r.booking.amountPaise, checkout: r.checkout, expiresAt: r.booking.expiresAt }, 201);
  } catch (e) {
    console.error("[booking]", e);
    return json({ error: "Could not start payment. Please try again." }, 502);
  }
}
