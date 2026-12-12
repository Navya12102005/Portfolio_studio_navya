import { site } from "@/config/site";
import type { AudienceId, DayId, ScopeId } from "./types";

export function scopeDays(scope: ScopeId): DayId[] {
  const s = site.tickets.scopes.find((x) => x.id === scope);
  return (s?.days ?? []) as DayId[];
}

export function unitPricePaise(audience: AudienceId, scope: ScopeId): number {
  const rupees = site.tickets.prices[audience]?.[scope];
  if (typeof rupees !== "number") throw new Error("Unknown ticket type");
  return Math.round(rupees * 100);
}

/** The server always recomputes the total; the client's number is never trusted. */
export function totalPaise(audience: AudienceId, scope: ScopeId, quantity: number): number {
  return unitPricePaise(audience, scope) * quantity;
}

export const inr = (paise: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(paise / 100);
