import { Corridor } from "@/components/corridor/Corridor";
import { store } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function CorridorLayout({ children }: { children: React.ReactNode }) {
  const [gallery, team] = await Promise.all([store.listContent("gallery"), store.listContent("team")]);
  return (
    <main id="main">
      <Corridor gallery={gallery.slice(0, 6)} team={team.filter((t) => t.group === "core")} />
      {/* The pages render nothing visible; they exist for per-URL metadata and 404s. */}
      {children}
    </main>
  );
}
