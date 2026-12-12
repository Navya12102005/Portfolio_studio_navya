import { requireAdmin } from "@/lib/http";
import { store } from "@/lib/store";
import { toCsv } from "@/lib/csv";
export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  const deny = await requireAdmin(req); if (deny) return deny;
  const rows: (string | number)[][] = [["Booking ref", "Status", "Created", "Paid at", "Audience", "Pass", "Ticket code", "Name", "Email", "Phone", "College", "Branch/Year", "Day 1 check-in", "Day 2 check-in", "Booking total (INR)", "Payment ref"]];
  for (const b of await store.listBookings())
    b.tickets.forEach((t, i) =>
      rows.push([b.ref, b.status, b.createdAt, b.paidAt ?? "", b.audience, b.scope, t.code, t.attendee.name, t.attendee.email, t.attendee.phone ?? "", t.attendee.college, t.attendee.branchYear, t.checkedIn.day1 ?? "", t.checkedIn.day2 ?? "", i === 0 ? b.amountPaise / 100 : "", b.payment.paymentId ?? ""]),
    );
  return new Response(toCsv(rows), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="s2-27-bookings.csv"', "Cache-Control": "no-store" } });
}
