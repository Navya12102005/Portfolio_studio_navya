import { requireAdmin } from "@/lib/http";
import { store } from "@/lib/store";
import { toCsv } from "@/lib/csv";
export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  const deny = await requireAdmin(req); if (deny) return deny;
  const rows: (string | number)[][] = [["Ref", "Team", "Track", "Internal", "Round", "Status", "Leader", "Leader email", "Leader phone", "Members", "Idea", "PPT", "Registered"]];
  for (const t of await store.listTeams())
    rows.push([t.ref, t.name, t.track, t.internal ? "yes" : "no", t.round, t.status, t.members[0].name, t.members[0].email ?? "", t.members[0].phone ?? "", t.members.map((m) => `${m.name} (${m.college}, ${m.branch} ${m.year})`).join("; "), t.idea, t.ppt?.originalName ?? "", t.createdAt]);
  return new Response(toCsv(rows), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="nirman-teams.csv"', "Cache-Control": "no-store" } });
}
