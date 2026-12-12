import { payments } from "@/lib/payments";
import { store } from "@/lib/store";
import { settlePayment } from "@/lib/booking-service";

/** Razorpay webhook. The signature is checked against the RAW body before anything is trusted. */
export async function POST(req: Request) {
  const raw = await req.text();
  if (raw.length > 100_000) return new Response("too large", { status: 413 });
  const ev = payments().parseWebhook(raw, req.headers.get("x-razorpay-signature"));
  if (!ev) return new Response("bad signature", { status: 400 });
  if (ev.type === "paid") await settlePayment({ orderId: ev.orderId, paymentId: ev.paymentId, amountPaise: ev.amountPaise });
  if (ev.type === "failed") await store.failPayment(ev.orderId, ev.reason);
  return new Response("ok"); // always 200 once verified, so the gateway stops retrying
}
