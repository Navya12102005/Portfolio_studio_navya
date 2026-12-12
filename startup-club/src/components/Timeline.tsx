import Link from "next/link";
import { site } from "@/config/site";

export function Timeline() {
  return (
    <div className="days">
      {site.s2.days.map((d) => (
        <section key={d.id} aria-labelledby={`h-${d.id}`}>
          <div className="day-h">
            <h3 id={`h-${d.id}`}>{d.label}</h3>
            <span>{d.weekday}, {d.date}</span>
            <span className="venue">{d.venue}</span>
          </div>
          <ol className="tl">
            {d.sessions.map((s) => (
              <li key={s.title}>
                <time>{s.time}{"venue" in s && s.venue ? ` · ${s.venue}` : ""}</time>
                <h4>{s.title}</h4>
                <p>{s.detail}{"link" in s && s.link ? <> <Link href={s.link.href}>{s.link.label} →</Link></> : null}</p>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
