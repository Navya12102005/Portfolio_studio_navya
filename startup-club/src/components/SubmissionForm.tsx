"use client";
import { useState } from "react";
export function SubmissionForm({ teamId, keyStr, open, current }: { teamId: string; keyStr: string; open: boolean; current?: string }) {
  const [msg, setMsg] = useState(""); const [bad, setBad] = useState(false); const [busy, setBusy] = useState(false); const [cur, setCur] = useState(current);
  async function go(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setMsg("");
    const fd = new FormData(e.currentTarget); fd.set("teamId", teamId); fd.set("key", keyStr);
    const r = await fetch("/api/nirman/submission", { method: "POST", body: fd }); const d = await r.json().catch(() => ({}));
    setBad(!r.ok); setMsg(r.ok ? "Uploaded. This replaces any earlier deck." : d.error ?? "Upload failed"); if (r.ok) setCur(d.name); setBusy(false);
  }
  if (!open) return <div className="banner bad">PPT submissions are closed.</div>;
  return (
    <form className="form" onSubmit={go} style={{ maxWidth: 520 }}>
      {cur && <p>Current deck: <b>{cur}</b></p>}
      <div className="field"><label htmlFor="ppt">{cur ? "Replace your deck" : "Upload your deck"}</label><input id="ppt" name="ppt" type="file" required accept=".ppt,.pptx,.pdf" /><div className="hint">.pptx, .ppt or .pdf, up to 10 MB</div></div>
      <div><button className="btn btn-orange" disabled={busy}>{busy ? "Uploading…" : "Upload"}</button></div>
      {msg && <div className={`alert ${bad ? "" : "ok"}`} role={bad ? "alert" : "status"}>{msg}</div>}
    </form>
  );
}
