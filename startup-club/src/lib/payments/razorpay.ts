import { createHmac } from "node:crypto";
import { safeEqual } from "../crypto";
import type { GatewayEvent, PaymentProvider } from "./types";

/**
 * Razorpay (test or live, decided by the keys you set). Uses the REST API directly, so no SDK.
 * No card data ever touches this server: Razorpay Checkout collects it in their iframe.
 * NOTE: written against Razorpay's documented API but not exercised without keys. Test in
 * Razorpay TEST mode end-to-end before going live (README, "Phase 2").
 */
const need = (k: string) => {
  const v = process.env[k];
  if (!v) throw new Error(`${k} is not set`);
  return v;
};

export const razorpayProvider: PaymentProvider = {
  name: "razorpay",

  async createOrder({ amountPaise, currency, receipt, bookingId }) {
    const keyId = need("RAZORPAY_KEY_ID");
    const res = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Basic " + Buffer.from(`${keyId}:${need("RAZORPAY_KEY_SECRET")}`).toString("base64"),
      },
      body: JSON.stringify({ amount: amountPaise, currency, receipt, notes: { bookingId } }),
    });
    if (!res.ok) throw new Error(`Razorpay order failed (${res.status})`);
    const order = (await res.json()) as { id: string };
    return { orderId: order.id, checkout: { provider: "razorpay", keyId, orderId: order.id, amount: amountPaise, currency } };
  },

  parseWebhook(rawBody, signature): GatewayEvent | null {
    if (!signature) return null;
    const expected = createHmac("sha256", need("RAZORPAY_WEBHOOK_SECRET")).update(rawBody).digest("hex");
    if (!safeEqual(signature, expected)) return null;
    let ev: any;
    try {
      ev = JSON.parse(rawBody);
    } catch {
      return null;
    }
    const pay = ev?.payload?.payment?.entity;
    if ((ev.event === "payment.captured" || ev.event === "order.paid") && (pay || ev.payload?.order?.entity)) {
      const orderId = pay?.order_id ?? ev.payload.order.entity.id;
      return { type: "paid", orderId, paymentId: pay?.id ?? "unknown", amountPaise: pay?.amount ?? ev.payload?.order?.entity?.amount_paid };
    }
    if (ev.event === "payment.failed" && pay) return { type: "failed", orderId: pay.order_id, reason: pay.error_description ?? "Payment failed" };
    return { type: "ignored" };
  },

  verifyClientPayment({ orderId, paymentId, signature }) {
    const expected = createHmac("sha256", need("RAZORPAY_KEY_SECRET")).update(`${orderId}|${paymentId}`).digest("hex");
    return safeEqual(signature, expected);
  },
};
