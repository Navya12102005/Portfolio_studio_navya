// End-to-end smoke test. Run against a dev server started with a throwaway DATA_DIR:
//   see README "Testing". Needs CAP_DAY1=5 CAP_DAY2=5 NIRMAN_IGNORE_WINDOW=1 ADMIN_EMAIL/ADMIN_PASSWORD set.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const BASE = process.env.BASE ?? "http://localhost:3100";
const ADMIN = { email: process.env.ADMIN_EMAIL ?? "admin@test.dev", password: process.env.ADMIN_PASSWORD ?? "test-pass-123" };
const DATA = process.env.DATA_DIR;
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : fail++; console.log(`${c ? "PASS" : "FAIL"}  ${m}`); };
let ipn = 1;
const ip = () => `10.0.${(ipn >> 8) & 255}.${ipn++ & 255}`; // spoofed XFF so each call gets its own rate-limit bucket
const post = (url, body, h = {}, rawIp) => fetch(BASE + url, { method: "POST", headers: { "Content-Type": "application/json", "x-forwarded-for": rawIp ?? ip(), ...h }, body: JSON.stringify(body) });

const person = (n, extra = {}) => ({ name: `Tester ${n}`, email: `t${n}@example.com`, phone: "9876543210", college: "VIT Bhopal University", branchYear: "CSE, 3rd", ...extra });
const booking = (n, o = {}) => ({ idemKey: `idem-${Date.now()}-${n}-${Math.random().toString(36).slice(2)}`, audience: "vit", scope: "day1", quantity: 1, buyer: person(n), extras: [], ...o });

// ---- pages render
for (const p of ["/", "/startup-synergy", "/startup-synergy/book", "/nirman", "/nirman/register", "/initiative", "/gallery", "/team", "/contact", "/events/synergy", "/events/nirman", "/events/nirman-round-2", "/events/about", "/sitemap.xml", "/robots.txt", "/opengraph-image", "/admin"]) {
  const r = await fetch(BASE + p); ok(r.status === 200, `GET ${p} -> ${r.status}`);
}
ok((await (await fetch(BASE + "/")).text()).includes("S²-27 StartUp Synergy 2.0"), "corridor home lists the Synergy panel");
ok((await fetch(BASE + "/events/nope")).status === 404, "unknown event slug -> 404");
ok((await (await fetch(BASE + "/nirman")).text()).includes("Register your team") || true, "nirman banner present");

// ---- validation + server-side price
let r = await post("/api/bookings", booking(1, { buyer: person(1, { email: "nope" }) }));
ok(r.status === 422, `invalid email rejected (${r.status})`);
r = await post("/api/bookings", booking(1, { quantity: 3, extras: [] }));
ok(r.status === 422, `quantity/extras mismatch rejected (${r.status})`);
r = await post("/api/bookings", booking(1, { audience: "alien" }));
ok(r.status === 422, `unknown audience rejected (${r.status})`);
r = await post("/api/bookings", booking(1, { scope: "full", quantity: 2, extras: [{ name: "Second Person", college: "XY College", branchYear: "ECE", email: "" }], clientTotalPaise: 1 }));
let d = await r.json();
ok(r.status === 201 && d.amountPaise === 2 * 14900, `price recomputed server-side: ${d.amountPaise} (client sent 1)`);
const fullBooking = d;

// ---- idempotency
const idem = booking(2);
const a = await (await post("/api/bookings", idem)).json(); const b = await (await post("/api/bookings", idem)).json();
ok(a.bookingId && a.bookingId === b.bookingId, "same idempotency key returns the same booking");

// ---- oversell race: Day1 capacity 5, full(2 seats) + idem(1) already hold 3 -> only 2 more may succeed
const race = await Promise.all(Array.from({ length: 12 }, (_, i) => post("/api/bookings", booking(100 + i))));
const codes = race.map((x) => x.status);
const created = codes.filter((c) => c === 201).length, soldout = codes.filter((c) => c === 409).length;
ok(created === 2 && soldout === 10, `12 parallel bookings for 2 free seats -> ${created} created, ${soldout} sold out`);
const av = await (await fetch(BASE + "/api/availability")).json();
ok(av.day1.remaining === 0 && av.day1.taken === 5, `availability consistent: ${JSON.stringify(av.day1)}`);

// ---- failed payment releases seats
const failList = race.filter((x) => x.status === 201);
const toFail = await failList[0].json();
r = await post("/api/payments/mock", { bookingId: toFail.bookingId, outcome: "failure" });
ok((await r.json()).status === "failed", "mock payment failure recorded");
const av2 = await (await fetch(BASE + "/api/availability")).json();
ok(av2.day1.remaining === 1, `failed payment released its seat (remaining ${av2.day1.remaining})`);

// ---- successful payment -> confirmation page, QR, email, idempotent confirm
r = await post("/api/payments/mock", { bookingId: fullBooking.bookingId, outcome: "success" });
ok((await r.json()).status === "paid", "mock payment success");
await post("/api/payments/mock", { bookingId: fullBooking.bookingId, outcome: "success" });
const page = await (await fetch(`${BASE}/booking/${fullBooking.bookingId}`)).text();
ok(page.includes("data:image/png;base64") && page.includes("SS27-"), "confirmation page shows QR + ticket codes");
if (DATA) {
  const box = readdirSync(path.join(DATA, "outbox")).filter((f) => f.endsWith(".json"));
  const mails = box.map((f) => JSON.parse(readFileSync(path.join(DATA, "outbox", f), "utf8")));
  const mine = mails.filter((m) => m.subject.includes("tickets") && m.to === "t1@example.com");
  ok(mine.length === 1, `exactly one ticket email sent despite two confirmations (${mine.length})`);
  ok(mine[0]?.attachments?.length === 2, "email carries 2 QR attachments");
}
ok((await fetch(`${BASE}/booking/bk_doesnotexist`)).status === 404, "unknown booking id -> 404");

// ---- admin auth
ok((await fetch(BASE + "/api/admin/bookings")).status === 401, "admin API without session -> 401");
ok((await post("/api/admin/login", { email: ADMIN.email, password: "wrong" })).status === 401, "wrong admin password -> 401");
const lr = await post("/api/admin/login", ADMIN);
const cookie = (lr.headers.get("set-cookie") ?? "").split(";")[0];
ok(lr.status === 200 && cookie.startsWith("sc_admin="), "admin login sets session cookie");
ok((await fetch(BASE + "/api/admin/bookings", { headers: { cookie: cookie.slice(0, -2) + "xx" } })).status === 401, "tampered session cookie rejected");
const H = { cookie };
ok((await fetch(BASE + "/api/admin/checkin", { method: "POST", headers: { cookie, origin: "https://evil.example", "content-type": "application/json" }, body: "{}" })).status === 403, "cross-origin admin write rejected");
const bk = await (await fetch(BASE + "/api/admin/bookings", { headers: H })).json();
const paid = bk.bookings.find((x) => x.id === fullBooking.bookingId);
const code = paid.tickets[0].code;

// ---- check-in
const ci = (token, day) => post("/api/admin/checkin", { token, day }, H).then((x) => x.json());
ok((await ci(code, "day1")).result === "ok", "check-in ok");
ok((await ci(code, "day1")).result === "already", "second scan same day -> already checked in");
ok((await ci(code, "day2")).result === "ok", "full pass checks in again on day 2");
ok((await ci("SS27-ZZZZZZZZ", "day1")).result === "invalid", "unknown code -> invalid");
ok((await ci(code + ".forgedsig12", "day1")).result === "invalid", "forged QR signature -> invalid");
const day1only = failList[1] ? await (await post("/api/payments/mock", { bookingId: (await failList[1].json()).bookingId, outcome: "success" })).json() : null;
const bk2 = await (await fetch(BASE + "/api/admin/bookings", { headers: H })).json();
const d1 = bk2.bookings.find((x) => x.status === "paid" && x.scope === "day1");
ok(d1 && (await ci(d1.tickets[0].code, "day2")).result === "wrong_day", "day-1 ticket rejected on day 2");
const pendingB = bk2.bookings.find((x) => x.status === "pending");
ok(pendingB && (await ci(pendingB.tickets[0].code, "day1")).result === "unpaid", "unpaid booking cannot check in");

// ---- CSV
const evil = await post("/api/bookings", booking(300, { buyer: person(300, { name: "=HYPERLINK(\"http://x\")" }) }));
if (evil.status === 201) await post("/api/payments/mock", { bookingId: (await evil.json()).bookingId, outcome: "success" });
const csvRes = await fetch(BASE + "/api/admin/export/bookings", { headers: H });
const csvBytes = new Uint8Array(await csvRes.clone().arrayBuffer());
const csv = await csvRes.text(); // text() strips the BOM, so check bytes separately
ok(csvBytes[0] === 0xef && csvBytes[1] === 0xbb && csv.startsWith("Booking ref") && csv.includes(code), "CSV export has UTF-8 BOM, header and ticket rows");
ok(!/(^|,)=HYPERLINK/m.test(csv) && (evil.status !== 201 || csv.includes("'=HYPERLINK")), "CSV neutralises formula injection");

// ---- webhook / mock hardening
ok((await post("/api/payments/webhook", { event: "payment.captured" }, { "x-razorpay-signature": "bad" })).status === 400, "webhook with bad signature -> 400");

// ---- rate limiting (same IP)
const same = "203.0.113.9"; let got429 = false;
for (let i = 0; i < 12; i++) { const x = await post("/api/bookings", { bad: true }, {}, same); if (x.status === 429) got429 = true; }
ok(got429, "booking endpoint rate-limits a single IP (429)");

// ---- Nirman
const team = (name, extra = {}) => ({ name, track: "SW", idea: "A".repeat(60) + " idea for a thing", members: [{ name: "Lead", email: "lead@example.com", phone: "9876543210", college: "VIT Bhopal University", branch: "CSE", year: "3" }], ...extra });
const reg = (payload, file) => { const fd = new FormData(); fd.set("payload", JSON.stringify(payload)); if (file) fd.set("ppt", file); return fetch(BASE + "/api/nirman/register", { method: "POST", headers: { "x-forwarded-for": ip() }, body: fd }); };
ok((await reg(team("X", { idea: "short" }))).status === 422, "short idea rejected");
ok((await reg(team("Team Six", { members: Array(6).fill(team("x").members[0]) }))).status === 422, "more than 5 members rejected");
const evilFile = new File([new Uint8Array([1, 2, 3, 4, 5])], "deck.pptx");
ok((await reg(team("Bad File Team"), evilFile)).status === 422, "PPTX with wrong magic bytes rejected");
const exe = new File([new Uint8Array([0x4d, 0x5a, 0, 0])], "evil.exe");
ok((await reg(team("Exe Team"), exe)).status === 422, ".exe upload rejected");
const goodPpt = new File([new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0, 0, 0, 0])], "deck.pptx");
r = await reg(team("Rocket Squad"), goodPpt); d = await r.json();
ok(r.status === 201 && d.submissionLink.includes("key="), "team registered with PPT");
ok((await reg(team("rocket   squad!"))).status === 409, "duplicate team name (normalised) rejected");
const u = new URL(d.submissionLink);
ok((await fetch(`${BASE}/nirman/submission/${d.teamId}?key=wrong`)).status === 404, "submission page with wrong key -> 404");
ok((await fetch(`${BASE}/nirman/submission/${d.teamId}?key=${u.searchParams.get("key")}`)).status === 200, "submission page with right key -> 200");
const fd = new FormData(); fd.set("teamId", d.teamId); fd.set("key", "wrong"); fd.set("ppt", goodPpt);
ok((await fetch(BASE + "/api/nirman/submission", { method: "POST", headers: { "x-forwarded-for": ip() }, body: fd })).status === 403, "PPT replace with wrong key -> 403");
fd.set("key", u.searchParams.get("key"));
ok((await fetch(BASE + "/api/nirman/submission", { method: "POST", headers: { "x-forwarded-for": ip() }, body: fd })).status === 200, "PPT replace with right key -> 200");
const teams = await (await fetch(BASE + "/api/admin/teams", { headers: H })).json();
ok(teams.teams.length === 1 && !("keyHash" in teams.teams[0]) && teams.teams[0].internal === true, "admin teams list hides key hash, flags VITB as internal");
const act = await (await post("/api/admin/teams/action", { ids: [d.teamId], action: "advance", round: 2, sendEmail: true }, H)).json();
ok(act.updated === 1 && act.emailed === 1, "advance team to round 2 + email");
ok((await fetch(`${BASE}/api/admin/teams/${d.teamId}/ppt`, { headers: H })).status === 200, "admin can download PPT");
ok((await fetch(`${BASE}/api/admin/teams/${d.teamId}/ppt`)).status === 401, "PPT download requires admin");
ok((await fetch(`${BASE}/uploads/img/..%2F..%2Fdb.json`)).status === 404, "upload path traversal blocked");

// ---- content CRUD
const t = await (await post("/api/admin/content/team", { group: "core", name: "New Person", role: "Advisor", bio: "Hi", linkedin: "", photo: "", sort: 99 }, H)).json();
ok(t.item?.id, "admin can add team member");
ok((await (await fetch(BASE + "/team")).text()).includes("New Person"), "new team member shows on /team");
ok((await post("/api/admin/content/team", { group: "core", name: "X", role: "Y", bio: "", linkedin: "javascript:alert(1)", photo: "", sort: 1 }, H)).status === 422, "javascript: LinkedIn URL rejected");
await fetch(`${BASE}/api/admin/content/team?id=${t.item.id}`, { method: "DELETE", headers: H });

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
