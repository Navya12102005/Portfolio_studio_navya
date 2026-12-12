"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type Cfg = { teamGroups: { id: string; label: string }[]; galleryEvents: { id: string; label: string }[]; rounds: { n: number; title: string }[] };
const TABS = ["Bookings", "Check-in", "Nirman teams", "Team panel", "Gallery"] as const;

async function api<T = any>(url: string, init?: RequestInit): Promise<{ ok: boolean; status: number; data: T }> {
  const r = await fetch(url, { ...init, headers: { ...(init?.body && !(init.body instanceof FormData) ? { "Content-Type": "application/json" } : {}), ...init?.headers } });
  return { ok: r.ok, status: r.status, data: await r.json().catch(() => ({} as T)) };
}

export function AdminApp({ authed: a0, config }: { authed: boolean; config: Cfg }) {
  const [authed, setAuthed] = useState(a0);
  const [tab, setTab] = useState<(typeof TABS)[number]>("Bookings");
  if (!authed) return <Login onDone={() => setAuthed(true)} />;
  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: ".5rem" }}>
        <h1 style={{ fontSize: "2rem" }}>Club admin</h1>
        <button className="btn btn-ghost btn-sm" style={{ color: "var(--navy)" }} onClick={async () => { await api("/api/admin/logout", { method: "POST" }); setAuthed(false); }}>Log out</button>
      </div>
      <div className="tabs" role="tablist" aria-label="Admin sections">
        {TABS.map((t) => <button key={t} role="tab" id={`tab-${t}`} aria-selected={tab === t} aria-controls="panel" className="tab" onClick={() => setTab(t)}>{t}</button>)}
      </div>
      <div id="panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {tab === "Bookings" && <Bookings />}
        {tab === "Check-in" && <CheckIn />}
        {tab === "Nirman teams" && <Teams cfg={config} />}
        {tab === "Team panel" && <Content kind="team" cfg={config} />}
        {tab === "Gallery" && <Content kind="gallery" cfg={config} />}
      </div>
    </>
  );
}

function Login({ onDone }: { onDone: () => void }) {
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  return (
    <form className="form card" style={{ maxWidth: 420, margin: "3rem auto" }} onSubmit={async (e) => {
      e.preventDefault(); setBusy(true); setErr("");
      const f = new FormData(e.currentTarget);
      const r = await api("/api/admin/login", { method: "POST", body: JSON.stringify({ email: f.get("email"), password: f.get("password") }) });
      if (r.ok) onDone(); else setErr(r.data.error ?? "Login failed"); setBusy(false);
    }}>
      <h1 style={{ fontSize: "1.8rem" }}>Admin login</h1>
      {err && <div className="alert" role="alert">{err}</div>}
      <div className="field"><label htmlFor="e">Email</label><input id="e" name="email" type="email" autoComplete="username" required /></div>
      <div className="field"><label htmlFor="p">Password</label><input id="p" name="password" type="password" autoComplete="current-password" required /></div>
      <button className="btn btn-navy" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}

/* ---------------------------------------------------------------- bookings */
function Bookings() {
  const [d, setD] = useState<any>(null); const [q, setQ] = useState(""); const [st, setSt] = useState("all");
  const load = useCallback(async () => { const r = await api("/api/admin/bookings"); if (r.ok) setD(r.data); }, []);
  useEffect(() => { load(); }, [load]);
  const rows = useMemo(() => (d?.bookings ?? []).filter((b: any) => (st === "all" || b.status === st) && (!q || JSON.stringify([b.ref, b.buyer, b.tickets.map((t: any) => t.code)]).toLowerCase().includes(q.toLowerCase()))), [d, q, st]);
  if (!d) return <p>Loading…</p>;
  const paid = d.bookings.filter((b: any) => b.status === "paid");
  const rev = paid.reduce((n: number, b: any) => n + b.amountPaise, 0) / 100;
  const seats = paid.reduce((n: number, b: any) => n + b.quantity, 0);
  const inn = (day: string) => paid.reduce((n: number, b: any) => n + b.tickets.filter((t: any) => t.checkedIn[day]).length, 0);
  return (
    <>
      <div className="stats">
        <div className="stat"><b>{paid.length}</b><span>paid bookings ({seats} tickets)</span></div>
        <div className="stat"><b>₹{rev.toLocaleString("en-IN")}</b><span>revenue</span></div>
        <div className="stat"><b>{d.availability.day1.taken}/{d.availability.day1.capacity}</b><span>Day 1 seats taken</span></div>
        <div className="stat"><b>{d.availability.day2.taken}/{d.availability.day2.capacity}</b><span>Day 2 seats taken</span></div>
        <div className="stat"><b>{inn("day1")} / {inn("day2")}</b><span>checked in D1 / D2</span></div>
      </div>
      <div className="toolbar">
        <label className="sr" htmlFor="bq">Search</label><input id="bq" placeholder="Search name, email, code…" value={q} onChange={(e) => setQ(e.target.value)} />
        <label className="sr" htmlFor="bs">Status</label><select id="bs" value={st} onChange={(e) => setSt(e.target.value)}>{["all", "paid", "pending", "failed", "needs_refund"].map((s) => <option key={s}>{s}</option>)}</select>
        <button className="btn btn-ghost btn-sm" style={{ color: "var(--navy)" }} onClick={load}>Refresh</button>
        <a className="btn btn-navy btn-sm" href="/api/admin/export/bookings" download>Export CSV</a>
      </div>
      <div className="tbl-wrap"><table>
        <caption className="sr">Bookings</caption>
        <thead><tr><th>Ref</th><th>Status</th><th>Buyer</th><th>Pass</th><th>Qty</th><th>Total</th><th>Tickets</th><th>Created</th></tr></thead>
        <tbody>{rows.map((b: any) => (
          <tr key={b.id}><td>{b.ref}</td><td><span className={`st ${b.status}`}>{b.status}</span>{b.payment.note && <div className="hint">{b.payment.note}</div>}</td>
            <td>{b.buyer.name}<div className="hint">{b.buyer.email} · {b.buyer.phone}<br />{b.buyer.college}</div></td>
            <td>{b.audience} · {b.scope}</td><td>{b.quantity}</td><td>₹{b.amountPaise / 100}</td>
            <td>{b.tickets.map((t: any) => <div key={t.code} className="code" style={{ fontSize: ".8rem" }}>{t.code} {t.checkedIn.day1 ? "✔D1" : ""} {t.checkedIn.day2 ? "✔D2" : ""}</div>)}</td>
            <td>{new Date(b.createdAt).toLocaleString("en-IN")}</td></tr>))}
        </tbody></table></div>
      {!rows.length && <p>No bookings match.</p>}
    </>
  );
}

/* ----------------------------------------------------------------- check-in */
function CheckIn() {
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  const [day, setDay] = useState<"day1" | "day2">(today === "2027-01-22" ? "day2" : "day1");
  const [res, setRes] = useState<any>(null); const [manual, setManual] = useState("");
  const [cam, setCam] = useState(false); const [camErr, setCamErr] = useState("");
  const video = useRef<HTMLVideoElement>(null); const last = useRef({ v: "", t: 0 });
  const canScan = typeof window !== "undefined" && "BarcodeDetector" in window;

  const submit = useCallback(async (token: string) => {
    const r = await api("/api/admin/checkin", { method: "POST", body: JSON.stringify({ token, day }) });
    setRes(r.ok ? r.data : { result: "invalid", message: r.data.error ?? "Error" });
  }, [day]);

  useEffect(() => {
    if (!cam) return;
    let stop = false, stream: MediaStream | undefined, raf = 0;
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        if (!video.current) return; video.current.srcObject = stream; await video.current.play();
        const det = new (window as any).BarcodeDetector({ formats: ["qr_code"] });
        const loop = async () => {
          if (stop) return;
          try { const codes = await det.detect(video.current!); const v = codes[0]?.rawValue;
            if (v && !(v === last.current.v && Date.now() - last.current.t < 4000)) { last.current = { v, t: Date.now() }; await submit(v); } } catch {}
          raf = requestAnimationFrame(loop);
        }; loop();
      } catch { setCamErr("Camera unavailable. Use manual entry."); setCam(false); }
    })();
    return () => { stop = true; cancelAnimationFrame(raf); stream?.getTracks().forEach((t) => t.stop()); };
  }, [cam, submit]);

  const cls = res?.result === "ok" ? "ok" : res?.result === "already" || res?.result === "wrong_day" ? "warn" : "bad";
  return (
    <div style={{ maxWidth: 560 }}>
      <div className="field"><label htmlFor="day">Checking in for</label><select id="day" value={day} onChange={(e) => setDay(e.target.value as "day1")}><option value="day1">Day 1 · 21 Jan</option><option value="day2">Day 2 · 22 Jan</option></select></div>
      <div style={{ margin: "1rem 0" }}>
        {canScan ? <button className="btn btn-navy" onClick={() => setCam(!cam)}>{cam ? "Stop camera" : "Scan QR with camera"}</button> : <p className="hint">This browser cannot scan QR codes. Use Chrome on Android/desktop, or type the code below.</p>}
        {camErr && <p className="err">{camErr}</p>}
      </div>
      {cam && <video ref={video} className="scan" muted playsInline aria-label="Camera preview for QR scanning" />}
      <form className="toolbar" onSubmit={(e) => { e.preventDefault(); if (manual.trim()) { submit(manual); setManual(""); } }}>
        <label className="sr" htmlFor="mc">Ticket code</label><input id="mc" placeholder="SS27-XXXXXXXX" value={manual} onChange={(e) => setManual(e.target.value)} autoComplete="off" />
        <button className="btn btn-orange btn-sm">Check in</button>
      </form>
      <div role="status" aria-live="assertive">{res && <div className={`scan-res ${cls}`}>{res.result === "ok" ? "✔ " : "⚠ "}{res.message}{res.name && <div style={{ fontWeight: 400, fontSize: "1rem" }}>{res.name} · {res.college} · {res.audience === "vit" ? "VIT student" : "External"}<br /><span className="code">{res.code}</span></div>}</div>}</div>
    </div>
  );
}

/* -------------------------------------------------------------- Nirman teams */
function Teams({ cfg }: { cfg: Cfg }) {
  const [teams, setTeams] = useState<any[] | null>(null); const [sel, setSel] = useState<Set<string>>(new Set());
  const [round, setRound] = useState(2); const [msg, setMsg] = useState(""); const [note, setNote] = useState(""); const [email, setEmail] = useState(true);
  const load = useCallback(async () => { const r = await api("/api/admin/teams"); if (r.ok) setTeams(r.data.teams); }, []);
  useEffect(() => { load(); }, [load]);
  async function act(action: "advance" | "eliminate" | "message") {
    if (!sel.size) return setMsg("Select at least one team.");
    if (!confirm(`${action} ${sel.size} team(s) for round ${round}${email ? " and send emails" : ""}?`)) return;
    const r = await api("/api/admin/teams/action", { method: "POST", body: JSON.stringify({ ids: [...sel], action, round, message: note, sendEmail: email }) });
    setMsg(r.ok ? `Updated ${r.data.updated}, emailed ${r.data.emailed}.` : r.data.error); setSel(new Set()); load();
  }
  if (!teams) return <p>Loading…</p>;
  const tgl = (id: string) => setSel((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  return (
    <>
      <div className="stats"><div className="stat"><b>{teams.length}</b><span>teams registered</span></div><div className="stat"><b>{teams.filter((t) => t.internal).length}</b><span>internal (VIT Bhopal)</span></div><div className="stat"><b>{teams.filter((t) => t.ppt).length}</b><span>PPTs received</span></div></div>
      <fieldset className="fieldset" style={{ marginBottom: "1rem" }}><legend>Notify selected teams ({sel.size})</legend>
        <div className="toolbar">
          <label htmlFor="rnd">Round</label><select id="rnd" value={round} onChange={(e) => setRound(Number(e.target.value))}>{cfg.rounds.map((r) => <option key={r.n} value={r.n}>Round {r.n}</option>)}</select>
          <label><input type="checkbox" checked={email} onChange={(e) => setEmail(e.target.checked)} /> Send email</label>
        </div>
        <div className="field"><label htmlFor="nt">Custom message (optional; a default is used for advance/eliminate)</label><textarea id="nt" value={note} onChange={(e) => setNote(e.target.value)} style={{ minHeight: 70 }} /></div>
        <div className="toolbar" style={{ marginTop: ".75rem" }}>
          <button className="btn btn-navy btn-sm" onClick={() => act("advance")}>Advance to round</button>
          <button className="btn btn-ghost btn-sm" style={{ color: "var(--navy)" }} onClick={() => act("eliminate")}>Eliminate at round</button>
          <button className="btn btn-ghost btn-sm" style={{ color: "var(--navy)" }} onClick={() => act("message")}>Send message only</button>
          <a className="btn btn-navy btn-sm" href="/api/admin/export/teams" download>Export CSV</a>
          <span role="status">{msg}</span>
        </div>
      </fieldset>
      <div className="tbl-wrap"><table><caption className="sr">Nirman teams</caption>
        <thead><tr><th><span className="sr">Select</span></th><th>Ref</th><th>Team</th><th>Track</th><th>Leader</th><th>Round</th><th>Status</th><th>PPT</th></tr></thead>
        <tbody>{teams.map((t) => (
          <tr key={t.id}><td><input type="checkbox" aria-label={`Select ${t.name}`} checked={sel.has(t.id)} onChange={() => tgl(t.id)} /></td><td>{t.ref}</td>
            <td><b>{t.name}</b> {t.internal ? <span className="st">VITB</span> : <span className="st">ext</span>}<div className="hint">{t.members.length} members</div></td><td>{t.track}</td>
            <td>{t.members[0].name}<div className="hint">{t.members[0].email}</div></td><td>{t.round}</td><td><span className={`st ${t.status}`}>{t.status}</span></td>
            <td>{t.ppt ? <a href={`/api/admin/teams/${t.id}/ppt`}>Download</a> : "-"}</td></tr>))}</tbody></table></div>
    </>
  );
}

/* ----------------------------------------------- team panel + gallery editor */
function Content({ kind, cfg }: { kind: "team" | "gallery"; cfg: Cfg }) {
  const [items, setItems] = useState<any[] | null>(null); const [edit, setEdit] = useState<any | null>(null); const [errs, setErrs] = useState<Record<string, string>>({}); const [msg, setMsg] = useState("");
  const load = useCallback(async () => { const r = await api(`/api/admin/content/${kind}`); if (r.ok) setItems(r.data.items); }, [kind]);
  useEffect(() => { setEdit(null); load(); }, [load]);
  const fresh = () => (kind === "team" ? { group: cfg.teamGroups[0].id, name: "", role: "", bio: "", linkedin: "", photo: "", sort: (items?.length ?? 0) + 1 } : { event: cfg.galleryEvents[0].id, title: "", caption: "", date: new Date().toISOString().slice(0, 10), src: "", tone: 1 });
  async function save(e: React.FormEvent) {
    e.preventDefault();
    const r = await api(`/api/admin/content/${kind}`, { method: "POST", body: JSON.stringify(edit) });
    if (r.ok) { setEdit(null); setErrs({}); setMsg("Saved."); load(); } else { setErrs(r.data.fields ?? {}); setMsg(r.data.error ?? "Error"); }
  }
  async function upload(file: File) {
    const fd = new FormData(); fd.set("file", file); const r = await api("/api/admin/upload", { method: "POST", body: fd });
    if (r.ok) setEdit((x: any) => ({ ...x, [kind === "team" ? "photo" : "src"]: r.data.url })); else setMsg(r.data.error);
  }
  if (!items) return <p>Loading…</p>;
  const F = (k: string, label: string, type = "text", extra: any = {}) => (
    <div className="field"><label htmlFor={`c-${k}`}>{label}</label>
      <input id={`c-${k}`} type={type} value={edit[k] ?? ""} onChange={(e) => setEdit({ ...edit, [k]: type === "number" ? Number(e.target.value) : e.target.value })} aria-invalid={!!errs[k]} {...extra} />
      {errs[k] && <div className="err">{errs[k]}</div>}</div>
  );
  const sel = (k: string, label: string, opts: { id: string; label: string }[]) => (
    <div className="field"><label htmlFor={`c-${k}`}>{label}</label><select id={`c-${k}`} value={edit[k]} onChange={(e) => setEdit({ ...edit, [k]: e.target.value })}>{opts.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}</select></div>
  );
  return (
    <>
      <div className="toolbar"><button className="btn btn-orange btn-sm" onClick={() => { setEdit(fresh()); setErrs({}); }}>+ Add {kind === "team" ? "member" : "photo"}</button><span role="status">{msg}</span></div>
      {edit && (
        <form className="form fieldset" onSubmit={save} style={{ marginBottom: "1.5rem" }}>
          <div className="row two">
            {kind === "team" ? <>{sel("group", "Group", cfg.teamGroups)}{F("sort", "Order", "number")}{F("name", "Name")}{F("role", "Role")}{F("linkedin", "LinkedIn URL", "url")}</> : <>{sel("event", "Event", cfg.galleryEvents)}{F("date", "Date", "date")}{F("title", "Title")}{F("tone", "Placeholder tone (1-12)", "number")}</>}
          </div>
          <div className="field"><label htmlFor="c-t">{kind === "team" ? "Bio" : "Caption"}</label><textarea id="c-t" style={{ minHeight: 80 }} value={(kind === "team" ? edit.bio : edit.caption) ?? ""} onChange={(e) => setEdit({ ...edit, [kind === "team" ? "bio" : "caption"]: e.target.value })} /></div>
          <div className="row two">
            {F(kind === "team" ? "photo" : "src", "Image URL (https:// or /path)", "text")}
            <div className="field"><label htmlFor="c-up">…or upload (png, jpg, webp ≤ 3 MB)</label><input id="c-up" type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} /></div>
          </div>
          <div className="toolbar"><button className="btn btn-navy btn-sm">Save</button><button type="button" className="btn btn-ghost btn-sm" style={{ color: "var(--navy)" }} onClick={() => setEdit(null)}>Cancel</button></div>
        </form>
      )}
      <div className="tbl-wrap"><table><caption className="sr">{kind}</caption>
        <thead><tr><th>{kind === "team" ? "Name" : "Title"}</th><th>{kind === "team" ? "Role" : "Event"}</th><th>{kind === "team" ? "Group" : "Date"}</th><th><span className="sr">Actions</span></th></tr></thead>
        <tbody>{items.map((i) => (
          <tr key={i.id}><td>{kind === "team" ? i.name : i.title}</td><td>{kind === "team" ? i.role : i.event}</td><td>{kind === "team" ? i.group : i.date}</td>
            <td style={{ whiteSpace: "nowrap" }}><button className="btn btn-ghost btn-sm" style={{ color: "var(--navy)" }} onClick={() => { setEdit({ ...i }); setErrs({}); window.scrollTo({ top: 0 }); }}>Edit</button>{" "}
              <button className="btn btn-ghost btn-sm" style={{ color: "#b3261e" }} onClick={async () => { if (confirm("Delete?")) { await api(`/api/admin/content/${kind}?id=${encodeURIComponent(i.id)}`, { method: "DELETE" }); load(); } }}>Delete</button></td></tr>))}</tbody></table></div>
    </>
  );
}
