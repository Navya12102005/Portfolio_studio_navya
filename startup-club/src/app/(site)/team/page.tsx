import type { Metadata } from "next";
import { site } from "@/config/site";
import { PageHead } from "@/components/PageHead";
import { store } from "@/lib/store";

export const metadata: Metadata = { title: "Team", description: "The core team and event coordinators of the VIT Bhopal Startup Club." };
export const dynamic = "force-dynamic";

const initials = (n: string) => n.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();

export default async function Team() {
  const all = await store.listContent("team");
  return (
    <>
      <PageHead eyebrow="Team" title="The people behind the club." />
      {site.teamGroups.map((g, gi) => {
        const members = all.filter((m) => m.group === g.id);
        if (!members.length) return null;
        return (
          <section key={g.id} className={`section ${gi % 2 ? "grey" : ""}`} aria-labelledby={`g-${g.id}`}>
            <div className="wrap">
              <h2 id={`g-${g.id}`}>{g.label}</h2>
              <ul className="grid g4" style={{ listStyle: "none", padding: 0 }}>
                {members.map((m) => (
                  <li key={m.id} className="card person">
                    <div className="avatar">{m.photo ? <img src={m.photo} alt={`Photo of ${m.name}`} loading="lazy" /> : <span aria-hidden="true">{initials(m.name)}</span>}</div>
                    <div className="person-b">
                      <span className="role">{m.role}</span>
                      <h3>{m.name}</h3>
                      <p className="muted" style={{ fontSize: ".92rem" }}>{m.bio}</p>
                      {m.linkedin && <a className="li" href={m.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${m.name} on LinkedIn (opens in a new tab)`}>LinkedIn ↗</a>}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        );
      })}
    </>
  );
}
