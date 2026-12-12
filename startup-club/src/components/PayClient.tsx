"use client";
import { useState } from "react";
import Script from "next/script";

type Checkout = { provider: "mock" } | { provider: "razorpay"; keyId: string; orderId: string; amount: number; name: string; email: string; phone: string };

export function PayClient({ bookingId, amountLabel, checkout }: { bookingId: string; amountLabel: string; checkout: Checkout }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function mock(outcome: "success" | "failure") {
    setBusy(true); setMsg("");
    const r = await fetch("/api/payments/mock", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bookingId, outcome }) });
    const d = await r.json().catch(() => ({}));
    if (r.ok) window.location.href = `/booking/${bookingId}`;
    else { setMsg(d.error ?? "Payment failed"); setBusy(false); }
  }

  function razorpay() {
    if (checkout.provider !== "razorpay") return;
    const Rzp = (window as any).Razorpay;
    if (!Rzp) { setMsg("Payment window failed to load. Check your connection."); return; }
    const rz = new Rzp({
      key: checkout.keyId, order_id: checkout.orderId, amount: checkout.amount, currency: "INR", name: "VIT Bhopal Startup Club",
      description: "StartUp Synergy 2.0 tickets", prefill: { name: checkout.name, email: checkout.email, contact: checkout.phone },
      theme: { color: "#23305C" },
      handler: async (r: any) => {
        setBusy(true);
        await fetch("/api/payments/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderId: r.razorpay_order_id, paymentId: r.razorpay_payment_id, signature: r.razorpay_signature }) });
        window.location.href = `/booking/${bookingId}`; // the page shows "confirming" until the webhook lands if needed
      },
      modal: { ondismiss: () => setBusy(false) },
    });
    rz.open();
  }

  return (
    <div className="card accent" style={{ maxWidth: 520 }}>
      {checkout.provider === "mock" ? (
        <>
          <span className="tag">Test mode · mock gateway</span>
          <h2 style={{ fontSize: "1.5rem" }}>Pay {amountLabel}</h2>
          <p className="muted">This simulates a payment gateway (Razorpay test mode in production). No money moves and no card details are collected.</p>
          <div style={{ display: "flex", gap: ".75rem", flexWrap: "wrap" }}>
            <button className="btn btn-orange" disabled={busy} onClick={() => mock("success")}>Simulate successful payment</button>
            <button className="btn btn-ghost" style={{ color: "var(--navy)" }} disabled={busy} onClick={() => mock("failure")}>Simulate failure</button>
          </div>
        </>
      ) : (
        <>
          <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
          <h2 style={{ fontSize: "1.5rem" }}>Pay {amountLabel}</h2>
          <p className="muted">You will pay in Razorpay's secure window. We never see or store your card details.</p>
          <button className="btn btn-orange" disabled={busy} onClick={razorpay}>{busy ? "Confirming…" : `Pay ${amountLabel}`}</button>
        </>
      )}
      {msg && <div className="alert" role="alert" style={{ marginTop: "1rem" }}>{msg}</div>}
    </div>
  );
}
