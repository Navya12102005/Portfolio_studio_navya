import type { Metadata } from "next";
import { isAdmin } from "@/lib/auth";
import { AdminApp } from "@/components/admin/AdminApp";
import { site } from "@/config/site";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function Admin() {
  const authed = await isAdmin();
  return <div className="wrap adm"><AdminApp authed={authed} config={{ teamGroups: site.teamGroups, galleryEvents: site.galleryEvents, rounds: site.nirman.rounds.map((r) => ({ n: r.n, title: r.title })) }} /></div>;
}
