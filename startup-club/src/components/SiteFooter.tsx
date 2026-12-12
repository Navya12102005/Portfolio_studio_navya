import Link from "next/link";
import { site } from "@/config/site";

export function SiteFooter() {
  const c = site.contact;
  return (
    <footer className="ftr">
      <div className="wrap ftr-in">
        <div>
          <h4>{site.name}</h4>
          <p>{site.tagline}</p>
          <p style={{ fontFamily: "var(--serif)", fontStyle: "italic" }}>“{site.motto}”</p>
        </div>
        <div>
          <h4>Explore</h4>
          <ul>{site.nav.map((n) => <li key={n.href}><Link href={n.href}>{n.label}</Link></li>)}</ul>
        </div>
        <div>
          <h4>Connect</h4>
          <ul>
            <li><a href={`mailto:${c.email}`}>{c.email}</a></li>
            <li><a href={c.instagram} rel="noopener noreferrer" target="_blank">Instagram</a></li>
            <li><a href={c.linkedin} rel="noopener noreferrer" target="_blank">LinkedIn</a></li>
          </ul>
        </div>
        <div>
          <h4>Campus</h4>
          <address style={{ fontStyle: "normal" }}>{c.address.map((l) => <div key={l}>{l}</div>)}</address>
        </div>
      </div>
      <div className="wrap"><small>© {new Date().getFullYear()} {site.name}. Questions about tickets? See the <Link href="/contact#faq">FAQ</Link>.</small></div>
    </footer>
  );
}
