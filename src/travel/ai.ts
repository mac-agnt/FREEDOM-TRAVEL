/* Deterministic AI simulations for Helios, computed from the shared travel
   state. Each answer names real (demo) records and carries actions that go
   to them. Nothing is sent, booked or charged. */
import { A, get, go } from "./store";
import { position, totals } from "./calc";
import { PROPERTIES, staffName } from "./catalog";
import { addDays, eur, fmtDate, todayISO } from "./util";
import type { AudienceFilter, Traveller } from "./types";

type Act = [string, number, () => void];
export type Answer = { tool: string; effect: "read" | "write"; text: string; cols?: string[]; rows?: string[][]; actions?: Act[] };

const has = (s: string, ...words: RegExp[]) => words.some((w) => w.test(s));

export function travelAnswer(q: string): Answer | null {
  const s = q.toLowerCase();
  if (has(s, /build .*(michael|murphy|elaine)/, /13-night/, /italian holiday/, /italy .*cruise/)) return designer();
  if (has(s, /cheaper/, /equivalent hotel/, /same cancellation/, /without changing the cancellation/)) return supplierIntel();
  if (has(s, /check everything/, /departing in the next/, /document/, /voucher/)) return auditor();
  if (has(s, /albania/, /who would be interested/, /previous customers would/)) return customerIntel();
  if (has(s, /channel/, /gross profit/, /which marketing/, /attribution/)) return analyst();
  if (has(s, /follow.?up/, /unanswered/, /returned travellers/, /payment deadline/, /balances? due/)) return followUps();
  return null;
}

/* TRAVEL DESIGNER */
function designer(): Answer {
  return {
    tool: "atlas.itinerary_build",
    effect: "write",
    text: "Built it in the Holiday Builder: 13 nights for Michael and Elaine, Dublin to Rome on 4 June, the Frecciarossa to Naples, MSC Seaview from Naples to Barcelona, home on 17 June. Supplier cost is €6,000, selling at €7,200 for a 16.7% margin, €300 under their budget. Elaine's passport needs a look and the coeliac note is on every hotel and the cruise.",
    cols: ["Part of the trip", "Nights", "Cost"],
    rows: [
      ["Rome, Hotel Artemide", "3", "€690"],
      ["Naples, Grand Hotel Lungomare", "2", "€420"],
      ["MSC Seaview, Naples to Barcelona", "5", "€2,650"],
      ["Barcelona, Hotel Catalonia Ramblas", "3", "€780"],
      ["Flights, rail, transfers, excursions", "", "€1,460"],
    ],
    actions: [
      ["Open the Holiday Builder", 1, () => { A.atlasBuild("it-murphy"); go("Builder", { itineraryId: "it-murphy" }); }],
      ["Open the Murphy enquiry", 0, () => go("Enquiries", { enquiryId: "enq-murphy" })],
    ],
  };
}

/* SUPPLIER INTELLIGENCE */
function supplierIntel(): Answer {
  const s = get();
  const it = s.itineraries.find((i) => i.id === s.activeItinerary) || s.itineraries[0];
  const rows: string[][] = [];
  let best: { compId: string; offer: { supplier: string; net: number }; save: number; name: string } | null = null;
  it.components.filter((c) => c.kind === "hotel" && c.propertyId).forEach((c) => {
    const p = PROPERTIES.find((x) => x.id === c.propertyId);
    if (!p) return;
    const same = p.offers.filter((o) => o.equivalent && o.cancel === c.cancel && o.room === c.room && o.net < c.cost).sort((a, b) => a.net - b.net)[0];
    if (same) {
      rows.push([p.name, `${c.supplier} ${eur(c.cost)}`, `${same.supplier} ${eur(same.net)}`, eur(c.cost - same.net)]);
      if (!best || c.cost - same.net > best.save) best = { compId: c.id, offer: same, save: c.cost - same.net, name: p.name };
    } else rows.push([p.name, `${c.supplier} ${eur(c.cost)}`, "Already lowest", "€0"]);
  });
  const t = totals(it);
  const b = best as { compId: string; offer: { supplier: string; net: number }; save: number; name: string } | null;
  const newMargin = b ? ((t.profit + b.save) / t.sell) * 100 : t.margin;
  return {
    tool: "atlas.rate_compare",
    effect: "read",
    text: b
      ? `${b.name} is cheaper at ${b.offer.supplier} for the same room, board and cancellation terms. Switching saves ${eur(b.save)} on cost and lifts the margin from ${t.margin.toFixed(1)}% to ${newMargin.toFixed(1)}% without changing the customer price. Non-refundable rates were left out on purpose.`
      : "Every hotel in this itinerary is already at the lowest equivalent rate across the four bedbanks. The only cheaper options are non-refundable, which would change the cancellation policy.",
    cols: ["Hotel", "Now", "Cheapest equivalent", "Saving"],
    rows,
    actions: b
      ? [
          ["Switch and update the margin", 1, () => { A.replaceComp(it.id, b.compId, { supplier: b.offer.supplier, cost: b.offer.net }); go("Builder", { itineraryId: it.id }); }],
          ["Compare in Supplier Search", 0, () => go("Suppliers", { tab: "hotels" })],
        ]
      : [["Open Supplier Search", 1, () => go("Suppliers", { tab: "hotels" })]],
  };
}

/* DOCUMENT AUDITOR */
function auditor(): Answer {
  const s = get();
  const today = todayISO();
  const soon = s.bookings.filter((b) => b.depart >= today && b.depart <= addDays(today, 7));
  const docs = s.docs.filter((d) => soon.some((b) => b.id === d.bookingId));
  const issues = docs.filter((d) => d.fields.some((f) => f.booking !== f.doc));
  const rows = soon.slice(0, 8).map((b) => {
    const bad = s.docs.filter((d) => d.bookingId === b.id && d.fields.some((f) => f.booking !== f.doc));
    return [`${b.ref} ${b.paxNames[0]}`, fmtDate(b.depart, false), bad.length ? `${bad[0].kind}: ${bad[0].fields.find((f) => f.booking !== f.doc)?.label.toLowerCase()} differs` : "All match"];
  });
  const first = issues[0];
  const fb = first ? s.bookings.find((b) => b.id === first.bookingId) : undefined;
  return {
    tool: "verity.document_audit",
    effect: "read",
    text: issues.length
      ? `${soon.length} bookings depart in the next seven days and I checked ${docs.length} documents against them. ${issues.length === 1 ? "One needs" : issues.length + " need"} review before release: the ${fb?.paxNames[0].split(" ")[1]} ${first?.kind.toLowerCase()} sends the transfer to Wyndham Garden Washington North, not the Wyndham Garden in Hyattsville they are booked into. Their travel pack is held.`
      : `${soon.length} bookings depart in the next seven days. All ${docs.length} documents match their bookings and every pack can be released.`,
    cols: ["Booking", "Departs", "Check"],
    rows,
    actions: first
      ? [
          ["Review the discrepancy", 1, () => go("Documents", { docId: first.id })],
          ["Open the departure", 0, () => go("Departures", { bookingId: first.bookingId })],
        ]
      : [["Open Departures", 1, () => go("Departures")]],
  };
}

/* CUSTOMER INTELLIGENCE */
export function albaniaFits(ts: Traveller[]) {
  return ts
    .map((t) => {
      const why: string[] = [];
      let score = 0;
      if (t.months.includes(9)) { score += 2; why.push("travels in September"); }
      if (t.interests.includes("Beaches") || t.hotelStyle.toLowerCase().includes("beach")) { score += 2; why.push("likes beach holidays"); }
      if (t.interests.includes("Small hotels") || t.hotelStyle.toLowerCase().includes("boutique")) { score += 1; why.push("prefers small hotels"); }
      const med = t.trips.find((x) => ["Portugal", "Croatia", "Italy", "Greece"].includes(x.country) && x.rating === 5);
      if (med) { score += 1; why.push(`rated ${med.dest} 5 of 5`); }
      return { t, score, why };
    })
    .filter((x) => x.score >= 4 && x.t.consent.email && x.t.brand === "freedom")
    .sort((a, b) => b.score - a.score);
}

function customerIntel(): Answer {
  const s = get();
  const fits = albaniaFits(s.travellers);
  const excluded = albaniaFits(s.travellers.map((t) => ({ ...t, consent: { ...t.consent, email: true } }))).length - fits.length;
  return {
    tool: "compass.customer_match",
    effect: "read",
    text: `${fits.length} previous customers fit an Albanian Riviera holiday this September: they travel in September, like beachfront or small hotels and rated a similar Mediterranean trip highly. Sarah Brennan is the strongest fit. ${excluded > 0 ? `${excluded} more would fit but have not given email consent, so they are left out.` : "Everyone listed has given email consent."}`,
    cols: ["Customer", "Why", "Usual spend"],
    rows: fits.slice(0, 6).map((f) => [f.t.name, f.why.slice(0, 2).join(", "), `€${f.t.budget[0].toLocaleString("en-IE")}`]),
    actions: [
      ["Create the audience", 1, () => {
        const filter: AudienceFilter = { dest: "Albanian Riviera", month: 9, consent: true, interest: "Beaches" };
        A.createAudience("Albania this September, best fits", filter, `${fits.length} customers matched by Compass`);
        go("Marketing", { tab: "audiences" });
      }],
      ["Open Sarah Brennan", 0, () => go("Travellers", { travellerId: "tr-brennan" })],
    ],
  };
}

/* BUSINESS ANALYST */
export function profitByChannel() {
  const s = get();
  const by: Record<string, { bookings: number; revenue: number; profit: number; enquiries: number }> = {};
  s.enquiries.forEach((e) => {
    const k = e.campaignId ? s.campaigns.find((c) => c.id === e.campaignId)?.channel || e.source : e.source;
    by[k] = by[k] || { bookings: 0, revenue: 0, profit: 0, enquiries: 0 };
    by[k].enquiries++;
    const b = s.bookings.find((x) => x.id === e.bookingId);
    if (b) {
      by[k].bookings++;
      by[k].revenue += b.sell;
      by[k].profit += b.sell - b.cost;
    }
  });
  return Object.entries(by).map(([channel, v]) => ({ channel, ...v })).sort((a, b) => b.profit - a.profit);
}

function analyst(): Answer {
  const rows = profitByChannel();
  const top = rows[0];
  return {
    tool: "pulse.profit_by_channel",
    effect: "read",
    text: `${top.channel} generated the most gross profit: ${eur(top.profit)} from ${top.bookings} booking${top.bookings === 1 ? "" : "s"} out of ${top.enquiries} enquiries. ${rows[1] ? `${rows[1].channel} is next at ${eur(rows[1].profit)}.` : ""} Figures join each booking back to the enquiry that started it, so a booking counts once.`,
    cols: ["Channel", "Enquiries", "Bookings", "Gross profit"],
    rows: rows.slice(0, 6).map((r) => [r.channel, String(r.enquiries), String(r.bookings), eur(r.profit)]),
    actions: [
      ["Open the attribution report", 1, () => go("Marketing", { tab: "attribution" })],
      ["Open Marketing", 0, () => go("Marketing")],
    ],
  };
}

/* FOLLOW-UP ASSISTANT */
function followUps(): Answer {
  const s = get();
  const today = todayISO();
  const unanswered = s.quotes.filter((q) => q.status === "sent" && q.sent && q.sent <= addDays(today, -2));
  const returned = s.bookings.filter((b) => b.status === "returned" && b.ret >= addDays(today, -14));
  const due = s.payments.filter((p) => p.kind === "balance" && !p.paid && p.due <= addDays(today, 14));
  const rows = [
    ...unanswered.slice(0, 3).map((q) => [`Quote ${q.ref}`, s.travellers.find((t) => t.id === q.travellerId)?.name || "", `No reply since ${fmtDate(q.sent, false)}`, staffName(q.consultant)]),
    ...returned.slice(0, 2).map((b) => [`Welcome home`, b.paxNames[0], `Back from ${b.dest} ${fmtDate(b.ret, false)}`, staffName(b.consultant)]),
    ...due.slice(0, 3).map((p) => {
      const b = s.bookings.find((x) => x.id === p.bookingId);
      return [`Balance ${eur(p.amount)}`, p.party, p.due < today ? `Overdue since ${fmtDate(p.due, false)}` : `Due ${fmtDate(p.due, false)}`, "Méabh Kavanagh" + (b ? "" : "")];
    }),
  ];
  void position;
  return {
    tool: "echo.follow_up_drafts",
    effect: "write",
    text: `I drafted ${unanswered.length + returned.length + due.length} messages for approval: ${unanswered.length} quotes with no reply after 48 hours, ${returned.length} travellers home in the last fortnight and ${due.length} balances due within 14 days. Nothing goes out until a consultant approves it.`,
    cols: ["Message", "Customer", "Why now", "Approver"],
    rows,
    actions: [
      ["Review quote follow-ups", 1, () => go("Quotes", { filter: "followup" })],
      ["Review balances", 0, () => go("Payments", { filter: "due" })],
    ],
  };
}
