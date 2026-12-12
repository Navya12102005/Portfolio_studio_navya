import { site } from "@/config/site";
export function DraftStrip() {
  if (!site.draft) return null;
  return <div className="draft" role="note">Prototype: motto, prices, capacity, team and gallery are placeholders awaiting club confirmation.</div>;
}
