import type { Booking, ContentKind, DayId, GalleryItem, NirmanTeam, TeamMemberCard } from "../types";

export type Availability = Record<DayId, { capacity: number; taken: number; remaining: number }>;

export type ReserveResult =
  | { kind: "created"; booking: Booking }
  | { kind: "existing"; booking: Booking }
  | { kind: "soldout"; days: DayId[]; availability: Availability };

export type ConfirmResult =
  | { kind: "paid"; booking: Booking; firstTime: boolean }
  | { kind: "needs_refund"; booking: Booking }
  | { kind: "amount_mismatch"; booking: Booking }
  | { kind: "not_found" };

export type CheckInResult =
  | { kind: "ok"; booking: Booking; ticketIndex: number }
  | { kind: "already"; booking: Booking; ticketIndex: number; at: string }
  | { kind: "wrong_day"; booking: Booking; ticketIndex: number }
  | { kind: "unpaid"; booking: Booking }
  | { kind: "not_found" };

export type CreateTeamResult = { kind: "created"; team: NirmanTeam } | { kind: "full" } | { kind: "duplicate" };

/**
 * Everything the app needs from persistence. Each method that changes state must be atomic:
 * the file store serialises them with a lock; a Postgres store should use a transaction
 * (see db/schema.sql and README, "Phase 2").
 */
export interface Store {
  availability(now?: Date): Promise<Availability>;
  reserveBooking(b: Booking, now?: Date): Promise<ReserveResult>;
  getBooking(id: string): Promise<Booking | null>;
  listBookings(): Promise<Booking[]>;
  updateBooking(id: string, fn: (b: Booking) => void): Promise<Booking | null>;
  /** Idempotent. Called from the webhook and from the browser's verify call. */
  confirmPayment(p: { orderId: string; paymentId: string; amountPaise?: number }, now?: Date): Promise<ConfirmResult>;
  failPayment(orderId: string, reason: string): Promise<Booking | null>;
  checkIn(code: string, day: DayId, now?: Date): Promise<CheckInResult>;

  createTeam(t: NirmanTeam, maxTeams: number): Promise<CreateTeamResult>;
  getTeam(id: string): Promise<NirmanTeam | null>;
  listTeams(): Promise<NirmanTeam[]>;
  updateTeam(id: string, fn: (t: NirmanTeam) => void): Promise<NirmanTeam | null>;

  listContent(kind: "team"): Promise<TeamMemberCard[]>;
  listContent(kind: "gallery"): Promise<GalleryItem[]>;
  upsertContent(kind: ContentKind, item: TeamMemberCard | GalleryItem): Promise<void>;
  deleteContent(kind: ContentKind, id: string): Promise<boolean>;
}
