"use client";
import { useMemo, useRef, useState } from "react";
import { site } from "@/config/site";

type Av = Record<"day1" | "day2", { remaining: number }>;
type Person = { name: string; email: string; phone: string; college: string; branchYear: string };
const blank = (college = ""): Person => ({ name: "", email: "", phone: "", college, branchYear: "" });
const inr = (n: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
const VIT = "VIT Bhopal University";
const STEPS = ["Ticket", "Details", "Summary", "Payment"];

export function BookingFlow({ availability }: { availability: Av }) {
  const T = site.tickets;
  const [step, setStep] = useState(0);
  const [audience, setAudience] = useState<"vit" | "external">("vit");
  const [scope, setScope] = useState<"day1" | "day2" | "full">("full");
  const [qty, setQty] = useState(1);
  const [people, setPeople] = useState<Person[]>([blank(VIT)]);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [fatal, setFatal] = useState("");
  const idem = useRef<string>("");
  if (!idem.current && typeof crypto !== "undefined") idem.current = crypto.randomUUID();
  const head = useRef<HTMLHeadingElement>(null);

  const days = T.scopes.find((s) => s.id === scope)!.days as ("day1" | "day2")[];
  const maxQty = Math.min(T.maxPerBooking, ...days.map((d) => availability[d].remaining));
  const unit = T.prices[audience][scope];
  const total = unit * qty;
  const soldOut = (s: string) => (T.scopes.find((x) => x.id === s)!.days as ("day1" | "day2")[]).some((d) => availability[d].remaining < 1);

  const go = (n: number) => { setStep(n); setErrs({}); setTimeout(() => head.current?.focus(), 0); };
  const setQ = (n: number) => {
    const q = Math.max(1, Math.min(maxQty || 1, n));
    setQty(q);
    setPeople((p) => Array.from({ length: q }, (_, i) => p[i] ?? blank(audience === "vit" ? VIT : "")));
  };
  const setAud = (a: "vit" | "external") => {
    setAudience(a);
    setPeople((p) => p.map((x) => (a === "vit" ? { ...x, college: x.college || VIT } : x.college === VIT ? { ...x, college: "" } : x)));
  };
  const upd = (i: number, k: keyof Person, v: string) => setPeople((p) => p.map((x, j) => (j === i ? { ...x, [k]: v } : x)));

  function validateDetails() {
    const e: Record<string, string> = {};
    people.forEach((p, i) => {
      if (p.name.trim().length < 2) e[`${i}.name`] = "Enter the full name";
      if (p.college.trim().length < 2) e[`${i}.college`] = "Enter the college or organisation";
      if (!p.branchYear.trim()) e[`${i}.branchYear`] = "Enter branch and year, e.g. CSE, 3rd year";
      if (i === 0 || p.email) if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email.trim())) e[`${i}.email`] = "Enter a valid email";
      if (i === 0 && !/^(?:\+91|91|0)?[6-9]\d{9}$/.test(p.phone.replace(/[\s-]/g, ""))) e[`${i}.phone`] = "Enter a valid 10-digit mobile number";
    });
    setErrs(e);
    return !Object.keys(e).length;
  }

  async function pay() {
    setBusy(true); setFatal("");
    try {
      const [buyer, ...extras] = people;
      const res = await fetch("/api/bookings", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idemKey: idem.current, audience, scope, quantity: qty, buyer, extras: extras.map(({ phone, ...r }) => r), clientTotalPaise: total * 100 }),
      });
      const data = await res.json();
      if (res.ok) { window.location.href = `/pay/${data.bookingId}`; return; }
      if (res.status === 422 && data.fields) {
        const e: Record<string, string> = {};
        for (const [k, v] of Object.entries<string>(data.fields)) {
          const m = /^(buyer|extras)\.?(\d*)\.?(\w+)?/.exec(k);
          if (m) e[`${m[1] === "buyer" ? 0 : Number(m[2]) + 1}.${m[3]}`] = v;
        }
        setErrs(e); go(1); return;
      }
      setFatal(data.error ?? "Something went wrong. Please try again.");
    } catch { setFatal("Network problem. Please try again."); }
    setBusy(false);
  }

  const dayText = days.map((d) => (d === "day1" ? "Day 1 (Thu 21 Jan)" : "Day 2 (Fri 22 Jan)")).join(" + ");
  const E = (i: number, k: string) => errs[`${i}.${k}`];
  const fld = (i: number, k: keyof Person, label: string, type = "text", auto?: string, hint?: string, req = true) => {
    const id = `f-${i}-${k}`; const err = E(i, k);
    return (
      <div className="field">
        <label htmlFor={id}>{label}{!req && " (optional)"}</label>
        <input id={id} type={type} autoComplete={auto} value={people[i][k]} onChange={(e) => upd(i, k, e.target.value)} aria-invalid={!!err} aria-describedby={err ? `${id}-e` : hint ? `${id}-h` : undefined} />
        {err ? <div className="err" id={`${id}-e`}>{err}</div> : hint ? <div className="hint" id={`${id}-h`}>{hint}</div> : null}
      </div>
    );
  };

  return (
    <div className="grid g2-1" style={{ alignItems: "start" }}>
      <div>
        <ol className="steps-bar" aria-label="Booking progress">
          {STEPS.map((s, i) => <li key={s} className={i === step ? "on" : i < step ? "done" : ""} aria-current={i === step ? "step" : undefined}>{i + 1}. {s}</li>)}
        </ol>

        {step === 0 && (
          <div className="form">
            <h2 ref={head} tabIndex={-1}>Choose your ticket</h2>
            <fieldset className="fieldset"><legend>Who is attending?</legend>
              <div className="seg s2">
                {T.audiences.map((a) => (
                  <label className="opt" key={a.id}><input type="radio" name="aud" checked={audience === a.id} onChange={() => setAud(a.id as "vit")} /><span className="opt-body"><span className="opt-t">{a.label}</span><span className="opt-s">{a.note}</span></span></label>
                ))}
              </div>
            </fieldset>
            <fieldset className="fieldset"><legend>Which day(s)?</legend>
              <div className="seg s3">
                {T.scopes.map((s) => (
                  <label className="opt" key={s.id}><input type="radio" name="scope" disabled={soldOut(s.id)} checked={scope === s.id} onChange={() => { setScope(s.id as "day1"); setQty(1); setPeople((p) => p.slice(0, 1)); }} />
                    <span className="opt-body"><span className="opt-t">{s.label}</span><span className="opt-p">{inr(T.prices[audience][s.id as "day1"])}</span><span className="opt-s">{s.tagline}{soldOut(s.id) ? " · sold out" : ""}</span>
                      <ul className="inc">{s.days.flatMap((d) => T.includes[d as "day1"]).map((x) => <li key={x}>{x}</li>)}</ul></span></label>
                ))}
              </div>
            </fieldset>
            <div className="field"><span id="q-l" style={{ fontWeight: 700, fontSize: ".9rem", display: "block", marginBottom: 4 }}>Quantity (max {Math.min(T.maxPerBooking, maxQty || 0)})</span>
              <div className="qty" role="group" aria-labelledby="q-l">
                <button type="button" aria-label="Fewer tickets" onClick={() => setQ(qty - 1)} disabled={qty <= 1}>−</button>
                <output aria-live="polite">{qty}</output>
                <button type="button" aria-label="More tickets" onClick={() => setQ(qty + 1)} disabled={qty >= maxQty}>+</button>
              </div>
            </div>
            <div><button className="btn btn-orange" disabled={maxQty < 1} onClick={() => go(1)}>Continue to attendee details</button></div>
          </div>
        )}

        {step === 1 && (
          <form className="form" noValidate onSubmit={(e) => { e.preventDefault(); if (validateDetails()) go(2); }}>
            <h2 ref={head} tabIndex={-1}>Attendee details</h2>
            {Object.keys(errs).length > 0 && <div className="alert" role="alert">Please fix the highlighted fields.</div>}
            {people.map((_, i) => (
              <fieldset className="fieldset" key={i}>
                <legend>{i === 0 ? "Ticket 1: you (we email the tickets here)" : `Ticket ${i + 1}`}</legend>
                <div className="row two">{fld(i, "name", "Full name", "text", i === 0 ? "name" : "off")}{fld(i, "email", "Email", "email", i === 0 ? "email" : "off", i ? "Optional. Defaults to your email." : undefined, i === 0)}</div>
                {i === 0 && <div className="row two">{fld(0, "phone", "Mobile number", "tel", "tel", "10-digit Indian mobile")}<span /></div>}
                <div className="row two">{fld(i, "college", audience === "vit" ? "College" : "College or organisation", "text", "organization")}{fld(i, "branchYear", "Branch and year", "text", "off", "e.g. CSE, 3rd year")}</div>
              </fieldset>
            ))}
            <div style={{ display: "flex", gap: ".75rem", flexWrap: "wrap" }}><button type="button" className="btn btn-ghost" onClick={() => go(0)}>Back</button><button className="btn btn-orange">Review booking</button></div>
          </form>
        )}

        {step === 2 && (
          <div className="form">
            <h2 ref={head} tabIndex={-1}>Review your booking</h2>
            <div className="summary">
              <dl>
                <dt>Event</dt><dd>{site.s2.code} {site.s2.title}</dd>
                <dt>Pass</dt><dd>{T.scopes.find((s) => s.id === scope)!.label}</dd>
                <dt>Day(s)</dt><dd>{dayText}</dd>
                <dt>Attendee type</dt><dd>{T.audiences.find((a) => a.id === audience)!.label}</dd>
                <dt>Price each</dt><dd>{inr(unit)}</dd>
                <dt>Quantity</dt><dd>{qty}</dd>
              </dl>
              <div className="total"><span>Total</span><span>{inr(total)}</span></div>
            </div>
            <ul style={{ paddingLeft: "1.1rem" }}>{people.map((p, i) => <li key={i}>{p.name}, {p.college}</li>)}</ul>
            <p className="hint">Seats are held for {T.holdMinutes} minutes while you pay. Tickets are emailed to {people[0].email}.</p>
            {fatal && <div className="alert" role="alert">{fatal}</div>}
            <div style={{ display: "flex", gap: ".75rem", flexWrap: "wrap" }}><button className="btn btn-ghost" onClick={() => go(1)} disabled={busy}>Edit details</button><button className="btn btn-orange" onClick={pay} disabled={busy}>{busy ? "Reserving seats…" : `Continue to payment · ${inr(total)}`}</button></div>
          </div>
        )}
      </div>

      <aside className="sticky-side summary" aria-label="Order total">
        <h3 style={{ fontSize: "1.1rem" }}>Your order</h3>
        <dl><dt>{T.scopes.find((s) => s.id === scope)!.label} × {qty}</dt><dd>{inr(total)}</dd></dl>
        <div className="avail" style={{ marginTop: ".75rem" }}>{useMemo(() => days.map((d) => `${d === "day1" ? "Day 1" : "Day 2"}: ${availability[d].remaining} seats left`).join(" · "), [days, availability])}</div>
      </aside>
    </div>
  );
}
