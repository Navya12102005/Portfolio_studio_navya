import "server-only";

const isProd = process.env.NODE_ENV === "production";

function secret(name: string, devFallback: string): string {
  const v = process.env[name];
  if (v && v !== "change-me") return v;
  if (isProd) throw new Error(`${name} must be set in production`);
  return devFallback;
}

export const env = {
  isProd,
  get sessionSecret() { return secret("SESSION_SECRET", "dev-session-secret-not-for-production"); },
  get ticketSecret() { return secret("TICKET_SECRET", "dev-ticket-secret-not-for-production"); },
  adminEmail: () => (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase(),
  adminPassword: () => process.env.ADMIN_PASSWORD ?? "",
  adminPasswordHash: () => process.env.ADMIN_PASSWORD_HASH ?? "",
  paymentProvider: () => (process.env.PAYMENT_PROVIDER ?? "mock") as "mock" | "razorpay",
  // Mock payments mint free tickets, so they are never available in production unless explicitly allowed.
  mockPaymentsAllowed: () => !isProd || process.env.ALLOW_MOCK_PAYMENTS === "1",
  emailProvider: () => (process.env.EMAIL_PROVIDER ?? "console") as "console" | "resend",
  emailFrom: () => process.env.EMAIL_FROM ?? "VIT Bhopal Startup Club <tickets@example.com>",
  dbProvider: () => process.env.DB_PROVIDER ?? "file",
  siteUrl: () => (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  nirmanIgnoreWindow: () => process.env.NIRMAN_IGNORE_WINDOW === "1" && !isProd,
};
