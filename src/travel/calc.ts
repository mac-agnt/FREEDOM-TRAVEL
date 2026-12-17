/* Pricing, margin and validation, all derived from an itinerary's line items. */
import type { Booking, Component, Itinerary, Kind, Payment, Traveller } from "./types";
import { addDays, daysBetween, fmtDate, sum } from "./util";

export const KIND_LABEL: Record<Kind, string> = {
  flight: "Flights",
  hotel: "Accommodation",
  rail: "Rail",
  transfer: "Transfers",
  cruise: "Cruise",
  car: "Car hire",
  excursion: "Excursions",
  insurance: "Insurance",
  custom: "Other",
};

export const nightsOf = (c: Component) => (c.end ? Math.max(0, daysBetween(c.start, c.end)) : 0);

export function sortComponents(cs: Component[]): Component[] {
  const rank = (c: Component) => c.start + " " + (c.time || (c.kind === "hotel" ? "15:00" : c.kind === "excursion" ? "09:00" : "12:00"));
  return [...cs].sort((a, b) => (rank(a) < rank(b) ? -1 : rank(a) > rank(b) ? 1 : 0));
}

export type Totals = {
  cost: number;
  sell: number;
  profit: number;
  margin: number;
  perPerson: number;
  nights: number;
  days: number;
  budgetLeft: number;
  byKind: { kind: Kind; label: string; cost: number }[];
  deposit: number;
  balance: number;
};

export function totals(it: Itinerary): Totals {
  const cost = sum(it.components.map((c) => c.cost));
  const sell = it.pricing.mode === "fixed" ? it.pricing.sell : Math.round(cost / (1 - it.pricing.marginPct / 100));
  const profit = sell - cost;
  const order: Kind[] = ["flight", "hotel", "rail", "transfer", "cruise", "car", "excursion", "insurance", "custom"];
  const byKind = order
    .map((k) => ({ kind: k, label: KIND_LABEL[k], cost: sum(it.components.filter((c) => c.kind === k).map((c) => c.cost)) }))
    .filter((x) => x.cost > 0);
  const deposit = Math.min(sell, Math.max(250 * it.pax, Math.round((sell * 0.2) / 50) * 50));
  return {
    cost,
    sell,
    profit,
    margin: sell ? (profit / sell) * 100 : 0,
    perPerson: it.pax ? sell / it.pax : sell,
    nights: daysBetween(it.start, it.end),
    days: daysBetween(it.start, it.end) + 1,
    budgetLeft: it.budget - sell,
    byKind,
    deposit,
    balance: sell - deposit,
  };
}

export type Issue = { id: string; level: "bad" | "warn" | "info"; title: string; detail: string; componentId?: string; fix?: "transfer" | "hotel" | "pax" | "confirm" | "price" };

/* What a consultant would check before a quote goes out. */
export function validate(it: Itinerary, traveller?: Traveller): Issue[] {
  const out: Issue[] = [];
  const cs = sortComponents(it.components);
  const stays = cs.filter((c) => (c.kind === "hotel" || c.kind === "cruise") && c.end);

  // Every night from departure to return needs a bed.
  const missing: string[] = [];
  for (let d = it.start; d < it.end; d = addDays(d, 1)) {
    const covered = stays.some((s) => s.start <= d && d < (s.end as string));
    const overnightFlight = cs.some((c) => c.kind === "flight" && c.start === d && c.arrive && c.time && c.arrive < c.time);
    if (!covered && !overnightFlight) missing.push(d);
  }
  if (missing.length)
    out.push({ id: "nights", level: "bad", title: `${missing.length} night${missing.length > 1 ? "s" : ""} without accommodation`, detail: `No bed on ${missing.slice(0, 3).map((d) => fmtDate(d, false)).join(", ")}${missing.length > 3 ? " and more" : ""}.`, fix: "hotel" });

  // Stays that overlap.
  for (let i = 0; i < stays.length; i++)
    for (let j = i + 1; j < stays.length; j++) {
      const a = stays[i], b = stays[j];
      if (a.start < (b.end as string) && b.start < (a.end as string))
        out.push({ id: "overlap-" + a.id + b.id, level: "bad", title: "Overlapping reservations", detail: `${short(a)} and ${short(b)} both cover ${fmtDate(b.start > a.start ? b.start : a.start, false)}.`, componentId: b.id });
    }

  // Connections: arriving by air and leaving by rail or road the same day needs time.
  const timed = cs.filter((c) => c.time);
  for (let i = 0; i < timed.length - 1; i++) {
    const a = timed[i], b = timed[i + 1];
    if (a.start !== b.start || !a.arrive || !b.time) continue;
    const gap = mins(b.time) - mins(a.arrive);
    const need = a.kind === "flight" ? 45 : 20;
    if (gap < need)
      out.push({ id: "conn-" + b.id, level: "bad", title: "Connection too tight", detail: `${short(b)} leaves ${gap < 0 ? "before" : gap + " minutes after"} ${short(a)} arrives. Allow at least ${need} minutes.`, componentId: b.id });
  }

  // Where you arrive should be where you leave from.
  let here = it.airport;
  cs.forEach((c) => {
    if ((c.kind === "flight" || c.kind === "rail" || c.kind === "cruise") && c.from && c.to) {
      if (here && c.from !== here && !c.from.startsWith(here) && !(c.kind === "flight" && c.from === it.airport && here === it.airport))
        out.push({ id: "mismatch-" + c.id, level: "bad", title: c.kind === "cruise" ? "Port mismatch" : c.kind === "flight" ? "Airport mismatch" : "Station mismatch", detail: `${short(c)} leaves from ${c.from}, but the itinerary is in ${here} by then.`, componentId: c.id });
      here = c.to;
    } else if (c.kind === "hotel" && c.city) {
      if (here && c.city !== here && here !== it.airport)
        out.push({ id: "mismatch-" + c.id, level: "bad", title: "Hotel in the wrong city", detail: `${short(c)} is in ${c.city}, but the travellers are in ${here}.`, componentId: c.id });
      here = c.city;
    }
  });

  // Arrivals into a city with a hotel need a transfer that day.
  cs.forEach((c) => {
    if (!["flight", "rail", "cruise"].includes(c.kind) || !c.to || c.to === it.airport) return;
    const day = c.kind === "cruise" ? (c.end as string) : c.start;
    const hasTransfer = cs.some((t) => (t.kind === "transfer" || t.kind === "car") && t.start === day && (t.city === c.to || (t.from || "").includes(c.to as string) || (t.to || "").includes(c.to as string)));
    if (!hasTransfer) out.push({ id: "transfer-" + c.id, level: "warn", title: "Missing transfer", detail: `Nothing gets them from ${c.kind === "cruise" ? "the port" : c.kind === "rail" ? "the station" : "the airport"} in ${c.to} on ${fmtDate(day, false)}.`, componentId: c.id, fix: "transfer" });
  });

  // Passenger counts.
  cs.filter((c) => c.pax !== it.pax).forEach((c) =>
    out.push({ id: "pax-" + c.id, level: "bad", title: "Passenger count differs", detail: `${short(c)} is priced for ${c.pax}, the trip is for ${it.pax}.`, componentId: c.id, fix: "pax" }),
  );

  // Budget.
  const t = totals(it);
  if (t.sell > it.budget) out.push({ id: "budget", level: "warn", title: "Over budget", detail: `Selling price is €${(t.sell - it.budget).toLocaleString("en-IE")} over the €${it.budget.toLocaleString("en-IE")} budget.`, fix: "price" });
  if (t.margin < 12) out.push({ id: "margin", level: "warn", title: "Margin below 12%", detail: `Gross margin is ${t.margin.toFixed(1)}%. The agency target is 15%.`, fix: "price" });

  // Passports: Schengen wants three months after the return date.
  (traveller?.passport || []).forEach((p) => {
    if (p.expires < addDays(it.end, 92))
      out.push({ id: "passport-" + p.name, level: "warn", title: "Passport reminder", detail: `${p.name}'s passport expires ${fmtDate(p.expires)}, less than 3 months after the return. Schengen rules need 3 months.` });
  });

  // Unconfirmed supplier components.
  const open = cs.filter((c) => c.status !== "confirmed");
  if (open.length) out.push({ id: "unconfirmed", level: "info", title: `${open.length} component${open.length > 1 ? "s" : ""} not yet confirmed`, detail: `${open.filter((c) => c.status === "held").length} on hold, ${open.filter((c) => c.status !== "held").length} at quote stage. Confirm with suppliers when the deposit is paid.`, fix: "confirm" });

  return out;
}

const mins = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const short = (c: Component) => c.title.split(",")[0];

/* ── money position of a booking ──────────────────────────────────────── */
export function position(b: Booking, pays: Payment[]) {
  const mine = pays.filter((p) => p.bookingId === b.id);
  const received = sum(mine.filter((p) => (p.kind === "deposit" || p.kind === "balance") && p.paid).map((p) => p.amount));
  const refunds = sum(mine.filter((p) => p.kind === "refund" && p.paid).map((p) => p.amount));
  const supplierPaid = sum(mine.filter((p) => p.kind === "supplier" && p.paid).map((p) => p.amount));
  const supplierDue = sum(mine.filter((p) => p.kind === "supplier" && !p.paid).map((p) => p.amount));
  const commission = sum(mine.filter((p) => p.kind === "commission").map((p) => p.amount));
  return {
    received: received - refunds,
    outstanding: Math.max(0, b.sell - received + refunds),
    supplierPaid,
    supplierDue,
    profit: b.sell - b.cost,
    commission,
    margin: b.sell ? ((b.sell - b.cost) / b.sell) * 100 : 0,
  };
}
