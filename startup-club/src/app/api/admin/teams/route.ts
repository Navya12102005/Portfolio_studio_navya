import { json, requireAdmin } from "@/lib/http";
import { store } from "@/lib/store";
export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  const deny = await requireAdmin(req); if (deny) return deny;
  const teams = (await store.listTeams()).map(({ keyHash, ...t }) => t);
  return json({ teams });
}
