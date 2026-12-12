"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { corridor, panelBySlug, sessions, type Panel } from "@/config/corridor";
import { site } from "@/config/site";
import type { GalleryItem, TeamMemberCard } from "@/lib/types";

/* ------------------------------------------------------------ geometry (px) */
const G = { wallX: 330, height: 520, spacing: 470, focus: 430, yaw: 66, persp: 1000 };
const SIZE = { lg: { w: 560, h: 380 }, sm: { w: 420, h: 290 } };
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const img = (p: { image: string; tone: number }) => p.image || `/placeholder/${p.tone}`;

type Mode = "list" | "3d";

function useMode(forceList: boolean): Mode {
  const [mode, setMode] = useState<Mode>("list");
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 900px) and (hover: hover)");
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setMode(wide.matches && !rm.matches && !forceList ? "3d" : "list");
    update();
    wide.addEventListener("change", update); rm.addEventListener("change", update);
    return () => { wide.removeEventListener("change", update); rm.removeEventListener("change", update); };
  }, [forceList]);
  return mode;
}

function PanelImage({ src, alt, eager }: { src: string; alt: string; eager?: boolean }) {
  const [ok, setOk] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => { if (ref.current?.complete) setOk(true); }, []);
  return (
    <span className="cp-img" data-loaded={ok}>
      <img ref={ref} src={src} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" width={800} height={540} onLoad={() => setOk(true)} onError={() => setOk(true)} />
    </span>
  );
}

/* --------------------------------------------------------------------- main */
export function Corridor({ gallery, team }: { gallery: GalleryItem[]; team: TeamMemberCard[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const panels = corridor.panels;
  const N = panels.length;

  const [theme, setTheme] = useState<"dark" | "light">(corridor.defaultTheme);
  const [forceList, setForceList] = useState(false);
  const mode = useMode(forceList);
  const openSlug = /^\/events\/([^/]+)$/.exec(pathname)?.[1] ?? null;
  const open = openSlug ? panelBySlug(openSlug) ?? null : null;

  useEffect(() => { const t = localStorage.getItem("sc-theme"); if (t === "dark" || t === "light") setTheme(t); }, []);
  const toggleTheme = () => setTheme((t) => { const n = t === "dark" ? "light" : "dark"; localStorage.setItem("sc-theme", n); return n; });

  /* camera: `target` is where we want to be, `cur` is the eased value. Both are panel indexes (floats). */
  const initial = Math.max(0, panels.findIndex((p) => p.slug === openSlug));
  const target = useRef(initial);
  const cur = useRef(initial);
  const raf = useRef(0);
  const world = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const [active, setActive] = useState(initial);
  const openRect = useRef<DOMRect | null>(null);
  const viaClick = useRef(false);
  const trigger = useRef<HTMLElement | null>(null);

  const paint = useCallback(() => {
    if (world.current) world.current.style.transform = `translateZ(${cur.current * G.spacing}px)`;
    items.current.forEach((el, i) => {
      if (!el) return;
      const d = i - cur.current; // >0 ahead, <0 behind
      const o = d < 0 ? 1 + d / 0.9 : 1 - Math.max(0, d - 0.7) * 0.3;
      const op = clamp(o, 0, 1);
      el.style.opacity = String(op);
      el.style.pointerEvents = op < 0.2 ? "none" : "auto";
    });
    const a = clamp(Math.round(cur.current), 0, N - 1);
    setActive((p) => (p === a ? p : a));
  }, [N]);

  const tick = useCallback(() => {
    const diff = target.current - cur.current;
    cur.current = Math.abs(diff) < 0.0008 ? target.current : cur.current + diff * 0.11;
    paint();
    raf.current = cur.current === target.current ? 0 : requestAnimationFrame(tick);
  }, [paint]);
  const kick = useCallback(() => { if (!raf.current) raf.current = requestAnimationFrame(tick); }, [tick]);
  const goTo = useCallback((i: number) => { target.current = clamp(i, 0, N - 1); kick(); }, [N, kick]);
  const snap = useCallback(() => { target.current = clamp(Math.round(target.current), 0, N - 1); kick(); }, [N, kick]);

  useEffect(() => { if (mode === "3d") { paint(); } return () => cancelAnimationFrame(raf.current); }, [mode, paint]);

  /* keep the camera on the panel named in the URL (direct links, back/forward) */
  useEffect(() => { if (openSlug) { const i = panels.findIndex((p) => p.slug === openSlug); if (i >= 0) { target.current = i; cur.current = i; paint(); setActive(i); } } }, [openSlug, panels, paint]);

  /* wheel + drag + keyboard (3D only, and only while no detail view is open) */
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = stage.current;
    if (mode !== "3d" || !el || open) return;
    let snapT: ReturnType<typeof setTimeout>;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      target.current = clamp(target.current + (e.deltaY + e.deltaX) / 520, 0, N - 1); kick();
      clearTimeout(snapT); snapT = setTimeout(snap, 160);
    };
    let down: { x: number; t: number } | null = null; let dragged = false;
    const onDown = (e: PointerEvent) => { if (e.button !== 0) return; down = { x: e.clientX, t: target.current }; dragged = false; };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - down.x;
      if (!dragged && Math.abs(dx) > 8) { dragged = true; el.setPointerCapture(e.pointerId); el.dataset.drag = "1"; }
      if (dragged) { target.current = clamp(down.t - dx / 280, 0, N - 1); kick(); }
    };
    const onUp = () => { if (dragged) { snap(); setTimeout(() => { delete el.dataset.drag; }, 0); } down = null; };
    const onClickCapture = (e: MouseEvent) => { if (dragged) { e.stopPropagation(); e.preventDefault(); dragged = false; } };
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input,textarea,select") || e.metaKey || e.ctrlKey || e.altKey) return;
      const base = Math.round(target.current);
      if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); goTo(base + 1); items.current[clamp(base + 1, 0, N - 1)]?.querySelector("button")?.focus({ preventScroll: true }); }
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); goTo(base - 1); items.current[clamp(base - 1, 0, N - 1)]?.querySelector("button")?.focus({ preventScroll: true }); }
      else if (e.key === "Home") { e.preventDefault(); goTo(0); } else if (e.key === "End") { e.preventDefault(); goTo(N - 1); }
      else if (e.key === "Enter" && !t.closest("a,button")) { e.preventDefault(); openPanel(panels[base].slug, items.current[base]?.querySelector("button") ?? null); }
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("pointerdown", onDown); el.addEventListener("pointermove", onMove); el.addEventListener("pointerup", onUp); el.addEventListener("pointercancel", onUp);
    el.addEventListener("click", onClickCapture, true);
    document.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(snapT);
      el.removeEventListener("wheel", onWheel); el.removeEventListener("pointerdown", onDown); el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp); el.removeEventListener("pointercancel", onUp); el.removeEventListener("click", onClickCapture, true);
      document.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, open, N, kick, snap, goTo]);

  function openPanel(slug: string, el: HTMLElement | null) {
    trigger.current = el;
    openRect.current = el?.getBoundingClientRect() ?? null;
    viaClick.current = true;
    router.push(`/events/${slug}`, { scroll: false });
  }
  const closePanel = useCallback(() => {
    if (viaClick.current) { viaClick.current = false; router.back(); } else router.push("/", { scroll: false });
  }, [router]);
  useEffect(() => { if (!open) { trigger.current?.focus({ preventScroll: true }); } }, [open]);

  const staticStyle = (p: Panel, i: number): React.CSSProperties => {
    const s = SIZE[p.size];
    const left = i % 2 === 0;
    const z = -(G.focus + i * G.spacing);
    // The panel pivots about its centre, so pull it off the wall by the half-width it swings into the wall.
    const x = G.wallX - 6 - (s.w / 2) * Math.cos((G.yaw * Math.PI) / 180);
    return {
      width: s.w, height: s.h, marginLeft: -s.w / 2, marginTop: -s.h / 2,
      transform: `translate3d(${left ? -x : x}px, ${p.size === "sm" ? 30 : 0}px, ${z}px) rotateY(${left ? G.yaw : -G.yaw}deg)`,
    };
  };

  const L = N * G.spacing + G.focus + 1800;

  return (
    <div className="corr" data-theme={theme} data-mode={mode}>
      <header className="corr-bar">
        <div className="corr-brand">
          <Link href="/" className="corr-name" onClick={() => { if (open) viaClick.current = false; }}>{site.name}</Link>
          <p className="corr-motto">“{site.motto}”</p>
        </div>
        <nav aria-label="Site" className="corr-nav">
          <Link href="/initiative">Initiative</Link><Link href="/gallery">Gallery</Link><Link href="/team">Team</Link><Link href="/contact">Contact</Link>
        </nav>
        <div className="corr-tools">
          <Link className="btn btn-orange btn-sm" href="/startup-synergy/book">Book tickets</Link>
          <button className="corr-ico" onClick={() => setForceList((v) => !v)} aria-pressed={forceList} title="Switch between corridor and list">
            <span className="sr">List view</span><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
          </button>
          <button className="corr-ico" onClick={toggleTheme} aria-pressed={theme === "light"} title="Toggle light and dark">
            <span className="sr">Light theme</span>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">{theme === "dark" ? <circle cx="12" cy="12" r="4.5" /> : <path d="M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z" />}</svg>
          </button>
        </div>
      </header>

      <div className="corr-stage" ref={stage} aria-roledescription="gallery corridor">
        <h1 className="corr-h1">
          <span className="corr-eyebrow">{site.name}</span>
          Explore the corridor.
        </h1>
        <p className="corr-hint">{corridor.hint}</p>

        <div className="corr-scene" style={mode === "3d" ? { perspective: G.persp } : undefined}>
          <div className="corr-world" ref={world} style={mode === "3d" ? { transform: `translateZ(${cur.current * G.spacing}px)` } : undefined}>
            {mode === "3d" && (
              <>
                <div className="plane floor" aria-hidden="true" style={{ height: L, width: G.wallX * 2, marginLeft: -G.wallX, transform: `translateZ(1800px) translateY(${G.height / 2}px) rotateX(-90deg)` }} />
                <div className="plane ceil" aria-hidden="true" style={{ height: L, width: G.wallX * 2, marginLeft: -G.wallX, transform: `translateZ(1800px) translateY(${-G.height / 2}px) rotateX(-90deg)` }} />
                <div className="plane wall wl" aria-hidden="true" style={{ width: L, height: G.height, marginTop: -G.height / 2, transform: `translateZ(1800px) translateX(${-G.wallX}px) rotateY(90deg)` }} />
                <div className="plane wall wr" aria-hidden="true" style={{ width: L, height: G.height, marginTop: -G.height / 2, marginLeft: -L, transform: `translateZ(1800px) translateX(${G.wallX}px) rotateY(-90deg)` }} />
              </>
            )}
            <ul className="cp-list" aria-label="Event panels">
              {panels.map((p, i) => (
                <li key={p.slug} ref={(el) => { items.current[i] = el; }} className={`cp cp-${p.size}`} data-active={i === active} style={mode === "3d" ? staticStyle(p, i) : undefined}>
                  <button className="cp-face" onClick={(e) => openPanel(p.slug, e.currentTarget)} onFocus={() => mode === "3d" && goTo(i)} aria-haspopup="dialog" aria-label={`${p.title}. ${p.label}. Open details`}>
                    <PanelImage src={img(p)} alt="" eager={i < 3} />
                    <span className="cp-kicker">{p.kicker}</span>
                    <span className="cp-title">{p.title}</span>
                    <span className="cp-expand" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" /></svg></span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {mode === "3d" && (
          <nav className="corr-rail" aria-label="Jump to panel">
            {panels.map((p, i) => <button key={p.slug} className="dot" aria-label={`Go to ${p.title}`} aria-current={i === active ? "true" : undefined} onClick={() => goTo(i)} />)}
          </nav>
        )}
        <p className="sr" role="status">{mode === "3d" ? `Panel ${active + 1} of ${N}: ${panels[active].title}` : ""}</p>
      </div>

      {open && <Detail key={open.slug} panel={open} rect={openRect.current} flip={mode === "3d"} onClose={closePanel} gallery={gallery} team={team} />}
    </div>
  );
}

/* ------------------------------------------------------------------- detail */
function Detail({ panel: p, rect, flip, onClose, gallery, team }: { panel: Panel; rect: DOMRect | null; flip: boolean; onClose: () => void; gallery: GalleryItem[]; team: TeamMemberCard[] }) {
  const art = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const root = useRef<HTMLDivElement>(null);

  // FLIP: start the large image where the clicked panel was, then let it settle into place.
  useLayoutEffect(() => {
    const el = art.current;
    if (!el || !rect || !flip) return;
    const to = el.getBoundingClientRect();
    el.style.transition = "none";
    el.style.transformOrigin = "0 0";
    el.style.transform = `translate(${rect.left - to.left}px, ${rect.top - to.top}px) scale(${rect.width / to.width}, ${rect.height / to.height})`;
    el.getBoundingClientRect();
    el.style.transition = "";
    el.style.transform = "";
  }, [rect, flip]);

  useEffect(() => {
    closeBtn.current?.focus();
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopPropagation(); onClose(); }
      if (e.key === "Tab" && root.current) { // keep focus inside the dialog
        const f = [...root.current.querySelectorAll<HTMLElement>("a[href],button:not([disabled])")];
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [onClose]);

  const idx = corridor.panels.findIndex((x) => x.slug === p.slug);
  return (
    <div className="dv" role="dialog" aria-modal="true" aria-labelledby="dv-title" ref={root}>
      <div className="dv-backdrop" onClick={onClose} />
      <div className="dv-art" ref={art}><PanelImage src={img(p)} alt={`${p.title} (illustration)`} eager /></div>
      <aside className="dv-side">
        <button className="dv-close" ref={closeBtn} onClick={onClose}><span aria-hidden="true">✕</span><span className="sr">Close and return to the corridor</span></button>
        <p className="dv-kicker">{p.kicker}</p>
        <h2 id="dv-title">{p.title}</h2>
        <p className="dv-label">{p.label}</p>
        <p>{p.description}</p>
        {p.facts.length > 0 && <dl className="dv-facts">{p.facts.map((f) => <div key={f.k}><dt>{f.k}</dt><dd>{f.v}</dd></div>)}</dl>}

        {p.body === "sessions" && <Sessions />}
        {p.body === "rounds" && (
          <ol className="dv-rounds" aria-label="Nirman 2.0 rounds">
            {site.nirman.rounds.map((r) => (
              <li key={r.n}><Link replace scroll={false} href={`/events/nirman-round-${r.n}`}><b>Round {r.n}</b><span>{r.title}</span><small>{r.window}</small></Link></li>
            ))}
          </ol>
        )}
        {p.body === "round" && p.round && (
          <p className="dv-nav">
            {p.round > 1 && <Link replace scroll={false} href={`/events/nirman-round-${p.round - 1}`}>← Round {p.round - 1}</Link>}
            {p.round < 4 && <Link replace scroll={false} href={`/events/nirman-round-${p.round + 1}`}>Round {p.round + 1} →</Link>}
          </p>
        )}
        {p.body === "gallery" && <ul className="dv-thumbs">{gallery.map((g) => <li key={g.id}><img src={g.src || `/placeholder/${g.tone}`} alt={g.caption || g.title} loading="lazy" width={200} height={150} /><span>{g.title}</span></li>)}</ul>}
        {p.body === "team" && <ul className="dv-people">{team.map((m) => <li key={m.id}><b>{m.name}</b><span>{m.role}</span></li>)}</ul>}
        {p.body === "contact" && (
          <ul className="dv-people"><li><b>Email</b><a href={`mailto:${site.contact.email}`}>{site.contact.email}</a></li><li><b>Social</b><span><a href={site.contact.instagram}>Instagram</a> · <a href={site.contact.linkedin}>LinkedIn</a></span></li><li><b>Campus</b><span>{site.contact.address.join(", ")}</span></li></ul>
        )}
        {p.slug === "synergy" && <p className="dv-link">Competing in Nirman 2.0? <Link replace scroll={false} href="/events/nirman">See the competition →</Link> Registration is separate from tickets.</p>}

        <div className="dv-cta">
          {p.cta && <Link className="btn btn-orange" href={p.cta.href}>{p.cta.label}</Link>}
          {p.secondary && <Link className="btn btn-ghost" href={p.secondary.href}>{p.secondary.label}</Link>}
        </div>
        <p className="dv-step">{idx + 1} of {corridor.panels.length}</p>
      </aside>
    </div>
  );
}

function Sessions() {
  const [openId, setOpenId] = useState<string | null>(null);
  const days = useMemo(() => site.s2.days.map((d) => ({ d, list: sessions.filter((s) => s.id.startsWith(d.id)) })), []);
  return (
    <div className="dv-sessions">
      {days.map(({ d, list }) => (
        <section key={d.id} aria-label={`${d.label}, ${d.date}`}>
          <h3>{d.label} · {d.date}</h3>
          <ul className="sess">
            {list.map((s) => {
              const o = openId === s.id;
              return (
                <li key={s.id} className="sess-card" data-open={o}>
                  <button aria-expanded={o} aria-controls={`s-${s.id}`} onClick={() => setOpenId(o ? null : s.id)}>
                    <PanelImage src={img(s)} alt="" />
                    <span className="sess-t">{s.title}</span>
                    <span className="sess-plus" aria-hidden="true">{o ? "–" : "+"}</span>
                  </button>
                  <div id={`s-${s.id}`} className="sess-more" hidden={!o}>
                    <p><b>{s.time}</b><br />{s.venue}</p><p>{s.detail}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
