/* The travel workspace's rail groups. They join the rail after the locked
   Pulse groups (Home, Briefing, Dashboards, Workspace), so the template order
   holds; Holiday Builder and Enquiries are pinned under Home by default. */
import type { TState } from "./store";
import { addDays, todayISO } from "./util";

export const TRAVEL_ICONS: Record<string, string> = {
  enquiries: "M4 6h16M4 12h10M4 18h7M17 15l3 3-3 3",
  travellers: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14a6 6 0 0 1 3.5 6",
  builder: "M3 17l5-5 4 4 8-8M15 8h5v5M4 21h16",
  suppliers: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM20.5 20.5 16 16M8 11h6M11 8v6",
  quotes: "M6 3.5h9l4 4v13H6zM14.5 3.5v4h4M9 12h7M9 16h5",
  bookings: "M4 7.5h16v12H4zM8 4v5M16 4v5M4 11.5h16M8.5 15.5l2 2 4-4",
  departures: "M2.5 19h19M3.5 13.5l3 .8 3.8-3.6-6.4-4.3 1.9-.6 8.3 2.8 3.6-1.9c1-.5 2.2-.1 2.6.9.4.9-.1 2-1 2.4L8 16.6 3.5 13.5Z",
  documents: "M7 3.5h7l4 4v13H7zM13.5 3.5v4h4M9.5 13l2 2 3.5-4",
  payments: "M3 7h18v11H3zM3 11h18M7 15h3",
  marketing: "M4 10v4h3l6 4V6L7 10H4ZM17 9a4 4 0 0 1 0 6M19.5 6.5a8 8 0 0 1 0 11",
  insights: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  automations: "M13 3 5 13h6l-1 8 8-10h-6l1-8Z",
  integrations: "M8 7V3M16 7V3M6 7h12v4a6 6 0 0 1-12 0V7ZM12 17v4",
};

export type TravelPageDef = { page: string; label: string; icon: string };
export type TravelGroupDef = { key: string; title: string; items: TravelPageDef[] };

export const TRAVEL_GROUPS: TravelGroupDef[] = [
  {
    key: "sales",
    title: "Sales",
    items: [
      { page: "Enquiries", label: "Enquiries", icon: "enquiries" },
      { page: "Travellers", label: "Travellers", icon: "travellers" },
      { page: "Builder", label: "Holiday Builder", icon: "builder" },
      { page: "Suppliers", label: "Supplier Search", icon: "suppliers" },
      { page: "Quotes", label: "Quotes", icon: "quotes" },
    ],
  },
  {
    key: "operations",
    title: "Operations",
    items: [
      { page: "Bookings", label: "Bookings", icon: "bookings" },
      { page: "Departures", label: "Departures", icon: "departures" },
      { page: "Documents", label: "Document Checking", icon: "documents" },
      { page: "Payments", label: "Payments", icon: "payments" },
    ],
  },
  {
    key: "growth",
    title: "Growth",
    items: [
      { page: "Marketing", label: "Marketing", icon: "marketing" },
      { page: "Insights", label: "Business Intelligence", icon: "insights" },
    ],
  },
  {
    key: "system",
    title: "System",
    items: [
      { page: "Automations", label: "Automations", icon: "automations" },
      { page: "Integrations", label: "Integrations", icon: "integrations" },
    ],
  },
];

export const TRAVEL_PAGES = TRAVEL_GROUPS.flatMap((g) => g.items.map((i) => i.page));
export const travelLabel = (page: string) => TRAVEL_GROUPS.flatMap((g) => g.items).find((i) => i.page === page)?.label || page;
export const travelGroupOf = (page: string) => TRAVEL_GROUPS.find((g) => g.items.some((i) => i.page === page))?.title || "";

/* Rail counts: what needs doing on each page. */
export function travelCounts(s: TState): Record<string, string> {
  const today = todayISO();
  const brand = <T extends { brand: string }>(x: T) => s.brand === "all" || x.brand === s.brand;
  const n = (x: number) => (x ? String(x) : "");
  const newEnq = s.enquiries.filter(brand).filter((e) => e.stage === "new").length;
  const docs = s.docs.filter((d) => d.status !== "approved" && d.status !== "ok" && d.fields.some((f) => f.critical && f.booking !== f.doc) && brand(s.bookings.find((b) => b.id === d.bookingId) || { brand: "freedom" })).length;
  const overdue = s.payments.filter((p) => (p.kind === "balance" || p.kind === "deposit") && !p.paid && p.due < today && brand(s.bookings.find((b) => b.id === p.bookingId) || { brand: "freedom" })).length;
  const quotes = s.quotes.filter(brand).filter((q) => q.status === "sent" || q.status === "viewed" || q.status === "changes").length;
  const dep = s.bookings.filter(brand).filter((b) => b.depart >= today && b.depart <= addDays(today, 7)).length;
  return { Enquiries: n(newEnq), Documents: n(docs), Payments: n(overdue), Quotes: n(quotes), Departures: n(dep) };
}
