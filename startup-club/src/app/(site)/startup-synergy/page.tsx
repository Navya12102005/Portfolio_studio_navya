import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/config/site";
import { PageHead } from "@/components/PageHead";
import { Timeline } from "@/components/Timeline";
import { Countdown } from "@/components/Countdown";
import { inr } from "@/lib/pricing";
import { store } from "@/lib/store";

export const metadata: Metadata = { title: "StartUp Synergy 2.0 (S²-27)", description: "Two-day startup and culture fest at VIT Bhopal, 21–22 January 2027. Schedule, venues and tickets." };
export const dynamic = "force-dynamic";

export default async function S2() {
  const t = site.tickets;
  const av = await store.availability();
  const cheapest = Math.min(...Object.values(t.prices.vit)) * 100;
  return (
    <>
      <PageHead eyebrow={`${site.s2.code} · ${site.s2.kicker}`} title={site.s2.title}>{site.s2.blurb}</PageHead>
      <section className="section">
        <div className="wrap split">
          <div className="card accent">
            <h2 style={{ fontSize: "1.5rem" }}>At a glance</h2>
            <dl style={{ margin: 0, display: "grid", gridTemplateColumns: "auto 1fr", gap: ".5rem 1.25rem" }}>
              <dt><b>Dates</b></dt><dd style={{ margin: 0 }}>{site.s2.dateLabel}</dd>
              <dt><b>Day 1</b></dt><dd style={{ margin: 0 }}>{site.s2.days[0].venue}</dd>
              <dt><b>Day 2</b></dt><dd style={{ margin: 0 }}>{site.s2.days[1].venue}</dd>
              <dt><b>Open to</b></dt><dd style={{ margin: 0 }}>VIT Bhopal students and external participants from colleges and organisations in Indore and Bhopal</dd>
              <dt><b>Co-host</b></dt><dd style={{ margin: 0 }}>{site.s2.coHost}</dd>
            </dl>
            <p style={{ marginTop: "1.25rem" }}><Link className="btn btn-orange" href="/startup-synergy/book">Book tickets from {inr(cheapest)}</Link></p>
          </div>
          <div style={{ background: "var(--navy)", borderRadius: 14, padding: "1.5rem" }}><Countdown to={site.s2.countdownTo} caption="Doors open in" /></div>
        </div>
      </section>

      <section className="section grey" aria-labelledby="sched">
        <div className="wrap">
          <p className="eyebrow">Schedule</p><h2 id="sched">Two days, one room full of founders.</h2>
          <Timeline />
        </div>
      </section>

      <section className="section" aria-labelledby="tix">
        <div className="wrap">
          <p className="eyebrow">Tickets</p><h2 id="tix">Pick your pass.</h2>
          <div className="grid g3">
            {t.scopes.map((s, i) => (
              <div key={s.id} className={`card accent c${i + 1}`}>
                <span className="tag">{s.tagline}</span>
                <h3>{s.label}</h3>
                <p style={{ margin: 0 }}>VIT student <b style={{ fontFamily: "var(--serif)", fontSize: "1.5rem", color: "var(--navy)" }}>{inr(t.prices.vit[s.id as "day1"] * 100)}</b></p>
                <p>External <b style={{ fontFamily: "var(--serif)", fontSize: "1.5rem", color: "var(--navy)" }}>{inr(t.prices.external[s.id as "day1"] * 100)}</b></p>
                <ul className="inc">
                  {s.days.flatMap((d) => t.includes[d as "day1"]).map((x) => <li key={x}>{x}</li>)}
                </ul>
                {s.days.map((d) => { const a = av[d as "day1"]; return <p key={d} className={`avail ${a.remaining < 50 ? "low" : ""}`} style={{ margin: ".6rem 0 0" }}>{d === "day1" ? "Day 1" : "Day 2"}: {a.remaining === 0 ? "sold out" : `${a.remaining} seats left`}</p>; })}
              </div>
            ))}
          </div>
          <p className="muted" style={{ marginTop: "1rem" }}>Prices include all sessions on the day(s) selected. Payments are processed by our payment gateway; we never see your card details.</p>
          <p><Link className="btn btn-orange" href="/startup-synergy/book">Book StartUp Synergy 2.0 tickets</Link></p>
        </div>
      </section>

      <section className="section dark" aria-labelledby="nir">
        <div className="wrap split">
          <div>
            <p className="eyebrow">Also on Day 2</p>
            <h2 id="nir">Competing in Nirman 2.0?</h2>
            <p className="lead">The Day 2 mentorship session (10:00–11:00 AM, AB02 Audi 2) is part of S²-27. Nirman registration is separate from event tickets.</p>
          </div>
          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", alignItems: "center" }}>
            <Link className="btn btn-orange" href="/nirman/register">Register for Nirman 2.0</Link>
            <Link className="btn btn-ghost" href="/nirman">About Nirman 2.0</Link>
          </div>
        </div>
      </section>
    </>
  );
}
