import type { Metadata } from "next";
import { redirect, notFound } from "next/navigation";
import { PageHead } from "@/components/PageHead";
import { PayClient } from "@/components/PayClient";
import { store } from "@/lib/store";
import { env } from "@/lib/env";
import { inr } from "@/lib/pricing";

export const metadata: Metadata = { title: "Payment", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Pay({ params }: { params: Promise<{ id: string }> }) {
  const b = await store.getBooking((await params).id);
  if (!b) notFound();
  if (b.status !== "pending") redirect(`/booking/${b.id}`);
  const expired = new Date(b.expiresAt) <= new Date();
  const provider = env.paymentProvider();
  const checkout = provider === "razorpay"
    ? { provider: "razorpay" as const, keyId: process.env.RAZORPAY_KEY_ID ?? "", orderId: b.payment.orderId, amount: b.amountPaise, name: b.buyer.name, email: b.buyer.email, phone: b.buyer.phone }
    : { provider: "mock" as const };
  return (
    <>
      <PageHead eyebrow={`Booking ${b.ref}`} title="Complete your payment." />
      <section className="section"><div className="wrap">
        {expired ? (
          <div className="alert" role="alert">Your seat hold expired. If you were charged, your ticket will still be issued when the payment confirms. Otherwise, please <a href="/startup-synergy/book">book again</a>.</div>
        ) : <>
          <p>{b.quantity} × {b.scope === "full" ? "Full pass" : b.scope === "day1" ? "Day 1 pass" : "Day 2 pass"} · seats held until {new Date(b.expiresAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</p>
          <PayClient bookingId={b.id} amountLabel={inr(b.amountPaise)} checkout={checkout} />
        </>}
      </div></section>
    </>
  );
}
