import { z } from "zod";
import { json, limited, readJson } from "@/lib/http";
import { env } from "@/lib/env";
import { store } from "@/lib/store";
import { settlePayment } from "@/lib/booking-service";
import { randomId } from "@/lib/crypto";

const schema = z.object({ bookingId: z.string().max(60), outcome: z.enum(["success", "failure"]) });

/** Simulated gateway. Disabled unless PAYMENT_PROVIDER=mock AND mock payments are allowed (never in production by default). */
export async function POST(req: Request) {
  if (env.paymentProvider() !== "mock" || !env.mockPaymentsAllowed()) return json({ error: "Not found" }, 404);
  const rl = limited(req, "mockpay", 20, 10 * 60_000);
  if (rl) return rl;
  const p = schema.safeParse(await readJson(req));
  if (!p.success) return json({ error: "Invalid request" }, 400);
  const b = await store.getBooking(p.data.bookingId);
  if (!b) return json({ error: "Booking not found" }, 404);
  if (p.data.outcome === "failure") {
    await store.failPayment(b.payment.orderId, "Mock payment declined");
    return json({ status: "failed" });
  }
  const r = await settlePayment({ orderId: b.payment.orderId, paymentId: randomId("mock_pay", 8), amountPaise: b.amountPaise });
  return json({ status: r.kind });
}
