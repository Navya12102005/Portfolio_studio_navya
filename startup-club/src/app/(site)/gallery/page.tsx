import type { Metadata } from "next";
import { site } from "@/config/site";
import { PageHead } from "@/components/PageHead";
import { GalleryClient } from "@/components/GalleryClient";
import { store } from "@/lib/store";

export const metadata: Metadata = { title: "Gallery", description: "Photos from S²-25, previous editions and Nirman." };
export const dynamic = "force-dynamic";

export default async function Gallery() {
  const items = await store.listContent("gallery");
  return (
    <>
      <PageHead eyebrow="Gallery" title="Previously, at the club.">Filter by event. Select a photo to enlarge it; use the arrow keys to move through the set.</PageHead>
      <section className="section"><div className="wrap"><GalleryClient items={items} events={site.galleryEvents} /></div></section>
    </>
  );
}
