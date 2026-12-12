import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/config/site";
import { PageHead } from "@/components/PageHead";

export const metadata: Metadata = { title: "Our initiative", description: "What the VIT Bhopal Startup Club does, the programmes we run and how students can join." };

export default function Initiative() {
  const i = site.initiative;
  return (
    <>
      <PageHead eyebrow="Initiative" title={i.headline}>{i.lead}</PageHead>
      <section className="section" aria-labelledby="mission">
        <div className="wrap split">
          <div><p className="eyebrow">Mission</p><h2 id="mission">Why the club exists</h2><p className="lead">{i.mission}</p></div>
          <figure className="card accent" style={{ margin: 0 }}>
            <blockquote style={{ margin: 0, font: "italic 1.5rem/1.35 var(--serif)", color: "var(--navy)" }}>“{site.motto}”</blockquote>
            <figcaption className="muted" style={{ marginTop: ".75rem" }}>Club motto <small>({site.mottoNote})</small></figcaption>
          </figure>
        </div>
      </section>
      <section className="section grey" aria-labelledby="prog">
        <div className="wrap">
          <p className="eyebrow">Programmes</p><h2 id="prog">What we run</h2>
          <div className="grid g2">
            {i.programmes.map((p, k) => (
              <article key={p.title} className={`card accent c${(k % 4) + 1}`}><span className="tag">{p.tag}</span><h3>{p.title}</h3><p style={{ margin: 0 }}>{p.body}</p></article>
            ))}
          </div>
        </div>
      </section>
      <section className="section" aria-labelledby="join">
        <div className="wrap split">
          <div><p className="eyebrow">Get involved</p><h2 id="join">How to join</h2>
            <ol className="nums">{i.join.map((j) => <li key={j.step}><b>{j.step}.</b> {j.body}</li>)}</ol>
          </div>
          <div className="card" style={{ background: "var(--navy)", color: "#fff" }}>
            <h3 style={{ color: "#fff" }}>Not sure where you fit?</h3>
            <p>Write to us with what you like doing. Builders, designers, writers and organisers are all welcome.</p>
            <Link className="btn btn-orange" href={i.joinCta.href}>{i.joinCta.label}</Link>
          </div>
        </div>
      </section>
    </>
  );
}
