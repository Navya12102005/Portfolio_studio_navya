import { z } from "zod";
import { json, limited, readJson } from "@/lib/http";
import { payments } from "@/lib/payments";
import { settlePayment } from "@/lib/booking-service";

const schema = z.object({ orderId: z.string().max(80), paymentId: z.string().max(80), signature: z.string().max(200) });

/** Fast path after Razorpay Checkout returns. The webhook remains the source of truth. */
export async function POST(req: Request) {
  const rl = limited(req, "verify", 20, 10 * 60_000);
  if (rl) return rl;
  const p = schema.safeParse(await readJson(req));
  const prov = payments();
  if (!p.success || !prov.verifyClientPayment) return json({ error: "Invalid request" }, 400);
  if (!prov.verifyClientPayment(p.data)) return json({ error: "Signature mismatch" }, 400);
  const r = await settlePayment({ orderId: p.data.orderId, paymentId: p.data.paymentId });
  return json({ status: r.kind });
}
