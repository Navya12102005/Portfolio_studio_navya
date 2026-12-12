import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/config/site";
import { PageHead } from "@/components/PageHead";
import { NirmanBanner } from "@/components/NirmanBanner";
import { NirmanStepper } from "@/components/NirmanStepper";

export const metadata: Metadata = { title: "Nirman 2.0 startup competition", description: "A four-round startup competition built with Tata Incubation Centre: PPT idea, pitch, product architecture and Niveshak seed funding." };
export const dynamic = "force-dynamic";

export default function Nirman() {
  const n = site.nirman;
  return (
    <>
      <PageHead eyebrow={`${n.kicker} · with ${n.partner}`} title={n.title}>{n.blurb}</PageHead>
      <section className="section" style={{ paddingBottom: 0 }}><div className="wrap"><NirmanBanner /></div></section>
      <section className="section" aria-labelledby="rounds">
        <div className="wrap"><p className="eyebrow">The journey</p><h2 id="rounds">Four rounds. One funded MVP.</h2><NirmanStepper /></div>
      </section>
      <section className="section grey">
        <div className="wrap split">
          <div className="card accent c3"><h3>{n.partner}</h3><p style={{ margin: 0 }}>Industry mentors guide teams through the rounds and provide funding support for the finalists.</p></div>
          <div className="card accent"><h3>Connected to S²-27</h3><p>The Day 2 mentorship session (22 Jan, 10:00–11:00 AM, AB02 Audi 2) is part of StartUp Synergy. Registration here is separate from event tickets.</p><Link href="/startup-synergy">See the S²-27 schedule →</Link></div>
        </div>
        <div className="wrap" style={{ marginTop: "2rem" }}><Link className="btn btn-orange" href="/nirman/register">Register for Nirman 2.0</Link></div>
      </section>
    </>
  );
}
