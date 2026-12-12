import { randomId } from "../crypto";
import type { PaymentProvider } from "./types";

/** Stands in for Razorpay in test/dev. The checkout page simulates success or failure. */
export const mockProvider: PaymentProvider = {
  name: "mock",
  async createOrder() {
    const orderId = randomId("mock_order", 9);
    return { orderId, checkout: { provider: "mock", orderId } };
  },
  parseWebhook() {
    return null; // the mock has no webhook; /api/payments/mock drives confirmPayment directly
  },
};
