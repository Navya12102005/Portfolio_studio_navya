import "server-only";
import { env } from "../env";
import { mockProvider } from "./mock";
import { razorpayProvider } from "./razorpay";
import type { PaymentProvider } from "./types";

export function payments(): PaymentProvider {
  const p = env.paymentProvider();
  if (p === "razorpay") return razorpayProvider;
  if (!env.mockPaymentsAllowed()) throw new Error("PAYMENT_PROVIDER=mock is disabled in production. Set PAYMENT_PROVIDER=razorpay.");
  return mockProvider;
}
export type { PaymentProvider } from "./types";
