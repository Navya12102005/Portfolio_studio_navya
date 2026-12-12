"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { site } from "@/config/site";

export function SiteHeader() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const cur = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));
  const { vitLogo, clubLogo } = site.brand;
  return (
    <header className="hdr">
      <div className="wrap hdr-in">
        <div className="logos">
          <Link href="/" className="logo-l" aria-label={`${vitLogo.alt}, home`}>
            <Image src={vitLogo.src} alt={vitLogo.alt} width={vitLogo.width} height={vitLogo.height} priority unoptimized />
          </Link>
          <Link href="/" className="logo-r" aria-label={`${clubLogo.alt}, home`}>
            <Image src={clubLogo.src} alt={clubLogo.alt} width={clubLogo.width} height={clubLogo.height} priority unoptimized />
          </Link>
        </div>
        <nav className="nav" aria-label="Main">
          {site.nav.map((n) => (
            <Link key={n.href} href={n.href} aria-current={cur(n.href) ? "page" : undefined}>{n.label}</Link>
          ))}
        </nav>
        <button className="burger" aria-expanded={open} aria-controls="mnav" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
          <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            {open ? <path d="M4 4l14 14M18 4L4 18" /> : <path d="M3 6h16M3 11h16M3 16h16" />}
          </svg>
        </button>
      </div>
      {open && (
        <nav id="mnav" className="mnav" aria-label="Mobile">
          {site.nav.map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)} aria-current={cur(n.href) ? "page" : undefined}>{n.label}</Link>
          ))}
        </nav>
      )}
    </header>
  );
}
