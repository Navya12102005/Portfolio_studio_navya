# VIT Bhopal Startup Club site

Next.js 16 (App Router, TypeScript). Two events, one corridor:

* **S²-27 StartUp Synergy 2.0** (21–22 Jan 2027): event page, ticket booking, QR tickets, admin check-in.
* **Nirman 2.0**: four-round stepper, team registration with PPT upload, admin round notifications.
* **A 3D corridor home page** (desktop) / swipeable cards (mobile) with a detail view per panel at `/events/<slug>`.
* Initiative, gallery (filter + lightbox), team panel, contact + FAQ.

> **Status: working prototype.** Everything runs locally with mock data, a **mock payment gateway** and a **JSON-file database**.
> Razorpay and Postgres are the "Phase 2" layers; see [Phase 2](#phase-2-wire-payments-and-the-database) for exactly what is and is not done.

## Run it

```bash
cd startup-club
npm install
cp .env.example .env.local     # set ADMIN_EMAIL, ADMIN_PASSWORD, SESSION_SECRET, TICKET_SECRET
npm run dev                    # http://localhost:3000
```

Nirman registration only opens 15 Dec 2026, so to test it earlier add `NIRMAN_IGNORE_WINDOW=1` to `.env.local` (ignored in production).
Emails are written to `data/outbox/` (open the `.html` files). Admin lives at `/admin`.

## Where to edit things

| I want to change… | Edit |
|---|---|
| Motto, initiative text, event copy, timelines, ticket prices and capacity, Nirman rounds and dates, FAQ, contact details, logos | `src/config/site.ts` (one file) |
| Corridor panels: titles, descriptions, dates, venues, **images**, buttons, order | `src/config/corridor.ts` |
| Team members and gallery photos | **`/admin`** → Team panel / Gallery (stored in the database; seeded from `site.ts` the first time) |
| Palette and fonts | CSS variables at the top of `src/app/globals.css` and `src/app/corridor.css` |

`site.draft = true` shows a "placeholder content" strip on every page. Set it to `false` at launch.
Everything marked `TODO(open item)` in the config is waiting on the club.

### Add a corridor panel

1. Open `src/config/corridor.ts` and copy any entry in `panels`.
2. Give it a unique `slug` (its URL becomes `/events/<slug>`), a `title`, `label`, `description`, `facts`, and a `cta` button.
3. Put the image in `public/corridor/` and set `image: "/corridor/yourfile.jpg"` (or leave `""` for a generated placeholder; `tone` 1–12 picks its colour).
4. Choose `size` (`"lg"` or `"sm"`) and `body` (`"text"` for a plain panel; `"sessions"`, `"rounds"`, `"gallery"`, `"team"`, `"contact"` for the richer ones).
5. Its position in the array is its position along the corridor. Save: it appears in the corridor, the mobile list, the detail view and the sitemap URL list (add it to `src/app/sitemap.ts` too).

For session panels inside Synergy: edit the sessions in `site.ts` (`s2.days[].sessions`) and their images in `sessionImages` at the top of `corridor.ts`.

### Corridor controls

Scroll, drag, `←` `→` (or `↑` `↓`), `Home`/`End`. `Tab` focuses panels and moves the camera to them; `Enter` opens; `Esc` closes; browser Back closes.
Mobile, touch devices and `prefers-reduced-motion` get a swipeable card list and a fade instead of forward motion. The "list" button in the top bar forces that view; the sun/moon button switches theme (default in `corridor.defaultTheme`).

## Ticket flow

`/startup-synergy/book` → audience (VIT student / external) × pass (Day 1 / Day 2 / Full) × quantity → attendee details → summary → payment → `/booking/<id>` with QR codes and a ticket email.

* **Pricing is always recomputed on the server.** The browser's total is ignored.
* **Double booking:** capacity is counted per *day* (rooms are the limit; a Full pass uses a seat on both days). Seats are reserved atomically before payment and held for `holdMinutes` (15). A failed or abandoned payment frees them. A 12-way parallel test for 2 free seats yields exactly 2 bookings.
* **QR payload** is `SS27-XXXXXXXX.<signature>` (HMAC with `TICKET_SECRET`), so codes cannot be guessed or forged. Admins can also type the plain code.
* **Late payments:** if money arrives after the hold lapsed and the seats are gone, the booking is flagged `needs_refund` instead of overselling.

## Admin (`/admin`)

Login → **Bookings** (stats, search, filter, CSV export) · **Check-in** (camera QR scan where the browser supports `BarcodeDetector`, or type the code; pick the day; duplicate scans are flagged) · **Nirman teams** (PPT download, advance / eliminate / message with email, CSV) · **Team panel** and **Gallery** editors with image upload.
Login is rate-limited, the session cookie is `HttpOnly` + `SameSite=Strict`, and state-changing admin calls check the request origin. Students never need accounts.

## Environment variables

See `.env.example`. Generate secrets with `openssl rand -hex 32`. For production set `ADMIN_PASSWORD_HASH` (create it with `node scripts/hash-password.mjs "…"`); plain `ADMIN_PASSWORD` is refused in production.

## Testing

```bash
DATA_DIR=/tmp/sc CAP_DAY1=5 CAP_DAY2=5 NIRMAN_IGNORE_WINDOW=1 ADMIN_EMAIL=admin@test.dev ADMIN_PASSWORD=test-pass-123 \
  SESSION_SECRET=x TICKET_SECRET=y npm run dev -- -p 3100
DATA_DIR=/tmp/sc BASE=http://localhost:3100 npm run smoke     # 68 end-to-end checks
```
Covers validation, server-side pricing, idempotency, the oversell race, failed-payment release, ticket email, admin auth, check-in rules, CSV injection, uploads (magic bytes, traversal), rate limiting and the Nirman flow.

## Phase 2: wire payments and the database

**Done and tested here:** the payment interface, mock gateway, and the Razorpay **webhook signature check + idempotent settlement** (verified with a signed test event: bad signature → 400, wrong amount → not paid, valid → paid once, replay harmless).
**Written but NOT exercised (needs your keys):** the Razorpay order-creation call and the browser Checkout (`src/lib/payments/razorpay.ts`, `PayClient.tsx`); the Resend email sender (`src/lib/email.ts`).
**Not built:** the Postgres `Store`. The prototype's `file` store is single-process and local-disk only, so **it will not work on Vercel**. `db/schema.sql` has the tables and the exact transaction recipe; implement `Store` from `src/lib/store/types.ts` against it (Supabase/Neon) and set `DB_PROVIDER`. PPT and image uploads also write to local disk (`src/lib/uploads.ts`); move them to Supabase Storage or Vercel Blob at the same time.
The in-memory rate limiter is per-instance; on Vercel swap `hit()` in `src/lib/ratelimit.ts` for Upstash Redis / Vercel KV.

Razorpay checklist: create TEST keys → set `PAYMENT_PROVIDER=razorpay`, `RAZORPAY_KEY_ID/SECRET` → add a webhook at `https://<site>/api/payments/webhook` for `payment.captured`, `order.paid`, `payment.failed` with a secret → `RAZORPAY_WEBHOOK_SECRET` → run a test payment end to end before going live. Card data never touches this server.

## Deploy (Vercel)

1. Import the repo and set **Root Directory = `startup-club`**.
2. Add the environment variables. `NEXT_PUBLIC_SITE_URL` must be the real URL (sitemap, Open Graph).
3. Complete Phase 2 first: with `DB_PROVIDER=file` the site renders but bookings will not persist on serverless.
4. Netlify works the same way with the Next.js runtime.

## Known gaps

* The club logo upload (`logo.png`) was not available, so `public/brand/*.svg` are placeholder wordmarks; set real paths in `site.brand`.
* Motto, prices, capacity, team, gallery photos and panel images are placeholders. FAQ answers for refunds and certificates are drafts, to be confirmed.
* The Synergy description is drafted from your brief; swap in the proposal's wording in `site.ts` (`s2.blurb`).
* Nirman registration is free and has no payment step (`registrationFee: 0`). A fee would reuse the ticket payment layer.
* Nirman round dates assume Dec 2026 – Jul 2027.
