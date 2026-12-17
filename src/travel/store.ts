/* The travel workspace's shared state. One store, every page reads it, every
   action writes through it, and it is saved in the browser so the demo keeps
   its changes across navigation and refreshes. Reset Demo (Settings) restores
   the seed. Nothing here sends a message, books a supplier or takes money. */
import { useSyncExternalStore } from "react";
import type {
  Audience, AudienceFilter, Booking, BrandFilter, Campaign, Component, Enquiry, Itinerary, Payment, Quote, Role, SocialPost, Stage, Task, TravelDoc,
} from "./types";
import { makeSeed, murphyComponents, murphyItinerary, destByName, type Seed } from "./seed";
import { totals } from "./calc";
import { CITY_AT, GROUPS, PROPERTIES, cruiseById, photo, propertyById, staffName } from "./catalog";
import { addDays, todayISO, uid } from "./util";

const KEY = "ft-pulse-demo-v1";

export type Focus = { enquiryId?: string; travellerId?: string; itineraryId?: string; quoteId?: string; bookingId?: string; docId?: string; campaignId?: string; filter?: string; tab?: string; compare?: string };
export type Toast = { id: string; text: string; tone?: "ok" | "warn" };

export type TState = Seed & {
  v: 1;
  seededOn: string;
  brand: BrandFilter;
  role: Role;
  focus: Focus;
  audit: { id: string; at: string; by: string; text: string; ref?: string }[];
  activeItinerary: string;
  proposal: { quoteId?: string; itineraryId?: string; open: boolean; customer: boolean } ;
  portal: boolean;
  atlasRun: number;
  toasts: Toast[];
};

function fresh(): TState {
  const today = todayISO();
  return {
    ...makeSeed(today),
    v: 1,
    seededOn: today,
    brand: "all",
    role: "md",
    focus: {},
    audit: [
      { id: "a-0", at: today + "T08:02", by: "Verity", text: "Checked 3 documents for the Gleeson booking. 1 critical difference on the transfer voucher.", ref: "bk-gleeson" },
      { id: "a-1", at: today + "T07:40", by: "Atlas", text: "Built Murphy itinerary v3 from 4 bedbanks, MSC Cruises and Trenitalia.", ref: "it-murphy" },
    ],
    activeItinerary: "it-murphy",
    proposal: { open: false, customer: false },
    portal: false,
    atlasRun: 0,
    toasts: [],
  };
}

function load(): TState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw) as TState;
      // A new day reseeds, so departures "in 4 days" stay true for every demo.
      if (s.v === 1 && s.seededOn === todayISO()) return { ...s, toasts: [], proposal: { open: false, customer: false }, portal: false, role: s.role === "traveller" ? "md" : s.role };
    }
  } catch {
    /* fall through to a fresh seed */
  }
  return fresh();
}

let state: TState = load();
const listeners = new Set<() => void>();
let saveT = 0;

function emit() {
  listeners.forEach((l) => l());
  window.clearTimeout(saveT);
  saveT = window.setTimeout(() => {
    try {
      const { toasts: _t, ...rest } = state;
      void _t;
      localStorage.setItem(KEY, JSON.stringify(rest));
    } catch {
      /* storage full or blocked: the session still works */
    }
  }, 120);
}

export function set(fn: (s: TState) => Partial<TState>) {
  state = { ...state, ...fn(state) };
  emit();
}
export const get = () => state;

export function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function useTravel(): TState {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state,
  );
}

/* ── navigation bridge: PulseLogic registers its router here ──────────── */
type Router = (page: string) => void;
let router: Router = () => {};
export const registerRouter = (r: Router) => (router = r);
export function go(page: string, focus: Focus = {}) {
  set(() => ({ focus }));
  router(page);
}

/* ── helpers ──────────────────────────────────────────────────────────── */
const today = () => todayISO();
export const now = () => {
  const d = new Date();
  return today() + "T" + d.toTimeString().slice(0, 5);
};
export const ME = () => (state.role === "consultant" ? "Niamh Kelly" : state.role === "ops" ? "Orla Quinn" : "Ciara Mooney");

let lastToast = 0;
export function toast(text: string, tone: Toast["tone"] = "ok") {
  const t = { id: uid("t"), text, tone };
  // One action raises one toast: toasts raised in the same moment collapse to the last one.
  const burst = Date.now() - lastToast < 250;
  lastToast = Date.now();
  set((s) => ({ toasts: [...(burst ? s.toasts.slice(0, -1) : s.toasts), t] }));
  window.setTimeout(() => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== t.id) })), 3600);
}
export function audit(text: string, ref?: string, by = ME()) {
  set((s) => ({ audit: [{ id: uid("a"), at: now(), by, text, ref }, ...s.audit].slice(0, 200) }));
}
export const upd = <T extends { id: string }>(xs: T[], id: string, patch: Partial<T> | ((x: T) => Partial<T>)) =>
  xs.map((x) => (x.id === id ? { ...x, ...(typeof patch === "function" ? patch(x) : patch) } : x));

/* ── actions ───────────────────────────────────────────────────────────── */
export const A = {
  reset() {
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
    state = fresh();
    emit();
    toast("Demo reset to its starting state");
  },
  setBrand(brand: BrandFilter) {
    set(() => ({ brand }));
  },
  setRole(role: Role) {
    set(() => ({ role, portal: role === "traveller" }));
    if (role === "consultant") go("Enquiries", { filter: "mine" });
    if (role === "ops") go("Departures");
    if (role === "md") go("Home");
  },
  closePortal() {
    set(() => ({ portal: false, role: "md" }));
  },

  /* enquiries */
  assign(id: string, consultant: string) {
    set((s) => ({ enquiries: upd(s.enquiries, id, (e) => ({ consultant, log: [{ at: now(), by: ME(), text: `Assigned to ${staffName(consultant)}` }, ...e.log] })) }));
    audit(`Assigned ${refOf(id)} to ${staffName(consultant)}`, id);
    toast(`Assigned to ${staffName(consultant)}. Teams message posted.`);
  },
  move(id: string, stage: Stage) {
    set((s) => ({ enquiries: upd(s.enquiries, id, (e) => ({ stage, log: [{ at: now(), by: ME(), text: `Moved to ${STAGE_LABEL[stage]}` }, ...e.log] })) }));
    audit(`Moved ${refOf(id)} to ${STAGE_LABEL[stage]}`, id);
  },
  logCall(id: string, text: string) {
    set((s) => ({ enquiries: upd(s.enquiries, id, (e) => ({ log: [{ at: now(), by: ME(), text: "Call logged: " + text }, ...e.log] })) }));
    toast("Call logged and copied to Vertical");
  },
  remind(id: string, at: string, text: string) {
    set((s) => ({
      enquiries: upd(s.enquiries, id, (e) => ({ reminders: [...e.reminders, { at, text }], nextAction: text, nextDue: at })),
      tasks: [{ id: uid("task"), title: text, due: at, owner: s.enquiries.find((e) => e.id === id)?.consultant || "niamh", page: "Enquiries", focus: { enquiryId: id }, done: false }, ...s.tasks],
    }));
    toast("Reminder set for " + at.split("-").reverse().join("/"));
  },
  createEnquiry(e: Omit<Enquiry, "id" | "ref" | "log" | "reminders" | "created">, travellerName?: string) {
    const id = uid("enq");
    const ref = "ENQ-" + (2500 + state.enquiries.length);
    let travellerId = e.travellerId;
    if (!travellerId && travellerName) {
      travellerId = uid("tr");
      const [first, ...rest] = travellerName.trim().split(/\s+/);
      set((s) => ({
        travellers: [{ ...s.travellers[10], id: travellerId, first, last: rest.join(" ") || "", name: travellerName.trim(), household: [], trips: [], feedback: [], comms: [], since: Number(today().slice(0, 4)), brand: e.brand, consultant: e.consultant, email: "", phone: "", town: "", favourites: [], passport: [] }, ...s.travellers],
      }));
    }
    const enq: Enquiry = { ...e, travellerId, id, ref, created: today(), log: [{ at: now(), by: ME(), text: `Enquiry captured (${e.source})` }], reminders: [] };
    set((s) => ({ enquiries: [enq, ...s.enquiries] }));
    audit(`New enquiry ${ref} from ${e.source}`, id);
    toast(`${ref} created`);
    return id;
  },

  /* itinerary from an enquiry: the builder opens with the customer's requirements */
  buildFromEnquiry(enquiryId: string) {
    const e = state.enquiries.find((x) => x.id === enquiryId);
    if (!e) return;
    if (e.itineraryId && state.itineraries.some((i) => i.id === e.itineraryId)) {
      set(() => ({ activeItinerary: e.itineraryId as string }));
      if (e.stage === "new" || e.stage === "consult") A.move(e.id, "sourcing");
      go("Builder", { itineraryId: e.itineraryId });
      return;
    }
    const t = state.travellers.find((x) => x.id === e.travellerId);
    const d = destByName(e.destination);
    const id = uid("it");
    const pax = e.adults + e.children;
    const nights = Math.max(1, Math.round((Date.parse(e.end) - Date.parse(e.start)) / 86400000));
    const prop = propertyById(({ Ksamil: "ksamil-bay", Puglia: "polignano", Taormina: "taormina", Algarve: "marinha", Barcelona: "catalonia", Lisbon: "alfama", Santorini: "oia", Como: "bellagio", Palma: "palma-old", Dubrovnik: "dubrovnik-ow", Tenerife: "gigantes", Maldives: "maldives-w", "New York": "ny-midtown" } as Record<string, string>)[d.city]);
    const airportTo = d.city;
    const comps: Component[] = [
      { id: uid("c"), kind: "flight", title: `${e.airport} to ${airportTo}`, detail: "Direct, economy, 1 bag each", supplier: "Aer Lingus", start: e.start, time: "08:10", arrive: "12:05", from: e.airport, to: airportTo, pax, cost: 210 * pax, status: "quote", at: CITY_AT[airportTo] },
      { id: uid("c"), kind: "transfer", title: `Private transfer, airport to hotel`, detail: "Meet and greet", supplier: "Hoppa", start: e.start, time: "13:00", city: airportTo, from: "Airport", to: prop?.name || "Hotel", pax, cost: 60, status: "quote", at: CITY_AT[airportTo] },
      { id: uid("c"), kind: "hotel", title: `${prop?.name || d.hotel}, ${d.city}`, detail: `${prop?.offers[0].room || "Double"}, ${prop?.offers[0].board.toLowerCase() || "bed and breakfast"}`, supplier: prop?.offers[0].supplier || "Hotelbeds", start: e.start, end: e.end, city: airportTo, pax, cost: Math.round(((prop?.offers[0].net || 600) / (prop?.nights || 3)) * nights), status: "quote", propertyId: prop?.id, room: prop?.offers[0].room, board: prop?.offers[0].board, cancel: prop?.offers[0].cancel, photo: prop?.photo || photo(d.photo), at: CITY_AT[airportTo] },
      { id: uid("c"), kind: "transfer", title: `Private transfer, hotel to airport`, detail: "Three hours before departure", supplier: "Hoppa", start: e.end, time: "11:00", city: airportTo, from: prop?.name || "Hotel", to: "Airport", pax, cost: 60, status: "quote", at: CITY_AT[airportTo] },
      { id: uid("c"), kind: "flight", title: `${airportTo} to ${e.airport}`, detail: "Direct, economy, 1 bag each", supplier: "Aer Lingus", start: e.end, time: "14:30", arrive: "16:40", from: airportTo, to: e.airport, pax, cost: 190 * pax, status: "quote", at: CITY_AT["Dublin"] },
    ];
    const cost = comps.reduce((a, c) => a + c.cost, 0);
    const it: Itinerary = {
      id, name: `${d.dest} for ${t?.first || "the client"}`, travellerId: e.travellerId, enquiryId: e.id, brand: e.brand, consultant: e.consultant || "niamh", pax,
      paxNames: [t ? `${t.first} ${t.last}` : "Lead passenger"].concat((t?.household || []).slice(0, pax - 1).map((h) => h.name)),
      start: e.start, end: e.end, budget: e.budget, airport: e.airport, components: comps, pricing: { mode: "margin", sell: Math.round(cost / 0.83), marginPct: 17 }, version: 1, updated: today(), status: "draft",
    };
    set((s) => ({ itineraries: [it, ...s.itineraries], enquiries: upd(s.enquiries, e.id, { itineraryId: id, stage: e.stage === "new" || e.stage === "consult" ? "sourcing" : e.stage }), activeItinerary: id }));
    audit(`Started itinerary for ${e.ref} from the enquiry's requirements`, id);
    go("Builder", { itineraryId: id });
  },

  /* itinerary editing */
  editIt(id: string, fn: (it: Itinerary) => Partial<Itinerary>) {
    set((s) => ({ itineraries: upd(s.itineraries, id, (it) => ({ ...fn(it), updated: today() })) }));
  },
  updateComp(itId: string, compId: string, patch: Partial<Component>) {
    A.editIt(itId, (it) => ({ components: it.components.map((c) => (c.id === compId ? { ...c, ...patch } : c)) }));
  },
  removeComp(itId: string, compId: string) {
    const c = state.itineraries.find((i) => i.id === itId)?.components.find((x) => x.id === compId);
    A.editIt(itId, (it) => ({ components: it.components.filter((x) => x.id !== compId) }));
    if (c) toast(`Removed ${c.title.split(",")[0]}`, "warn");
  },
  duplicateComp(itId: string, compId: string) {
    A.editIt(itId, (it) => {
      const c = it.components.find((x) => x.id === compId);
      return c ? { components: [...it.components, { ...c, id: uid("c"), status: "quote" as const }] } : {};
    });
  },
  shiftComp(itId: string, compId: string, days: number) {
    A.editIt(itId, (it) => ({
      components: it.components.map((c) => (c.id === compId ? { ...c, start: addDays(c.start, days), end: c.end ? addDays(c.end, days) : c.end } : c)),
    }));
  },
  addComp(itId: string, c: Omit<Component, "id">) {
    A.editIt(itId, (it) => ({ components: [...it.components, { ...c, id: uid("c") }] }));
    toast(`Added ${c.title.split(",")[0]}`);
  },
  replaceComp(itId: string, compId: string, patch: Partial<Component>, note?: string) {
    const it = state.itineraries.find((i) => i.id === itId);
    const before = it ? totals(it) : null;
    A.updateComp(itId, compId, { ...patch, status: "held" });
    const after = totals(state.itineraries.find((i) => i.id === itId) as Itinerary);
    if (before) {
      const diff = before.cost - after.cost;
      toast(note || (diff > 0 ? `Saved €${diff} on cost. Margin now ${after.margin.toFixed(1)}%` : diff < 0 ? `Cost up €${-diff}. Margin now ${after.margin.toFixed(1)}%` : "Component replaced"));
      audit(`Replaced ${patch.title || "a component"}${diff ? `, cost ${diff > 0 ? "down" : "up"} €${Math.abs(diff)}` : ""}`, itId);
    }
  },
  setPricing(itId: string, p: Partial<Itinerary["pricing"]>) {
    A.editIt(itId, (it) => ({ pricing: { ...it.pricing, ...p } }));
  },
  save(itId: string) {
    A.editIt(itId, (it) => ({ version: it.version + 1 }));
    const it = state.itineraries.find((i) => i.id === itId);
    audit(`Saved ${it?.name} v${it?.version}`, itId);
    toast(`Saved as version ${it?.version}. Copied to Vertical as a draft.`);
  },
  duplicate(itId: string, name?: string, changes?: (it: Itinerary) => Partial<Itinerary>) {
    const src = state.itineraries.find((i) => i.id === itId);
    if (!src) return "";
    const id = uid("it");
    const copy: Itinerary = { ...src, id, name: name || src.name + " (copy)", version: 1, variantOf: src.variantOf || src.id, components: src.components.map((c) => ({ ...c, id: uid("c") })), updated: today(), status: "draft" };
    const next = changes ? { ...copy, ...changes(copy) } : copy;
    set((s) => ({ itineraries: [next, ...s.itineraries] }));
    audit(`Duplicated ${src.name}`, id);
    return id;
  },
  /* Option B: Amalfi instead of Naples and an ocean-view cabin, for a cheaper comparison. */
  alternative(itId: string) {
    const id = A.duplicate(itId, "Option B: Amalfi coast and ocean-view cabin", (it) => ({
      components: it.components.map((c) =>
        c.kind === "cruise"
          ? { ...c, room: "Ocean view", detail: "Ocean-view cabin, Easy drinks package. Palermo, Valletta, a sea day, Marseille", cost: 2090 }
          : c.propertyId === "santalucia"
            ? { ...c, title: "Palazzo Chiaia Boutique, Naples", detail: "Classic double, bed and breakfast", propertyId: "chiaia", cost: 350, supplier: "RateHawk" }
            : c.kind === "excursion" && c.title.startsWith("Pompeii")
              ? { ...c, title: "Amalfi Coast by boat from Naples", detail: "Full day, Positano and Amalfi", cost: 260 }
              : c,
      ),
      pricing: { ...it.pricing, sell: 6750 },
    }));
    toast("Option B built: Amalfi day, Chiaia hotel, ocean-view cabin");
    return id;
  },
  /* The Travel Designer: rebuilds the Murphy journey component by component. */
  /* Cruise-led: hotel nights before, the sailing, and flights either side. */
  buildAroundCruise(cruiseId: string, travellerId: string, preNights = 2) {
    const c = cruiseById(cruiseId);
    const t = state.travellers.find((x) => x.id === travellerId);
    if (!c || !t) return "";
    const id = uid("it");
    const pax = 2;
    const arrive = addDays(c.start, -preNights);
    const end = addDays(c.start, c.nights);
    const pre = PROPERTIES.find((p) => p.city === c.from);
    const cab = c.cabins[0];
    const comps: Component[] = [
      { id: uid("c"), kind: "flight", title: `Dublin to ${c.from}`, detail: "Direct, economy, 1 bag each", supplier: "Aer Lingus", start: arrive, time: "07:40", arrive: "11:35", from: "Dublin", to: c.from, pax, cost: 220 * pax, status: "quote", at: CITY_AT[c.from] },
      { id: uid("c"), kind: "transfer", title: "Private transfer, airport to hotel", detail: "Meet and greet", supplier: "Hoppa", start: arrive, time: "12:30", city: c.from, from: "Airport", to: pre?.name || "Hotel", pax, cost: 65, status: "quote", at: CITY_AT[c.from] },
      { id: uid("c"), kind: "hotel", title: `${pre?.name || "City hotel"}, ${c.from}`, detail: pre ? `${pre.offers[0].room}, ${pre.offers[0].board.toLowerCase()}` : "Double, bed and breakfast", supplier: pre?.offers[0].supplier || "Hotelbeds", start: arrive, end: c.start, city: c.from, pax, cost: pre ? Math.round((pre.offers[0].net / pre.nights) * preNights) : 380, status: "quote", propertyId: pre?.id, room: pre?.offers[0].room, board: pre?.offers[0].board, cancel: pre?.offers[0].cancel, photo: pre?.photo, at: pre?.at || CITY_AT[c.from] },
      { id: uid("c"), kind: "transfer", title: `Transfer, hotel to ${c.from} cruise terminal`, detail: "Private car", supplier: "Hoppa", start: c.start, time: "12:00", city: c.from, from: pre?.name || "Hotel", to: `${c.from} cruise terminal`, pax, cost: 40, status: "quote", at: CITY_AT[c.from] },
      { id: uid("c"), kind: "cruise", title: `${c.ship}, ${c.from} to ${c.to}`, detail: `${cab.type} cabin. ${c.ports.map((p) => p.port).join(", ")}`, supplier: c.line, start: c.start, end, from: c.from, to: c.to, pax, cost: Math.round(cab.pp * pax), status: "quote", cruiseId: c.id, room: cab.type, ports: c.ports.map((p) => p.port), photo: c.photo, time: "18:00", at: CITY_AT[c.from] },
      { id: uid("c"), kind: "transfer", title: `Transfer, ${c.to} port to airport`, detail: "Private car", supplier: "Hoppa", start: end, time: "09:30", city: c.to, from: `${c.to} cruise terminal`, to: "Airport", pax, cost: 55, status: "quote", at: CITY_AT[c.to] },
      { id: uid("c"), kind: "flight", title: `${c.to} to Dublin`, detail: "Direct, economy, 1 bag each", supplier: "Aer Lingus", start: end, time: "14:20", arrive: "16:05", from: c.to, to: "Dublin", pax, cost: 200 * pax, status: "quote", at: CITY_AT["Dublin"] },
    ];
    const cost = comps.reduce((a, x) => a + x.cost, 0);
    const it: Itinerary = {
      id, name: `${c.ship} with ${preNights} nights in ${c.from}`, travellerId: t.id, brand: t.brand, consultant: t.consultant || "niamh", pax,
      paxNames: [`${t.first} ${t.last}`].concat(t.household.slice(0, pax - 1).map((h) => h.name)),
      start: arrive, end, budget: Math.round(cost / 0.82 / 100) * 100 + 300, airport: "Dublin", components: comps, pricing: { mode: "margin", sell: Math.round(cost / 0.83), marginPct: 17 }, version: 1, updated: today(), status: "draft",
    };
    set((s) => ({ itineraries: [it, ...s.itineraries], activeItinerary: id }));
    audit(`Built a cruise-led itinerary around ${c.ship} for ${t.first} ${t.last}`, id);
    toast(`Itinerary started around ${c.ship}`);
    go("Builder", { itineraryId: id });
    return id;
  },
  atlasBuild(itId = "it-murphy") {
    const exists = state.itineraries.some((i) => i.id === itId);
    if (!exists) set((s) => ({ itineraries: [murphyItinerary(today()), ...s.itineraries] }));
    A.editIt(itId, () => ({ components: [] }));
    set((s) => ({ activeItinerary: itId, atlasRun: s.atlasRun + 1 }));
    const comps = murphyComponents();
    comps.forEach((c, i) =>
      window.setTimeout(() => {
        A.editIt(itId, (it) => ({ components: [...it.components.filter((x) => x.id !== c.id), c] }));
        if (i === comps.length - 1) {
          A.setPricing(itId, { mode: "fixed", sell: 7200 });
          audit("Atlas built the Murphy itinerary: 14 components, 4 bedbanks compared, €300 under budget", itId, "Atlas");
          toast("Atlas finished: 13 nights, €7,200 to sell, 16.7% margin");
        }
      }, 260 + i * 170),
    );
  },

  /* quotes and proposals */
  generateQuote(itId: string) {
    const it = state.itineraries.find((i) => i.id === itId);
    if (!it) return "";
    const t = totals(it);
    const existing = state.quotes.find((q) => q.itineraryId === itId);
    const d = destByName(state.enquiries.find((e) => e.id === it.enquiryId)?.destination || "");
    let qid = existing?.id || uid("q");
    if (existing) {
      set((s) => ({ quotes: upd(s.quotes, existing.id, (q) => ({ sell: t.sell, cost: t.cost, version: q.version + 1, status: "draft", versions: [...q.versions, { v: q.version + 1, at: today(), sell: t.sell, note: "Regenerated from the Holiday Builder" }] })) }));
    } else {
      const q: Quote = {
        id: qid, ref: "Q-" + (3200 + state.quotes.length), itineraryId: itId, travellerId: it.travellerId, enquiryId: it.enquiryId, brand: it.brand, title: it.name, dest: it.enquiryId === "enq-murphy" ? "Rome, Naples, cruise and Barcelona" : d.dest,
        sell: t.sell, cost: t.cost, depositPct: Math.round((t.deposit / t.sell) * 100), version: 1, versions: [{ v: 1, at: today(), sell: t.sell, note: "Generated from the Holiday Builder" }], status: "draft", expires: addDays(today(), 10), consultant: it.consultant, depart: it.start, photo: photo(it.enquiryId === "enq-murphy" ? "rome" : d.photo),
      };
      set((s) => ({ quotes: [q, ...s.quotes] }));
      qid = q.id;
    }
    set((s) => ({ itineraries: upd(s.itineraries, itId, { status: "quoted" }), enquiries: it.enquiryId ? upd(s.enquiries, it.enquiryId, { quoteId: qid }) : s.enquiries }));
    audit(`Generated quote for ${it.name} at €${t.sell.toLocaleString("en-IE")}`, qid);
    return qid;
  },
  openProposal(o: { quoteId?: string; itineraryId?: string; customer?: boolean }) {
    set(() => ({ proposal: { open: true, customer: !!o.customer, quoteId: o.quoteId, itineraryId: o.itineraryId } }));
  },
  closeProposal() {
    set(() => ({ proposal: { open: false, customer: false } }));
  },
  sendQuote(qid: string) {
    const q = state.quotes.find((x) => x.id === qid);
    set((s) => ({ quotes: upd(s.quotes, qid, { status: "sent", sent: today(), expires: addDays(today(), 10) }), enquiries: q?.enquiryId ? upd(s.enquiries, q.enquiryId, { stage: "quoted", nextAction: "Follow up the proposal", nextDue: addDays(today(), 2) }) : s.enquiries }));
    audit(`Sent proposal ${q?.ref} (simulated, nothing left Pulse)`, qid);
    toast("Proposal marked as sent. Echo will follow up in 48 hours.");
  },
  acceptQuote(qid: string) {
    const q = state.quotes.find((x) => x.id === qid);
    if (!q) return;
    set((s) => ({
      quotes: upd(s.quotes, qid, { status: "accepted" }),
      enquiries: q.enquiryId ? upd(s.enquiries, q.enquiryId, (e) => ({ stage: "deposit", nextAction: "Take the deposit", nextDue: today(), log: [{ at: now(), by: "Customer", text: `Accepted proposal ${q.ref} online` }, ...e.log] })) : s.enquiries,
    }));
    audit(`Customer accepted ${q.ref} at €${q.sell.toLocaleString("en-IE")}`, qid, "Customer");
    toast(`${q.ref} accepted. Pipeline moved to Deposit received.`);
  },
  requestChanges(qid: string, text: string) {
    set((s) => ({ quotes: upd(s.quotes, qid, { status: "changes", changeRequest: text }) }));
    const q = state.quotes.find((x) => x.id === qid);
    if (q?.enquiryId) A.move(q.enquiryId, "followup");
    toast("Change request sent to the consultant");
  },
  /* Booking from an accepted quote (or straight from the builder). */
  convert(qid: string): string {
    const q = state.quotes.find((x) => x.id === qid);
    if (!q) return "";
    const existing = state.bookings.find((b) => b.quoteId === qid);
    if (existing) return existing.id;
    const it = state.itineraries.find((i) => i.id === q.itineraryId);
    const t = state.travellers.find((x) => x.id === q.travellerId);
    const id = uid("bk");
    const b: Booking = {
      id, ref: (q.brand === "solo" ? "ST-" : "FT-") + (25200 + state.bookings.length), verticalRef: "VRT-" + (89000 + state.bookings.length), quoteId: qid, itineraryId: q.itineraryId, enquiryId: q.enquiryId, travellerId: q.travellerId,
      brand: q.brand, title: q.title, dest: q.dest, region: "Mediterranean", type: "Multi-centre", depart: it?.start || q.depart, ret: it?.end || addDays(q.depart, 7), pax: it?.pax || 2,
      paxNames: it?.paxNames || [t?.name || ""], sell: q.sell, cost: q.cost, status: "provisional", consultant: q.consultant, opsOwner: "orla",
      items: (it?.components || []).map((c) => ({ kind: c.kind, title: c.title, supplier: c.supplier, ref: c.ref || "To confirm", date: c.start, status: c.status === "confirmed" ? "confirmed" : "pending" })),
      tasks: [
        { id: uid("tk"), text: "Take the deposit", done: false, owner: "meabh" },
        { id: uid("tk"), text: "Confirm all components with suppliers", done: false, owner: "orla" },
        { id: uid("tk"), text: "Hand over to operations", done: false, owner: q.consultant },
      ],
      handover: "sales", docs: "pending", created: today(), comms: [],
    };
    const dep = it ? totals(it).deposit : Math.round(q.sell * 0.2);
    const pays: Payment[] = [
      { id: uid("pay"), bookingId: id, kind: "deposit", party: b.paxNames[0], amount: q.enquiryId === "enq-murphy" ? 1500 : dep, due: today(), reconciled: false },
      { id: uid("pay"), bookingId: id, kind: "balance", party: b.paxNames[0], amount: q.sell - (q.enquiryId === "enq-murphy" ? 1500 : dep), due: addDays(b.depart, -56), reconciled: false },
      { id: uid("pay"), bookingId: id, kind: "supplier", party: "MSC Cruises", amount: Math.round(q.cost * 0.44), due: addDays(b.depart, -60), reconciled: false },
      { id: uid("pay"), bookingId: id, kind: "supplier", party: "Hotelbeds", amount: Math.round(q.cost * 0.19), due: addDays(b.depart, -30), reconciled: false },
    ];
    set((s) => ({
      bookings: [b, ...s.bookings],
      payments: [...pays, ...s.payments],
      itineraries: q.itineraryId ? upd(s.itineraries, q.itineraryId, { status: "booked" }) : s.itineraries,
      enquiries: q.enquiryId ? upd(s.enquiries, q.enquiryId, { bookingId: id }) : s.enquiries,
    }));
    audit(`Created booking ${b.ref} from ${q.ref}, written to Vertical as ${b.verticalRef}`, id);
    toast(`Booking ${b.ref} created and copied to Vertical`);
    return id;
  },
  pay(paymentId: string, amount?: number, method = "Card") {
    const p = state.payments.find((x) => x.id === paymentId);
    if (!p) return;
    const partial = amount && amount < p.amount;
    set((s) => ({
      payments: partial
        ? [...upd(s.payments, paymentId, { amount: p.amount - (amount as number) }), { ...p, id: uid("pay"), amount: amount as number, paid: today(), method, reconciled: true }]
        : upd(s.payments, paymentId, { paid: today(), method, reconciled: true }),
    }));
    const b = state.bookings.find((x) => x.id === p.bookingId);
    if (b && p.kind === "deposit") {
      set((s) => ({
        bookings: upd(s.bookings, b.id, (x) => ({ status: x.status === "provisional" ? "deposit" : x.status, tasks: x.tasks.map((t) => (t.text === "Take the deposit" ? { ...t, done: true } : t)) })),
        enquiries: b.enquiryId ? upd(s.enquiries, b.enquiryId, { stage: "booked", nextAction: "Hand over to operations", nextDue: today() }) : s.enquiries,
      }));
    }
    if (b && p.kind === "balance" && !partial) set((s) => ({ bookings: upd(s.bookings, b.id, (x) => ({ status: x.status === "balance" ? "docs" : x.status })) }));
    audit(`Recorded ${p.kind} of €${(amount || p.amount).toLocaleString("en-IE")} from ${p.party}`, p.bookingId, "Méabh Kavanagh");
    toast(`${p.kind === "supplier" ? "Supplier payment" : "Payment"} of €${(amount || p.amount).toLocaleString("en-IE")} recorded`);
  },
  reconcile(paymentId: string) {
    set((s) => ({ payments: upd(s.payments, paymentId, { reconciled: true }) }));
    toast("Matched to Vertical ledger");
  },
  handover(bookingId: string) {
    set((s) => ({ bookings: upd(s.bookings, bookingId, (b) => ({ handover: "ops", status: b.status === "deposit" ? "supplier" : b.status, tasks: b.tasks.map((t) => (t.text === "Hand over to operations" ? { ...t, done: true } : t)).concat([{ id: uid("tk"), text: "Pre-departure document check", done: false, owner: "orla" }]) })) }));
    const b = state.bookings.find((x) => x.id === bookingId);
    audit(`Handed ${b?.ref} to operations (Orla Quinn)`, bookingId);
    toast("Handed over to operations. Orla has it in her queue.");
  },
  setStatus(bookingId: string, status: Booking["status"]) {
    const b = state.bookings.find((x) => x.id === bookingId);
    if (b && (status === "ready" || status === "travelling") && b.docs === "issue") {
      toast("Resolve the document discrepancy before marking ready", "warn");
      return;
    }
    set((s) => ({ bookings: upd(s.bookings, bookingId, { status }) }));
  },
  toggleTask(bookingId: string, taskId: string) {
    set((s) => ({ bookings: upd(s.bookings, bookingId, (b) => ({ tasks: b.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)) })) }));
  },

  /* documents */
  draftCorrection(docId: string, text: string) {
    set((s) => ({ docs: upd(s.docs, docId, { status: "requested", request: text }) }));
    audit("Correction request drafted to Capital Transfers (simulated, not sent)", docId);
    toast("Correction request saved (simulated). Nothing was sent outside the demo.");
  },
  applyCorrection(docId: string) {
    set((s) => ({ docs: upd(s.docs, docId, (d) => ({ status: "corrected", version: d.version + 1, received: today(), fields: d.fields.map((f) => ({ ...f, doc: f.booking })) })) }));
    audit("Corrected voucher v2 attached from Capital Transfers", docId);
    toast("Corrected voucher v2 attached. Run the check again.");
  },
  verify(docId: string) {
    const d = state.docs.find((x) => x.id === docId);
    if (!d) return;
    const bad = d.fields.filter((f) => f.booking !== f.doc);
    set((s) => ({ docs: upd(s.docs, docId, { status: bad.length ? "discrepancy" : "ok" }) }));
    audit(bad.length ? `Verity found ${bad.length} difference${bad.length > 1 ? "s" : ""} on ${d.kind}` : `Verity re-checked ${d.kind}: every field matches`, docId, "Verity");
    toast(bad.length ? `${bad.length} difference${bad.length > 1 ? "s" : ""} still open` : "Every field matches the booking", bad.length ? "warn" : "ok");
  },
  approveDoc(docId: string) {
    const d = state.docs.find((x) => x.id === docId);
    if (!d) return;
    if (d.fields.some((f) => f.critical && f.booking !== f.doc)) {
      toast("Critical differences are open. This document cannot be approved yet.", "warn");
      return;
    }
    set((s) => ({ docs: upd(s.docs, docId, { status: "approved" }) }));
    audit(`Approved ${d.kind}`, docId);
  },
  releasePack(bookingId: string) {
    const docs = state.docs.filter((d) => d.bookingId === bookingId);
    const open = docs.filter((d) => d.status !== "approved" && d.status !== "ok");
    if (docs.some((d) => d.fields.some((f) => f.critical && f.booking !== f.doc)) || open.length) {
      toast("The travel pack is held: every document must pass first", "warn");
      return false;
    }
    set((s) => ({
      docs: s.docs.map((d) => (d.bookingId === bookingId ? { ...d, status: "approved" as const } : d)),
      bookings: upd(s.bookings, bookingId, (b) => ({ docs: "released", status: b.status === "docs" || b.status === "balance" ? "ready" : b.status, tasks: b.tasks.map((t) => ({ ...t, done: true })) })),
      tasks: s.tasks.map((t) => (t.focus?.docId && s.docs.find((d) => d.id === t.focus?.docId)?.bookingId === bookingId ? { ...t, done: true } : t)),
    }));
    const b = state.bookings.find((x) => x.id === bookingId);
    audit(`Released the travel pack for ${b?.ref}. Departure marked ready.`, bookingId);
    toast("Travel pack released to the customer portal (simulated)");
    return true;
  },

  /* customers */
  recommendFor(travellerId: string, dest: string) {
    const t = state.travellers.find((x) => x.id === travellerId);
    if (!t) return;
    const ty = Number(today().slice(0, 4)) + 1;
    const id = A.createEnquiry({
      travellerId, brand: t.brand, source: "Referral", consultant: t.consultant, stage: "consult", type: "Sun", destination: dest, region: "Mediterranean", flexibility: "September, any week", adults: 1 + t.household.length, children: 0,
      airport: t.airports[0] || "Dublin", start: `${ty}-09-12`, end: `${ty}-09-19`, budget: t.budget[1], accommodation: t.hotelStyle, requests: "From a where-next suggestion. " + (t.dietary || ""), nextAction: "Send the personalised idea", nextDue: addDays(today(), 1), value: t.budget[1],
    });
    set((s) => ({ enquiries: upd(s.enquiries, id, { source: "Referral", log: [{ at: now(), by: "Compass", text: `Suggested ${dest} from ${t.first}'s history` }] }) }));
    return id;
  },
  followUp(title: string, owner: string, due: string, page: string, focus: Record<string, string>) {
    const task: Task = { id: uid("task"), title, owner, due, page, focus, done: false };
    set((s) => ({ tasks: [task, ...s.tasks] }));
    toast("Follow-up added to " + staffName(owner) + "'s work");
  },
  completeTask(id: string) {
    set((s) => ({ tasks: upd(s.tasks, id, { done: true }) }));
  },
  logComm(travellerId: string, text: string, channel: "Email" | "WhatsApp" = "Email") {
    set((s) => ({ travellers: upd(s.travellers, travellerId, (t) => ({ comms: [{ date: today(), channel, by: ME(), text }, ...t.comms] })) }));
    toast("Message approved and saved to the record (simulated send)");
  },

  /* Solo Travel groups */
  assignPlace(enquiryId: string, dateId: string) {
    const e = state.enquiries.find((x) => x.id === enquiryId);
    const g = GROUPS.find((x) => x.dates.some((d) => d.id === dateId));
    const d = g?.dates.find((x) => x.id === dateId);
    if (!e || !g || !d) return;
    const booked = state.groupBooked[dateId] ?? d.booked;
    if (booked >= d.capacity) {
      toast("That date is full. Offer the waitlist.", "warn");
      return;
    }
    const t = state.travellers.find((x) => x.id === e.travellerId);
    const it: Itinerary = {
      id: uid("it"), name: `${g.name}, ${d.start.slice(8)} ${["", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][Number(d.start.slice(5, 7))]}`, travellerId: e.travellerId, enquiryId, brand: "solo", consultant: e.consultant || "fiona", pax: 1, paxNames: [t?.name || ""],
      start: d.start, end: d.end, budget: e.budget, airport: "Dublin",
      components: [
        { id: uid("c"), kind: "flight", title: "Dublin to Palermo, group flight", detail: "Aer Lingus, escorted from Dublin by " + d.leader, supplier: "Aer Lingus", start: d.start, time: "09:40", arrive: "13:55", from: "Dublin", to: "Palermo", pax: 1, cost: 260, status: "confirmed", at: CITY_AT.Palermo },
        { id: uid("c"), kind: "transfer", title: "Group coach, Palermo airport to hotel", detail: "With your tour leader", supplier: "Solo Travel", start: d.start, time: "14:40", city: "Palermo", pax: 1, cost: 0, status: "confirmed", at: CITY_AT.Palermo },
        { id: uid("c"), kind: "hotel", title: "Palazzo Quattro Canti, Palermo", detail: "Single room, no supplement, half board", supplier: "Solo Travel group allocation", start: d.start, end: addDays(d.start, 3), city: "Palermo", pax: 1, cost: 390, status: "confirmed", photo: photo("palermo"), at: CITY_AT.Palermo },
        { id: uid("c"), kind: "transfer", title: "Group coach, Palermo to Taormina", detail: "Via Cefalù", supplier: "Solo Travel", start: addDays(d.start, 3), time: "09:00", city: "Taormina", from: "Palermo", to: "Taormina", pax: 1, cost: 0, status: "confirmed", at: CITY_AT.Taormina },
        { id: uid("c"), kind: "hotel", title: "Villa Taormina Belvedere", detail: "Single room, no supplement, half board", supplier: "Solo Travel group allocation", start: addDays(d.start, 3), end: addDays(d.start, 6), city: "Taormina", pax: 1, cost: 420, status: "confirmed", photo: photo("sicily"), at: CITY_AT.Taormina },
        { id: uid("c"), kind: "transfer", title: "Hydrofoil to Lipari", detail: "Group transfer", supplier: "Solo Travel", start: addDays(d.start, 6), time: "10:00", city: "Lipari", from: "Taormina", to: "Lipari", pax: 1, cost: 45, status: "confirmed", at: CITY_AT.Lipari },
        { id: uid("c"), kind: "hotel", title: "Hotel Eolie Lipari", detail: "Single room, no supplement, half board", supplier: "Solo Travel group allocation", start: addDays(d.start, 6), end: d.end, city: "Lipari", pax: 1, cost: 380, status: "confirmed", photo: photo("aeolian"), at: CITY_AT.Lipari },
        { id: uid("c"), kind: "excursion", title: "Boat day to Stromboli and Vulcano", detail: "Included", supplier: "Solo Travel", start: addDays(d.start, 7), time: "09:00", city: "Lipari", pax: 1, cost: 85, status: "confirmed", at: CITY_AT.Lipari },
        { id: uid("c"), kind: "flight", title: "Catania to Dublin, group flight", detail: "Aer Lingus, escorted", supplier: "Aer Lingus", start: d.end, time: "15:05", arrive: "17:30", from: "Lipari", to: "Dublin", pax: 1, cost: 240, status: "confirmed", at: CITY_AT.Dublin },
      ],
      pricing: { mode: "fixed", sell: d.price, marginPct: 20 }, version: 1, updated: today(), status: "draft",
    };
    set((s) => ({
      itineraries: [it, ...s.itineraries],
      groupBooked: { ...s.groupBooked, [dateId]: booked + 1 },
      enquiries: upd(s.enquiries, enquiryId, (x) => ({ itineraryId: it.id, groupDepartureId: dateId, stage: "sourcing", consultant: x.consultant || "fiona", log: [{ at: now(), by: ME(), text: `Place held on ${g.name}, ${d.start}. ${d.capacity - booked - 1} places left.` }, ...x.log] })),
      activeItinerary: it.id,
    }));
    audit(`Held a place for ${t?.name} on ${g.name} (${d.start}). Manifest updated.`, enquiryId);
    toast(`Place held. ${d.capacity - booked - 1} of ${d.capacity} left on ${d.start.split("-").reverse().join("/")}`);
    return it.id;
  },

  /* marketing */
  createAudience(name: string, filter: AudienceFilter, note: string): string {
    const a: Audience = { id: uid("aud"), name, filter, created: today(), note };
    set((s) => ({ audiences: [a, ...s.audiences] }));
    audit(`Created audience "${name}"`, a.id, "Muse");
    toast(`Audience "${name}" saved`);
    return a.id;
  },
  createCampaign(c: Omit<Campaign, "id">): string {
    const id = uid("cmp");
    set((s) => ({ campaigns: [{ ...c, id }, ...s.campaigns] }));
    audit(`Campaign "${c.name}" ${c.status === "scheduled" ? "scheduled" : "created"} (simulated, nothing sent)`, id);
    toast(c.status === "scheduled" ? "Campaign scheduled (simulated)" : "Campaign saved as draft");
    return id;
  },
  updatePost(id: string, patch: Partial<SocialPost>) {
    set((s) => ({ social: upd(s.social, id, patch) }));
  },
  addPost(p: Omit<SocialPost, "id">) {
    set((s) => ({ social: [...s.social, { ...p, id: uid("so") }] }));
  },

  /* automations */
  toggleAuto(id: string) {
    set((s) => ({ automations: upd(s.automations, id, (a) => ({ on: !a.on })) }));
  },
  setAuto(id: string, setting: string) {
    set((s) => ({ automations: upd(s.automations, id, { setting }) }));
    toast("Saved");
  },
  runAuto(id: string) {
    const a = state.automations.find((x) => x.id === id);
    if (!a) return;
    let result = "Ran. Nothing new to act on.";
    if (id === "au-assign") {
      const open = state.enquiries.filter((e) => !e.consultant && e.stage !== "lost");
      const pickFor = (e: Enquiry) => (e.brand === "solo" ? "fiona" : e.type === "Cruise" ? "conor" : e.type === "Honeymoon" ? "aisling" : e.region === "Long-haul" ? "sinead" : "eoin");
      set((s) => ({ enquiries: s.enquiries.map((e) => (!e.consultant && e.stage !== "lost" ? { ...e, consultant: pickFor(e), log: [{ at: now(), by: "Helios", text: `Assigned to ${staffName(pickFor(e))} by specialism` }, ...e.log] } : e)) }));
      result = open.length ? `Assigned ${open.length} enquir${open.length > 1 ? "ies" : "y"} by specialism and posted in Teams` : result;
    } else if (id === "au-followup") {
      const n = state.quotes.filter((q) => q.status === "sent").length;
      result = `Drafted ${n} follow-ups for consultant approval`;
    } else if (id === "au-docs") {
      const n = state.docs.filter((d) => d.fields.some((f) => f.booking !== f.doc)).length;
      result = n ? `Checked every document departing in 14 days. ${n} needs review.` : "Checked every document departing in 14 days. All match.";
    } else if (id === "au-balance") {
      const n = state.payments.filter((p) => p.kind === "balance" && !p.paid && p.due < addDays(today(), 14)).length;
      result = `Drafted ${n} balance reminders`;
    } else if (id === "au-invoice") result = "Matched 12 supplier invoices to bookings. No differences over €5.";
    else if (id === "au-pack") result = "Prepared packs for bookings whose documents all passed";
    else if (id === "au-feedback") result = "Queued feedback forms for 4 returned customers";
    else if (id === "au-repeat") result = "Found 6 customers near their usual booking month";
    set((s) => ({ automations: upd(s.automations, id, (x) => ({ runs: x.runs + 1, last: today() })) }));
    audit(`${a.name}: ${result}`, id, a.agent);
    toast(result);
  },
};

export const STAGES: Stage[] = ["new", "consult", "sourcing", "quoted", "followup", "deposit", "booked", "lost"];
export const STAGE_LABEL: Record<Stage, string> = {
  new: "New enquiry",
  consult: "Consultation",
  sourcing: "Sourcing",
  quoted: "Quote sent",
  followup: "Follow-up",
  deposit: "Deposit received",
  booked: "Booked",
  lost: "Lost",
};
const refOf = (id: string) => state.enquiries.find((e) => e.id === id)?.ref || id;

/* brand filter helper */
export const inBrand = (s: TState) => <T extends { brand: "freedom" | "solo" }>(x: T) => s.brand === "all" || x.brand === s.brand;

export type { Quote, TravelDoc };
