import { json } from "@/lib/http";
import { store } from "@/lib/store";
export const dynamic = "force-dynamic";
export async function GET() {
  return json(await store.availability());
}
