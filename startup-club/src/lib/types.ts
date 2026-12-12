export type DayId = "day1" | "day2";
export type ScopeId = "day1" | "day2" | "full";
export type AudienceId = "vit" | "external";

export interface Attendee {
  name: string;
  email: string;
  phone?: string;
  college: string;
  branchYear: string;
}

export interface Ticket {
  code: string;
  attendee: Attendee;
  /** ISO timestamp per day the ticket was scanned at the gate. */
  checkedIn: Partial<Record<DayId, string>>;
}

export type BookingStatus = "pending" | "paid" | "failed" | "expired" | "needs_refund";

export interface Booking {
  id: string; // unguessable; used in confirmation URL
  ref: string; // short human reference e.g. BK-7K2M9Q
  idemKey: string;
  status: BookingStatus;
  createdAt: string;
  expiresAt: string;
  paidAt?: string;
  audience: AudienceId;
  scope: ScopeId;
  days: DayId[];
  quantity: number;
  amountPaise: number;
  currency: "INR";
  buyer: Attendee & { phone: string };
  tickets: Ticket[];
  payment: { provider: string; orderId: string; paymentId?: string; note?: string };
  emailedAt?: string;
}

export type Track = "HW" | "SW";
export interface TeamMember {
  name: string;
  email?: string;
  phone?: string;
  college: string;
  branch: string;
  year: string;
}
export interface NirmanTeam {
  id: string;
  ref: string;
  name: string;
  nameKey: string;
  track: Track;
  members: TeamMember[];
  idea: string;
  internal: boolean; // leader is from VIT Bhopal
  ppt?: { file: string; originalName: string; size: number; uploadedAt: string };
  keyHash: string; // sha256 of the private submission key
  createdAt: string;
  round: 1 | 2 | 3 | 4;
  status: "active" | "eliminated";
  log: { at: string; round: number; kind: string; subject: string }[];
}

export interface TeamMemberCard {
  id: string;
  group: string;
  name: string;
  role: string;
  bio: string;
  linkedin: string;
  photo: string;
  sort: number;
}
export interface GalleryItem {
  id: string;
  event: string;
  title: string;
  caption: string;
  date: string;
  src: string;
  tone: number;
}
export type ContentKind = "team" | "gallery";
