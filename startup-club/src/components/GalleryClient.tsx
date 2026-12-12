"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { GalleryItem } from "@/lib/types";

const fmt = (d: string) => new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const src = (g: GalleryItem) => g.src || `/placeholder/${g.tone}`;

export function GalleryClient({ items, events }: { items: GalleryItem[]; events: { id: string; label: string }[] }) {
  const [f, setF] = useState("all");
  const [open, setOpen] = useState<number | null>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const list = f === "all" ? items : items.filter((i) => i.event === f);
  const label = (id: string) => events.find((e) => e.id === id)?.label ?? id;
  const close = useCallback(() => { setOpen(null); trigger.current?.focus(); }, []);
  const step = useCallback((d: number) => setOpen((o) => (o === null ? o : (o + d + list.length) % list.length)), [list.length]);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open, close, step]);

  const cur = open !== null ? list[open] : null;
  return (
    <>
      <div className="filters" role="group" aria-label="Filter by event">
        {[{ id: "all", label: "All" }, ...events].map((e) => (
          <button key={e.id} className="pill" aria-pressed={f === e.id} onClick={() => { setF(e.id); setOpen(null); }}>{e.label}</button>
        ))}
      </div>
      <p className="sr" role="status">{list.length} photos shown</p>
      {list.length === 0 && <p>No photos here yet.</p>}
      <ul className="gal" style={{ listStyle: "none", padding: 0 }}>
        {list.map((g, i) => (
          <li key={g.id}>
            <figure className="shot">
              <button onClick={(e) => { trigger.current = e.currentTarget; setOpen(i); }} aria-label={`Open photo: ${g.title}, ${label(g.event)}, ${fmt(g.date)}`}>
                <span className="img-wrap" style={{ display: "block" }}><img src={src(g)} alt={g.caption || g.title} loading="lazy" width={800} height={600} /></span>
              </button>
              <figcaption><b>{g.title}</b><small>{label(g.event)} · {fmt(g.date)}</small></figcaption>
            </figure>
          </li>
        ))}
      </ul>
      {cur && (
        <div className="lb" role="dialog" aria-modal="true" aria-label={cur.title} onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
          <div className="lb-in">
            <img src={src(cur)} alt={cur.caption || cur.title} />
            <div style={{ textAlign: "center" }}><b style={{ fontFamily: "var(--serif)", fontSize: "1.3rem" }}>{cur.title}</b><br />{cur.caption}<br /><small>{label(cur.event)} · {fmt(cur.date)} · {(open ?? 0) + 1} of {list.length}</small></div>
            <div className="lb-bar">
              <button className="pill" onClick={() => step(-1)}>← Previous</button>
              <button className="pill" autoFocus onClick={close}>Close</button>
              <button className="pill" onClick={() => step(1)}>Next →</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
