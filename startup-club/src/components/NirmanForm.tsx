"use client";
import { useRef, useState } from "react";
import { site } from "@/config/site";

type M = { name: string; email: string; phone: string; college: string; branch: string; year: string };
const blank = (): M => ({ name: "", email: "", phone: "", college: "", branch: "", year: "" });

export function NirmanForm({ open }: { open: boolean }) {
  const N = site.nirman;
  const [name, setName] = useState(""); const [track, setTrack] = useState<"HW" | "SW" | "">("");
  const [idea, setIdea] = useState(""); const [members, setMembers] = useState<M[]>([blank()]);
  const [file, setFile] = useState<File | null>(null);
  const [errs, setErrs] = useState<Record<string, string>>({}); const [busy, setBusy] = useState(false);
  const [fatal, setFatal] = useState(""); const [done, setDone] = useState<{ ref: string; link: string } | null>(null);
  const top = useRef<HTMLDivElement>(null);

  const upd = (i: number, k: keyof M, v: string) => setMembers((m) => m.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  const E = (k: string) => errs[k];

  function validate() {
    const e: Record<string, string> = {};
    if (name.trim().length < 2) e.name = "Enter a team name";
    if (!track) e.track = "Choose a track";
    if (idea.trim().length < 50) e.idea = `Describe your idea in at least 50 characters (${idea.trim().length} so far)`;
    members.forEach((m, i) => {
      if (m.name.trim().length < 2) e[`members.${i}.name`] = "Required";
      if (m.college.trim().length < 2) e[`members.${i}.college`] = "Required";
      if (!m.branch.trim()) e[`members.${i}.branch`] = "Required";
      if (!m.year.trim()) e[`members.${i}.year`] = "Required";
      if (i === 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m.email)) e[`members.0.email`] = "Valid email required for the team leader";
      if (i === 0 && !/^(?:\+91|91|0)?[6-9]\d{9}$/.test(m.phone.replace(/[\s-]/g, ""))) e[`members.0.phone`] = "Valid mobile number required";
    });
    if (file && file.size > N.pptMaxMb * 1024 * 1024) e.ppt = `File must be under ${N.pptMaxMb} MB`;
    setErrs(e);
    return e;
  }

  async function submit(ev: React.FormEvent) {
    ev.preventDefault(); setFatal("");
    const e = validate();
    if (Object.keys(e).length) { document.getElementById("form-alert")?.focus(); return; }
    setBusy(true);
    const fd = new FormData();
    fd.set("payload", JSON.stringify({ name, track, idea, members }));
    if (file) fd.set("ppt", file);
    try {
      const r = await fetch("/api/nirman/register", { method: "POST", body: fd });
      const d = await r.json();
      if (r.ok) { setDone({ ref: d.ref, link: d.submissionLink }); setTimeout(() => top.current?.focus(), 0); }
      else { if (d.fields) setErrs(d.fields); setFatal(d.error ?? "Could not register"); setTimeout(() => document.getElementById("form-alert")?.focus(), 0); }
    } catch { setFatal("Network problem. Please try again."); }
    setBusy(false);
  }

  if (done)
    return (
      <div className="alert ok" ref={top} tabIndex={-1} role="status">
        <h2 style={{ color: "#0d4a40" }}>Team registered 🎉</h2>
        <p>Reference <b>{done.ref}</b>. We emailed a confirmation to the team leader.</p>
        <p>{file ? "Your deck was uploaded. " : ""}Use your private link to {file ? "replace" : "upload"} your PPT until 10 January. Keep it private:</p>
        <p><a href={done.link} style={{ wordBreak: "break-all" }}>{done.link}</a></p>
      </div>
    );

  if (!open) return null;
  const err = Object.keys(errs).length || fatal;
  const F = ({ id, label, type = "text", value, on, error, auto, hint }: any) => (
    <div className="field"><label htmlFor={id}>{label}</label>
      <input id={id} type={type} value={value} autoComplete={auto ?? "off"} onChange={(e) => on(e.target.value)} aria-invalid={!!error} aria-describedby={error ? `${id}-e` : hint ? `${id}-h` : undefined} />
      {error ? <div className="err" id={`${id}-e`}>{error}</div> : hint ? <div className="hint" id={`${id}-h`}>{hint}</div> : null}</div>
  );
  return (
    <form className="form" onSubmit={submit} noValidate>
      {err ? <div id="form-alert" tabIndex={-1} className="alert" role="alert">{fatal || "Please fix the highlighted fields."}</div> : null}
      <fieldset className="fieldset"><legend>Team</legend>
        <div className="row two">
          <F id="team-name" label="Team name" value={name} on={setName} error={E("name")} />
          <div className="field"><label htmlFor="track">Track</label>
            <select id="track" value={track} onChange={(e) => setTrack(e.target.value as "HW")} aria-invalid={!!E("track")}><option value="">Choose…</option><option value="HW">Hardware (HW)</option><option value="SW">Software (SW)</option></select>
            {E("track") && <div className="err">{E("track")}</div>}</div>
        </div>
        <div className="field" style={{ marginTop: "1rem" }}><label htmlFor="idea">Idea summary</label>
          <textarea id="idea" value={idea} maxLength={1200} onChange={(e) => setIdea(e.target.value)} aria-invalid={!!E("idea")} aria-describedby="idea-h" />
          {E("idea") ? <div className="err">{E("idea")}</div> : <div className="hint" id="idea-h">What problem, for whom, and how. {idea.length}/1200</div>}</div>
      </fieldset>
      {members.map((m, i) => (
        <fieldset className="fieldset" key={i}><legend>{i === 0 ? "Team leader" : `Member ${i + 1}`}</legend>
          <div className="row two"><F id={`m${i}n`} label="Full name" value={m.name} on={(v: string) => upd(i, "name", v)} error={E(`members.${i}.name`)} auto={i ? "off" : "name"} />
            <F id={`m${i}c`} label="College" value={m.college} on={(v: string) => upd(i, "college", v)} error={E(`members.${i}.college`)} /></div>
          <div className="row two" style={{ marginTop: "1rem" }}><F id={`m${i}b`} label="Branch" value={m.branch} on={(v: string) => upd(i, "branch", v)} error={E(`members.${i}.branch`)} /><F id={`m${i}y`} label="Year" value={m.year} on={(v: string) => upd(i, "year", v)} error={E(`members.${i}.year`)} hint="e.g. 3rd" /></div>
          {i === 0 && <div className="row two" style={{ marginTop: "1rem" }}><F id="m0e" type="email" label="Email" value={m.email} on={(v: string) => upd(0, "email", v)} error={E("members.0.email")} auto="email" hint="Confirmations and round results go here" /><F id="m0p" type="tel" label="Mobile" value={m.phone} on={(v: string) => upd(0, "phone", v)} error={E("members.0.phone")} auto="tel" /></div>}
          {i > 0 && <button type="button" className="btn btn-ghost btn-sm" style={{ marginTop: "1rem", color: "var(--navy)" }} onClick={() => setMembers((x) => x.filter((_, j) => j !== i))}>Remove member {i + 1}</button>}
        </fieldset>
      ))}
      {members.length < N.maxMembers && <div><button type="button" className="btn btn-ghost" style={{ color: "var(--navy)" }} onClick={() => setMembers((m) => [...m, blank()])}>+ Add a member ({members.length}/{N.maxMembers})</button></div>}
      <fieldset className="fieldset"><legend>Round 1 idea deck</legend>
        <div className="field"><label htmlFor="ppt">PPT upload (optional now)</label>
          <input id="ppt" type="file" accept=".ppt,.pptx,.pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} aria-invalid={!!E("ppt")} aria-describedby="ppt-h" />
          {E("ppt") ? <div className="err">{E("ppt")}</div> : <div className="hint" id="ppt-h">.pptx, .ppt or .pdf, up to {N.pptMaxMb} MB. You can also upload or replace it later until 10 Jan.</div>}</div>
      </fieldset>
      <div><button className="btn btn-orange" disabled={busy}>{busy ? "Registering…" : "Register team"}</button></div>
    </form>
  );
}
