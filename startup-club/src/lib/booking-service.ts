import "server-only";
import { site } from "@/config/site";
import { env } from "./env";
import { newBookingRef, newTicketCode, randomId } from "./crypto";
import { inr, scopeDays, totalPaise } from "./pricing";
import { payments } from "./payments";
import { store } from "./store";
import { esc, layout, sendMail } from "./email";
import { qrPng } from "./qr";
import type { Booking } from "./types";
import type { z } from "zod";
import type { bookingSchema } from "./validation";

export type BookingInput = z.infer<typeof bookingSchema>;

export async function createBooking(input: BookingInput) {
  const days = scopeDays(input.scope);
  const now = new Date();
  const attendees = [input.buyer, ...input.extras.map((e) => ({ ...e, phone: undefined }))];
  const id = randomId("bk", 14);
  const booking: Booking = {
    id,
    ref: newBookingRef(),
    idemKey: input.idemKey,
    status: "pending",
    createdAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + site.tickets.holdMinutes * 60_000).toISOString(),
    audience: input.audience,
    scope: input.scope,
    days,
    quantity: input.quantity,
    amountPaise: totalPaise(input.audience, input.scope, input.quantity), // recomputed server-side
    currency: "INR",
    buyer: input.buyer,
    tickets: attendees.map((a) => ({
      code: newTicketCode(),
      attendee: { name: a.name, email: a.email || input.buyer.email, phone: a.phone, college: a.college, branchYear: a.branchYear },
      checkedIn: {},
    })),
    payment: { provider: env.paymentProvider(), orderId: `pending_${id}` },
  };

  // 1. Reserve seats atomically. This is the double-booking guard.
  const r = await store.reserveBooking(booking, now);
  if (r.kind === "soldout") return r;
  if (r.kind === "existing") return { kind: "created" as const, booking: r.booking, checkout: null };

  // 2. Create the gateway order. If that fails, release the seats immediately.
  try {
    const order = await payments().createOrder({
      bookingId: booking.id,
      receipt: booking.ref,
      amountPaise: booking.amountPaise,
      currency: "INR",
      buyerEmail: booking.buyer.email,
    });
    const updated = await store.updateBooking(booking.id, (b) => {
      b.payment = { provider: payments().name, orderId: order.orderId };
    });
    return { kind: "created" as const, booking: updated ?? booking, checkout: order.checkout };
  } catch (e) {
    await store.updateBooking(booking.id, (b) => {
      b.status = "failed";
      b.payment.note = `Order creation failed: ${(e as Error).message}`;
    });
    throw e;
  }
}

/** Called after a verified payment. Safe to call repeatedly: only the first call sends the email. */
export async function settlePayment(p: { orderId: string; paymentId: string; amountPaise?: number }) {
  const r = await store.confirmPayment(p);
  if (r.kind === "paid" && r.firstTime) await sendTicketEmail(r.booking);
  return r;
}

export async function sendTicketEmail(booking: Booking) {
  const url = `${env.siteUrl()}/booking/${booking.id}`;
  const attachments = await Promise.all(
    booking.tickets.map(async (t, i) => ({ filename: `ticket-${i + 1}-${t.code}.png`, content: await qrPng(t.code), contentType: "image/png" })),
  );
  const dayLabels = booking.days.map((d) => site.s2.days.find((x) => x.id === d)!);
  const rows = booking.tickets
    .map((t, i) => `<tr><td style="padding:6px 0;border-bottom:1px solid #DFE3E8">${i + 1}. ${esc(t.attendee.name)}</td><td style="padding:6px 0;border-bottom:1px solid #DFE3E8;text-align:right;font-family:monospace">${esc(t.code)}</td></tr>`)
    .join("");
  const html = layout(
    `Your ${site.s2.title} ticket${booking.quantity > 1 ? "s" : ""}`,
    `<p>Hi ${esc(booking.buyer.name)}, your booking <b>${esc(booking.ref)}</b> is confirmed.</p>
     <p><b>${esc(site.s2.code)} · ${esc(dayLabels.map((d) => `${d.label} (${d.date})`).join(" + "))}</b><br>${esc(dayLabels.map((d) => d.venue).join(" / "))}<br>Total paid: ${inr(booking.amountPaise)}</p>
     <table style="width:100%;border-collapse:collapse;font-size:14px">${rows}</table>
     <p>Each QR code is attached to this email. Show it at the gate with a valid photo ID.</p>
     <p><a href="${url}" style="display:inline-block;background:#E8590C;color:#111;padding:10px 18px;border-radius:6px;text-decoration:none;font-weight:bold">Open your tickets</a></p>`,
  );
  const text = `Your ${site.s2.title} booking ${booking.ref} is confirmed.\n${booking.tickets.map((t, i) => `${i + 1}. ${t.attendee.name} - ${t.code}`).join("\n")}\nTickets: ${url}\nBring a valid photo ID.`;
  const ok = await sendMail({ to: booking.buyer.email, subject: `Your ${site.s2.code} tickets (${booking.ref})`, html, text, attachments });
  if (ok) await store.updateBooking(booking.id, (b) => { b.emailedAt = new Date().toISOString(); });
  return ok;
}
