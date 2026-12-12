import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { corridor, panelBySlug } from "@/config/corridor";

export function generateStaticParams() {
  return corridor.panels.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = panelBySlug((await params).slug);
  if (!p) return {};
  return {
    title: p.title,
    description: `${p.label}. ${p.description}`.slice(0, 280),
    alternates: { canonical: `/events/${p.slug}` },
    openGraph: { title: p.title, description: p.label, url: `/events/${p.slug}` },
  };
}

export default async function EventPage({ params }: { params: Promise<{ slug: string }> }) {
  if (!panelBySlug((await params).slug)) notFound();
  return null;
}
