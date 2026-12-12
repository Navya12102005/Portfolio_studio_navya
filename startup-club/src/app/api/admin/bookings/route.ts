import { json, requireAdmin } from "@/lib/http";
import { store } from "@/lib/store";
export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  const deny = await requireAdmin(req); if (deny) return deny;
  const [bookings, availability] = await Promise.all([store.listBookings(), store.availability()]);
  return json({ bookings: bookings.sort((a, b) => b.createdAt.localeCompare(a.createdAt)), availability });
}
