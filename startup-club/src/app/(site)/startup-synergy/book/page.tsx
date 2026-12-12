import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/PageHead";
import { BookingFlow } from "@/components/BookingFlow";
import { store } from "@/lib/store";

export const metadata: Metadata = { title: "Book tickets: StartUp Synergy 2.0", description: "Choose your pass, enter attendee details and pay securely." };
export const dynamic = "force-dynamic";

export default async function Book() {
  const availability = await store.availability();
  return (
    <>
      <PageHead eyebrow="S²-27 · 21–22 January 2027" title="Book your tickets.">No account needed. Competing in Nirman 2.0? That is a <Link href="/nirman/register" style={{ color: "#fff" }}>separate registration</Link>.</PageHead>
      <section className="section"><div className="wrap"><BookingFlow availability={availability} /></div></section>
    </>
  );
}
