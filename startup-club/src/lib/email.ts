import "server-only";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { env } from "./env";

export interface Mail {
  to: string;
  subject: string;
  html: string;
  text: string;
  attachments?: { filename: string; content: Buffer; contentType: string }[];
}

export const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Never throws: a mail failure must not undo a successful payment. Returns whether it was sent. */
export async function sendMail(m: Mail): Promise<boolean> {
  try {
    if (env.emailProvider() === "resend") {
      const key = process.env.RESEND_API_KEY;
      if (!key) throw new Error("RESEND_API_KEY not set");
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: env.emailFrom(),
          to: [m.to],
          subject: m.subject,
          html: m.html,
          text: m.text,
          attachments: m.attachments?.map((a) => ({ filename: a.filename, content: a.content.toString("base64") })),
        }),
      });
      if (!res.ok) throw new Error(`Resend ${res.status}`);
      return true;
    }
    // console provider: write to data/outbox so you can inspect emails locally
    const dir = path.join(process.env.DATA_DIR ?? path.join(process.cwd(), "data"), "outbox");
    await mkdir(dir, { recursive: true });
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const base = `${stamp}-${m.to.replace(/[^a-z0-9@._-]/gi, "_")}`;
    await writeFile(path.join(dir, `${base}.json`), JSON.stringify({ to: m.to, subject: m.subject, text: m.text, attachments: m.attachments?.map((a) => a.filename) }, null, 2));
    await writeFile(path.join(dir, `${base}.html`), m.html);
    console.log(`[email:console] -> ${m.to}: ${m.subject}`);
    return true;
  } catch (e) {
    console.error("[email] failed", (e as Error).message);
    return false;
  }
}

const shell = (title: string, body: string) => `<!doctype html><html><body style="margin:0;background:#F4F7FA;font-family:Helvetica,Arial,sans-serif;color:#111">
<div style="max-width:560px;margin:0 auto;padding:24px">
<div style="background:#23305C;color:#fff;padding:20px 24px;border-radius:8px 8px 0 0"><div style="font-family:Georgia,serif;font-size:22px">${esc(title)}</div><div style="color:#38BDF8;font-size:13px;margin-top:4px">VIT Bhopal Startup Club</div></div>
<div style="background:#fff;padding:24px;border:1px solid #DFE3E8;border-top:0;border-radius:0 0 8px 8px;line-height:1.55;font-size:15px">${body}</div>
<p style="color:#666;font-size:12px;text-align:center">You are receiving this because you booked or registered on the VIT Bhopal Startup Club site.</p></div></body></html>`;

export const layout = shell;
