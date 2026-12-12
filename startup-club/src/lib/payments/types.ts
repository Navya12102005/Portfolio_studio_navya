export interface CreateOrderInput {
  bookingId: string;
  receipt: string;
  amountPaise: number;
  currency: "INR";
  buyerEmail: string;
}
export interface CreatedOrder {
  orderId: string;
  /** Safe-to-expose data the browser needs to open the gateway. Never contains secrets. */
  checkout: Record<string, unknown>;
}
export type GatewayEvent =
  | { type: "paid"; orderId: string; paymentId: string; amountPaise?: number }
  | { type: "failed"; orderId: string; reason: string }
  | { type: "ignored" };

export interface PaymentProvider {
  name: "mock" | "razorpay";
  createOrder(i: CreateOrderInput): Promise<CreatedOrder>;
  /** Verify the gateway's webhook signature over the RAW body and parse the event. Returns null if the signature is bad. */
  parseWebhook(rawBody: string, signature: string | null): GatewayEvent | null;
  /** Verify the signature the browser hands back after checkout (a fast path; the webhook stays authoritative). */
  verifyClientPayment?(p: { orderId: string; paymentId: string; signature: string }): boolean;
}
