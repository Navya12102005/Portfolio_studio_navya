import "server-only";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { site } from "@/config/site";
import type { Booking, ContentKind, DayId, GalleryItem, NirmanTeam, TeamMemberCard } from "../types";
import type { Availability, CheckInResult, ConfirmResult, CreateTeamResult, ReserveResult, Store } from "./types";

/**
 * PROTOTYPE STORE: one JSON file on local disk (data/db.json), safe for a single Node process.
 * It will NOT work on Vercel (read-only, per-instance filesystem). Use it for local dev and demos;
 * swap in a Postgres/Supabase implementation of `Store` for production (README, "Phase 2").
 */
interface DB {
  version: 1;
  bookings: Booking[];
  teams: NirmanTeam[];
  team: TeamMemberCard[];
  gallery: GalleryItem[];
}

const DATA_DIR = process.env.DATA_DIR ?? path.join(process.cwd(), "data");
const FILE = path.join(DATA_DIR, "db.json");
const DAYS: DayId[] = ["day1", "day2"];

const g = globalThis as unknown as { __dbLock?: Promise<unknown> };

function seed(): DB {
  return {
    version: 1,
    bookings: [],
    teams: [],
    team: site.teamSeed.map((t) => ({ ...t })),
    gallery: site.gallerySeed.map((x) => ({ ...x })),
  };
}

async function load(): Promise<DB> {
  try {
    return JSON.parse(await readFile(FILE, "utf8")) as DB;
  } catch (e: any) {
    if (e.code !== "ENOENT") throw e;
    return seed();
  }
}

async function save(db: DB) {
  await mkdir(DATA_DIR, { recursive: true });
  const tmp = `${FILE}.${randomBytes(4).toString("hex")}.tmp`;
  await writeFile(tmp, JSON.stringify(db, null, 2));
  await rename(tmp, FILE); // atomic replace: a crash never leaves a half-written file
}

/** Serialise every operation so read-modify-write cycles never interleave. */
function locked<T>(fn: () => Promise<T>): Promise<T> {
  const run = (g.__dbLock ?? Promise.resolve()).then(fn, fn);
  g.__dbLock = run.catch(() => undefined);
  return run;
}

const active = (b: Booking, now: Date) => b.status === "paid" || (b.status === "pending" && new Date(b.expiresAt) > now);

function taken(db: DB, day: DayId, now: Date, excludeId?: string) {
  return db.bookings.reduce((n, b) => (b.id !== excludeId && active(b, now) && b.days.includes(day) ? n + b.quantity : n), 0);
}

function availabilityOf(db: DB, now: Date): Availability {
  const out = {} as Availability;
  for (const d of DAYS) {
    const capacity = site.tickets.capacityPerDay[d];
    const t = taken(db, d, now);
    out[d] = { capacity, taken: t, remaining: Math.max(0, capacity - t) };
  }
  return out;
}

export const fileStore: Store = {
  availability: (now = new Date()) => locked(async () => availabilityOf(await load(), now)),

  reserveBooking: (b, now = new Date()) =>
    locked(async (): Promise<ReserveResult> => {
      const db = await load();
      const dup = db.bookings.find((x) => x.idemKey === b.idemKey);
      if (dup) return { kind: "existing", booking: dup };
      const short = b.days.filter((d) => taken(db, d, now) + b.quantity > site.tickets.capacityPerDay[d]);
      if (short.length) return { kind: "soldout", days: short, availability: availabilityOf(db, now) };
      db.bookings.push(b);
      await save(db);
      return { kind: "created", booking: b };
    }),

  getBooking: (id) => locked(async () => (await load()).bookings.find((b) => b.id === id) ?? null),
  listBookings: () => locked(async () => (await load()).bookings),

  updateBooking: (id, fn) =>
    locked(async () => {
      const db = await load();
      const b = db.bookings.find((x) => x.id === id);
      if (!b) return null;
      fn(b);
      await save(db);
      return b;
    }),

  confirmPayment: ({ orderId, paymentId, amountPaise }, now = new Date()) =>
    locked(async (): Promise<ConfirmResult> => {
      const db = await load();
      const b = db.bookings.find((x) => x.payment.orderId === orderId);
      if (!b) return { kind: "not_found" };
      if (b.status === "paid") return { kind: "paid", booking: b, firstTime: false };
      if (amountPaise != null && amountPaise !== b.amountPaise) {
        b.payment.note = `Amount mismatch: gateway reported ${amountPaise}, expected ${b.amountPaise}`;
        await save(db);
        return { kind: "amount_mismatch", booking: b };
      }
      // Money has arrived. If the hold had lapsed, honour it only if the seats are still free.
      const holdLapsed = new Date(b.expiresAt) <= now;
      if (holdLapsed || b.status !== "pending") {
        const short = b.days.some((d) => taken(db, d, now, b.id) + b.quantity > site.tickets.capacityPerDay[d]);
        if (short) {
          b.status = "needs_refund";
          b.payment.paymentId = paymentId;
          b.payment.note = "Paid after the seat hold expired and the seats were gone. Refund this payment.";
          await save(db);
          return { kind: "needs_refund", booking: b };
        }
      }
      b.status = "paid";
      b.paidAt = now.toISOString();
      b.payment.paymentId = paymentId;
      await save(db);
      return { kind: "paid", booking: b, firstTime: true };
    }),

  failPayment: (orderId, reason) =>
    locked(async () => {
      const db = await load();
      const b = db.bookings.find((x) => x.payment.orderId === orderId);
      if (!b || b.status === "paid") return b ?? null;
      b.status = "failed"; // releases the held seats
      b.payment.note = reason;
      await save(db);
      return b;
    }),

  checkIn: (code, day, now = new Date()) =>
    locked(async (): Promise<CheckInResult> => {
      const db = await load();
      for (const b of db.bookings) {
        const i = b.tickets.findIndex((t) => t.code === code);
        if (i < 0) continue;
        if (b.status !== "paid") return { kind: "unpaid", booking: b };
        if (!b.days.includes(day)) return { kind: "wrong_day", booking: b, ticketIndex: i };
        const prev = b.tickets[i].checkedIn[day];
        if (prev) return { kind: "already", booking: b, ticketIndex: i, at: prev };
        b.tickets[i].checkedIn[day] = now.toISOString();
        await save(db);
        return { kind: "ok", booking: b, ticketIndex: i };
      }
      return { kind: "not_found" };
    }),

  createTeam: (t, maxTeams) =>
    locked(async (): Promise<CreateTeamResult> => {
      const db = await load();
      if (db.teams.length >= maxTeams) return { kind: "full" };
      if (db.teams.some((x) => x.nameKey === t.nameKey)) return { kind: "duplicate" };
      db.teams.push(t);
      await save(db);
      return { kind: "created", team: t };
    }),
  getTeam: (id) => locked(async () => (await load()).teams.find((t) => t.id === id) ?? null),
  listTeams: () => locked(async () => (await load()).teams),
  updateTeam: (id, fn) =>
    locked(async () => {
      const db = await load();
      const t = db.teams.find((x) => x.id === id);
      if (!t) return null;
      fn(t);
      await save(db);
      return t;
    }),

  listContent: ((kind: ContentKind) =>
    locked(async () => {
      const db = await load();
      return kind === "team" ? [...db.team].sort((a, b) => a.sort - b.sort) : [...db.gallery].sort((a, b) => b.date.localeCompare(a.date));
    })) as Store["listContent"],

  upsertContent: (kind, item) =>
    locked(async () => {
      const db = await load();
      const list = (kind === "team" ? db.team : db.gallery) as { id: string }[];
      const i = list.findIndex((x) => x.id === item.id);
      if (i >= 0) list[i] = item as any;
      else list.push(item as any);
      await save(db);
    }),

  deleteContent: (kind, id) =>
    locked(async () => {
      const db = await load();
      const before = (kind === "team" ? db.team : db.gallery).length;
      if (kind === "team") db.team = db.team.filter((x) => x.id !== id);
      else db.gallery = db.gallery.filter((x) => x.id !== id);
      const after = (kind === "team" ? db.team : db.gallery).length;
      if (after === before) return false;
      await save(db);
      return true;
    }),
};
