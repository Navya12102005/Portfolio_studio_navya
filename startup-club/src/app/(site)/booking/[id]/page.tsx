import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/PageHead";
import { AutoRefresh } from "@/components/AutoRefresh";
import { store } from "@/lib/store";
import { qrDataUrl } from "@/lib/qr";
import { inr } from "@/lib/pricing";
import { site } from "@/config/site";

export const metadata: Metadata = { title: "Your booking", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function BookingPage({ params }: { params: Promise<{ id: string }> }) {
  const b = await store.getBooking((await params).id);
  if (!b) notFound();
  const days = b.days.map((d) => site.s2.days.find((x) => x.id === d)!);

  if (b.status !== "paid") {
    const pending = b.status === "pending";
    return (
      <>
        <PageHead eyebrow={`Booking ${b.ref}`} title={pending ? "Confirming your payment…" : b.status === "needs_refund" ? "We need to refund this payment" : "This booking was not completed"} />
        <section className="section"><div className="wrap">
          {pending && <><AutoRefresh /><p role="status">We are waiting for the payment gateway to confirm. This page updates by itself. <Link href={`/pay/${b.id}`}>Back to payment</Link></p></>}
          {b.status === "failed" && <><p>The payment did not go through, so no ticket was issued.</p><Link className="btn btn-orange" href="/startup-synergy/book">Try again</Link></>}
          {b.status === "needs_refund" && <p>Your payment arrived after the seat hold expired and the seats had sold out. We will refund it in full. Quote booking <b>{b.ref}</b> if you write to <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>.</p>}
          {b.status === "expired" && <Link className="btn btn-orange" href="/startup-synergy/book">Book again</Link>}
        </div></section>
      </>
    );
  }

  const qrs = await Promise.all(b.tickets.map((t) => qrDataUrl(t.code)));
  return (
    <>
      <PageHead eyebrow={`Booking ${b.ref} · confirmed`} title="You're in. See you at S²-27.">We emailed your tickets to {b.buyer.email}. Save this page or screenshot the QR codes.</PageHead>
      <section className="section"><div className="wrap" style={{ display: "grid", gap: "1.5rem" }}>
        {b.tickets.map((t, i) => (
          <article key={t.code} className="ticket" aria-label={`Ticket ${i + 1} of ${b.quantity}`}>
            <div className="ticket-top"><span>{site.s2.code} · {site.s2.title}</span><span>Ticket {i + 1}/{b.quantity}</span></div>
            <div className="ticket-main">
              <h2 style={{ fontSize: "1.6rem", marginBottom: ".25rem" }}>{t.attendee.name}</h2>
              <p className="muted" style={{ margin: 0 }}>{t.attendee.college} · {t.attendee.branchYear}</p>
              <p className="code" style={{ margin: "1rem 0" }}>{t.code}</p>
              <p style={{ margin: 0 }}><b>{b.scope === "full" ? "Full pass" : days[0].label + " pass"}</b> · {b.audience === "vit" ? "VIT Bhopal student" : "External participant"}</p>
              {days.map((d) => <p key={d.id} style={{ margin: ".25rem 0 0" }}>{d.label}: {d.date}, {d.venue}</p>)}
              <p className="hint" style={{ marginTop: "1rem" }}>Bring a valid photo ID. One entry per day.</p>
            </div>
            <div className="ticket-qr"><img src={qrs[i]} alt={`QR code for ticket ${t.code}`} width={200} height={200} /></div>
          </article>
        ))}
        <p>Total paid {inr(b.amountPaise)}. <Link href="/nirman">Competing in Nirman 2.0 too?</Link></p>
      </div></section>
    </>
  );
}
