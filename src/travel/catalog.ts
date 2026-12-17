/* Static catalogue: brands, staff, suppliers, properties, cruises, group departures.
   Illustrative suppliers and fictional availability: no commercial relationship
   or API access is implied, and no price here is live. */
import type { BrandId, Cruise, GroupDeparture, Offer, Property, Staff } from "./types";
import { mulberry } from "./util";

export const photo = (key: string) => `/img/${key}.jpg`;

export const BRANDS: Record<BrandId, { id: BrandId; name: string; short: string; site: string; logo: string; color: string; tagline: string; phone: string; email: string; licence: string }> = {
  freedom: {
    id: "freedom",
    name: "Freedom Travel",
    short: "Freedom",
    site: "freedomtravel.ie",
    logo: "/brand/freedom-travel.png",
    color: "#0e516d",
    tagline: "Holidays planned by people who have been there",
    phone: "+353 1 555 0142",
    email: "hello@freedomtravel.ie",
    licence: "Licensed by the Commission for Aviation Regulation. Demo licence TA 0000.",
  },
  solo: {
    id: "solo",
    name: "Solo Travel",
    short: "Solo",
    site: "solotravel.ie",
    logo: "/brand/solo-travel.png",
    color: "#7a2bd6",
    tagline: "Open your world, with company when you want it",
    phone: "+353 1 555 0177",
    email: "hello@solotravel.ie",
    licence: "Licensed by the Commission for Aviation Regulation. Demo licence TA 0000.",
  },
};

export const STAFF: Staff[] = [
  { id: "ciara", name: "Ciara Mooney", role: "Managing Director", brand: "both", dept: "management" },
  { id: "deirdre", name: "Deirdre Walsh", role: "Operations Manager", brand: "both", dept: "ops" },
  { id: "niamh", name: "Niamh Kelly", role: "Senior Travel Consultant", brand: "freedom", dept: "sales" },
  { id: "conor", name: "Conor Byrne", role: "Cruise Specialist", brand: "freedom", dept: "sales" },
  { id: "aisling", name: "Aisling Doyle", role: "Travel Consultant, honeymoons and luxury", brand: "freedom", dept: "sales" },
  { id: "roisin", name: "Róisín Gallagher", role: "Solo Travel Lead", brand: "solo", dept: "sales" },
  { id: "eoin", name: "Eoin Fitzgerald", role: "Travel Consultant, sun and city", brand: "freedom", dept: "sales" },
  { id: "sinead", name: "Sinéad Lynch", role: "Travel Consultant, worldwide", brand: "freedom", dept: "sales" },
  { id: "padraig", name: "Pádraig Healy", role: "Groups and Escorted Tours", brand: "solo", dept: "ops" },
  { id: "orla", name: "Orla Quinn", role: "Operations Coordinator, documents", brand: "both", dept: "ops" },
  { id: "ciaran", name: "Ciarán McCarthy", role: "Operations Coordinator, ticketing", brand: "both", dept: "ops" },
  { id: "meabh", name: "Méabh Kavanagh", role: "Accounts and Payments", brand: "both", dept: "accounts" },
  { id: "darragh", name: "Darragh Nolan", role: "Marketing and Social", brand: "both", dept: "marketing" },
  { id: "clodagh", name: "Clodagh Ryan", role: "Customer Care", brand: "freedom", dept: "sales" },
  { id: "fiona", name: "Fiona Moran", role: "Travel Consultant", brand: "solo", dept: "sales" },
  { id: "tomas", name: "Tomás Kinsella", role: "Tour Leader", brand: "solo", dept: "ops" },
];
export const staffName = (id: string) => STAFF.find((s) => s.id === id)?.name || id;
export const CONSULTANTS = STAFF.filter((s) => s.dept === "sales");

export type Supplier = { id: string; name: string; kind: string; relation: "Illustrative option" | "Proposed connection"; note: string };
export const SUPPLIERS: Supplier[] = [
  { id: "hotelbeds", name: "Hotelbeds", kind: "Bedbank", relation: "Illustrative option", note: "Largest hotel range, strong in Southern Europe" },
  { id: "webbeds", name: "WebBeds", kind: "Bedbank", relation: "Illustrative option", note: "Good city rates, frequent non-refundable deals" },
  { id: "ratehawk", name: "RateHawk", kind: "Bedbank", relation: "Illustrative option", note: "Competitive on boutique and independent hotels" },
  { id: "expedia", name: "Expedia TAAP", kind: "Bedbank", relation: "Illustrative option", note: "Wide US and long-haul coverage" },
  { id: "msc", name: "MSC Cruises", kind: "Cruise line", relation: "Illustrative option", note: "Mediterranean and Northern Europe" },
  { id: "rccl", name: "Royal Caribbean", kind: "Cruise line", relation: "Illustrative option", note: "Caribbean, Mediterranean" },
  { id: "celebrity", name: "Celebrity Cruises", kind: "Cruise line", relation: "Illustrative option", note: "Premium Mediterranean and Greek Isles" },
  { id: "aerlingus", name: "Aer Lingus", kind: "Airline", relation: "Illustrative option", note: "Dublin, Cork and Shannon departures" },
  { id: "ryanair", name: "Ryanair", kind: "Airline", relation: "Illustrative option", note: "European point to point" },
  { id: "emirates", name: "Emirates", kind: "Airline", relation: "Illustrative option", note: "Long haul via Dubai" },
  { id: "trenitalia", name: "Trenitalia", kind: "Rail", relation: "Proposed connection", note: "Frecciarossa high-speed services" },
  { id: "hoppa", name: "Hoppa", kind: "Transfers", relation: "Illustrative option", note: "Shared and private transfers" },
  { id: "holidaytaxis", name: "Holiday Taxis", kind: "Transfers", relation: "Illustrative option", note: "Private transfers worldwide" },
  { id: "viator", name: "Viator", kind: "Excursions", relation: "Illustrative option", note: "Tours and skip-the-line tickets" },
  { id: "blue", name: "Blue Insurances", kind: "Insurance", relation: "Illustrative option", note: "Single trip and annual cover" },
];
export const BEDBANKS = ["Hotelbeds", "WebBeds", "RateHawk", "Expedia TAAP"];

/* ── places ───────────────────────────────────────────────────────────── */
export const CITY_AT: Record<string, [number, number]> = {
  Dublin: [53.4264, -6.2499],
  Rome: [41.9028, 12.4964],
  Naples: [40.8518, 14.2681],
  Barcelona: [41.3874, 2.1686],
  Palermo: [38.1157, 13.3615],
  Palma: [39.5696, 2.6502],
  Marseille: [43.2965, 5.3698],
  Washington: [38.9072, -77.0369],
  Hyattsville: [38.9559, -76.9455],
  Sarandë: [39.8756, 20.0053],
  Ksamil: [39.7686, 20.0004],
  Puglia: [40.9947, 17.2186],
  Taormina: [37.8516, 15.2853],
  Lipari: [38.4675, 14.954],
  Algarve: [37.0194, -7.9304],
  Lisbon: [38.7223, -9.1393],
  Dubrovnik: [42.6507, 18.0944],
  Santorini: [36.3932, 25.4615],
  Tenerife: [28.2916, -16.6291],
  Como: [45.8081, 9.0852],
  Maldives: [3.2028, 73.2207],
  "New York": [40.7128, -74.006],
  Split: [43.5081, 16.4402],
  Hanoi: [21.0278, 105.8342],
  Valletta: [35.8989, 14.5146],
  Genoa: [44.4056, 8.9463],
  Civitavecchia: [42.0924, 11.7958],
  Athens: [37.9838, 23.7275],
  Bergen: [60.3913, 5.3221],
  Miami: [25.7617, -80.1918],
  Vienna: [48.2082, 16.3738],
};

/* ── properties ───────────────────────────────────────────────────────── */
type PSeed = [id: string, name: string, city: string, country: string, address: string, stars: number, style: string, photo: string, nightly: number, features: string[]];
const P: PSeed[] = [
  ["artemide", "Hotel Artemide", "Rome", "Italy", "Via Nazionale 22, 00184 Rome", 4, "City, historic", "rome", 230, ["Rooftop restaurant", "5 min walk to Termini", "Spa"]],
  ["quirinale", "Palazzo Quirinale Suites", "Rome", "Italy", "Via del Viminale 14, 00184 Rome", 4, "Boutique", "trevi", 245, ["12 rooms", "Breakfast terrace"]],
  ["navona", "Albergo Piazza Navona", "Rome", "Italy", "Corso del Rinascimento 51, 00186 Rome", 3, "City", "rome", 185, ["Central", "Family rooms"]],
  ["trastevere", "Casa Trastevere", "Rome", "Italy", "Via della Lungaretta 108, 00153 Rome", 3, "Boutique", "trevi", 170, ["Quiet courtyard"]],
  ["santalucia", "Grand Hotel Lungomare", "Naples", "Italy", "Via Partenope 46, 80121 Naples", 5, "Seafront", "naples", 210, ["Bay of Naples views", "Near cruise terminal"]],
  ["chiaia", "Palazzo Chiaia Boutique", "Naples", "Italy", "Via Chiaia 216, 80121 Naples", 4, "Boutique", "naples", 175, ["Historic palazzo"]],
  ["vomero", "Hotel Vomero Belvedere", "Naples", "Italy", "Via Cimarosa 29, 80127 Naples", 3, "City", "amalfi", 130, ["Funicular nearby"]],
  ["catalonia", "Hotel Catalonia Ramblas", "Barcelona", "Spain", "Carrer de Pelai 28, 08001 Barcelona", 4, "City", "barcelona", 260, ["Rooftop pool", "Plaça de Catalunya"]],
  ["gothic", "Casa Gòtic Boutique", "Barcelona", "Spain", "Carrer del Bisbe 6, 08002 Barcelona", 4, "Boutique", "barcelona", 240, ["Gothic Quarter"]],
  ["barceloneta", "Hotel Mar Barceloneta", "Barcelona", "Spain", "Passeig de Joan de Borbó 41, 08003 Barcelona", 4, "Beachfront", "barcelona", 275, ["Beach 2 min", "Terrace"]],
  ["eixample", "Eixample Modernista", "Barcelona", "Spain", "Carrer d'Aragó 271, 08007 Barcelona", 3, "City", "barcelona", 190, ["Near Passeig de Gràcia"]],
  ["wyndham-dc", "Wyndham Garden Washington DC Area", "Hyattsville", "United States", "4095 Powder Mill Road, Hyattsville, MD 20705", 3, "City", "washington", 160, ["Free parking", "Metro shuttle"]],
  ["wyndham-north", "Wyndham Garden Washington North", "Washington", "United States", "8727 Colesville Road, Silver Spring, MD 20910", 3, "City", "washington", 155, ["Near Silver Spring Metro"]],
  ["capitol", "Capitol Hill Townhouse Hotel", "Washington", "United States", "415 New Jersey Ave NW, Washington DC 20001", 4, "City", "washington", 240, ["Walk to the Capitol"]],
  ["ksamil-bay", "Ksamil Bay Boutique", "Ksamil", "Albania", "Rruga Ksamil, 9707 Ksamil", 4, "Beachfront, boutique", "ksamil", 125, ["14 rooms", "Private beach"]],
  ["saranda-lungo", "Hotel Lungomare Sarandë", "Sarandë", "Albania", "Rruga Butrinti 12, 9701 Sarandë", 4, "Seafront", "saranda", 110, ["Promenade", "Sea-view balconies"]],
  ["himare", "Himarë Olive Grove", "Sarandë", "Albania", "Livadh Beach Road, 9426 Himarë", 4, "Boutique", "ksamil", 140, ["Adults only", "Olive grove"]],
  ["polignano", "Masseria Polignano", "Puglia", "Italy", "Contrada San Vito 12, 70044 Polignano a Mare", 4, "Boutique", "puglia", 195, ["Converted farmhouse", "Pool"]],
  ["trulli", "Trulli Alberobello Rooms", "Puglia", "Italy", "Via Monte Nero 7, 70011 Alberobello", 3, "Boutique", "alberobello", 150, ["Sleep in a trullo"]],
  ["monopoli", "Monopoli Harbour Hotel", "Puglia", "Italy", "Via Porto 18, 70043 Monopoli", 4, "Seafront", "puglia", 170, ["Old town harbour"]],
  ["taormina", "Villa Taormina Belvedere", "Taormina", "Italy", "Via Pirandello 23, 98039 Taormina", 4, "Boutique", "sicily", 220, ["Etna views"]],
  ["lipari", "Hotel Eolie Lipari", "Lipari", "Italy", "Via Marina Garibaldi 3, 98055 Lipari", 3, "Seafront", "aeolian", 140, ["Ferry port 3 min"]],
  ["palermo-q", "Palazzo Quattro Canti", "Palermo", "Italy", "Via Maqueda 152, 90133 Palermo", 4, "City", "palermo", 160, ["Historic centre"]],
  ["marinha", "Casa Marinha Beach House", "Algarve", "Portugal", "Praia da Marinha, 8400-407 Lagoa", 4, "Beachfront, boutique", "algarve", 180, ["11 rooms", "Cliff-top"]],
  ["lagos", "Lagos Bay Resort", "Algarve", "Portugal", "Avenida dos Descobrimentos 90, 8600-645 Lagos", 4, "Resort", "algarve", 160, ["Family pool"]],
  ["albufeira", "Albufeira Old Town Suites", "Algarve", "Portugal", "Rua Cândido dos Reis 8, 8200-150 Albufeira", 3, "City", "algarve", 120, ["Near beach"]],
  ["alfama", "Alfama Patio Hotel", "Lisbon", "Portugal", "Rua das Escolas Gerais 3, 1100-218 Lisbon", 4, "Boutique", "lisbon", 175, ["Tram 28 outside"]],
  ["chiado", "Chiado Grand", "Lisbon", "Portugal", "Rua Garrett 19, 1200-203 Lisbon", 5, "City", "lisbon", 260, ["Rooftop bar"]],
  ["dubrovnik-ow", "Villa Old Town Dubrovnik", "Dubrovnik", "Croatia", "Ulica od Puča 9, 20000 Dubrovnik", 4, "Boutique", "dubrovnik", 230, ["Inside the walls"]],
  ["lapad", "Lapad Bay Hotel", "Dubrovnik", "Croatia", "Kardinala Stepinca 21, 20000 Dubrovnik", 4, "Resort", "croatia-split", 190, ["Beach and pool"]],
  ["oia", "Oia Caldera Suites", "Santorini", "Greece", "Oia 847 02, Santorini", 5, "Luxury, honeymoon", "santorini", 420, ["Plunge pools", "Sunset views"]],
  ["fira", "Fira Cliff Houses", "Santorini", "Greece", "Fira 847 00, Santorini", 4, "Boutique", "santorini", 260, ["Cave suites"]],
  ["gigantes", "Los Gigantes Ocean Resort", "Tenerife", "Spain", "Avenida Marítima 14, 38683 Los Gigantes", 4, "Resort", "tenerife", 150, ["All inclusive option"]],
  ["teide", "Costa Adeje Gardens", "Tenerife", "Spain", "Calle Londres 4, 38660 Costa Adeje", 4, "Resort", "tenerife", 165, ["Kids club"]],
  ["palma-old", "Palma Old Town Palace", "Palma", "Spain", "Carrer de Sant Feliu 6, 07012 Palma", 5, "Boutique", "palma", 290, ["Courtyard pool"]],
  ["deia", "Deià Hillside Hotel", "Palma", "Spain", "Carrer Arxiduc 7, 07179 Deià", 4, "Boutique", "palma", 250, ["Mountain village"]],
  ["bellagio", "Villa Bellagio Lago", "Como", "Italy", "Via Garibaldi 30, 22021 Bellagio", 4, "Lakeside", "lakecomo", 280, ["Lake terrace"]],
  ["varenna", "Varenna Lakefront Rooms", "Como", "Italy", "Contrada del Porto 4, 23829 Varenna", 3, "Lakeside", "lakecomo", 190, ["Ferry pier"]],
  ["maldives-w", "Baa Atoll Water Villas", "Maldives", "Maldives", "Baa Atoll 06090, Maldives", 5, "Luxury, honeymoon", "maldives", 690, ["Overwater villas", "Seaplane transfer"]],
  ["ny-midtown", "Midtown Park Hotel", "New York", "United States", "151 West 54th Street, New York, NY 10019", 4, "City", "newyork", 320, ["Near Central Park"]],
];

const OFFER_TEMPLATES = [
  { supplier: "Hotelbeds", f: 1.0 },
  { supplier: "WebBeds", f: 1.065 },
  { supplier: "RateHawk", f: 1.12 },
  { supplier: "Expedia TAAP", f: 1.19 },
];
const FREE_CANCEL = "Free cancellation until 7 days before arrival";

function offersFor(id: string, nightly: number, nights: number): Offer[] {
  const room = "Deluxe double, city or sea view";
  // The two properties the demo stories turn on carry their exact rates.
  if (id === "artemide")
    return [
      { supplier: "Hotelbeds", room: "Deluxe double", board: "Bed and breakfast", cancel: FREE_CANCEL, refundable: true, taxes: "City tax paid locally, €6 pp per night", net: 690, available: 4, equivalent: true },
      { supplier: "WebBeds", room: "Deluxe double", board: "Bed and breakfast", cancel: FREE_CANCEL, refundable: true, taxes: "City tax paid locally, €6 pp per night", net: 735, available: 2, equivalent: true },
      { supplier: "RateHawk", room: "Deluxe double", board: "Bed and breakfast", cancel: FREE_CANCEL, refundable: true, taxes: "City tax paid locally, €6 pp per night", net: 810, available: 3, equivalent: true },
      { supplier: "Expedia TAAP", room: "Deluxe double", board: "Bed and breakfast", cancel: FREE_CANCEL, refundable: true, taxes: "City tax paid locally, €6 pp per night", net: 895, available: 5, equivalent: true },
      { supplier: "WebBeds", room: "Deluxe double", board: "Bed and breakfast", cancel: "Non-refundable", refundable: false, taxes: "City tax paid locally, €6 pp per night", net: 640, available: 1, equivalent: false },
      { supplier: "RateHawk", room: "Classic double, interior", board: "Room only", cancel: FREE_CANCEL, refundable: true, taxes: "City tax paid locally, €6 pp per night", net: 598, available: 6, equivalent: false },
    ];
  if (id === "catalonia")
    return [
      { supplier: "WebBeds", room: "Superior double", board: "Bed and breakfast", cancel: "Free cancellation until 14 days before arrival", refundable: true, taxes: "Catalan tourist tax included", net: 780, available: 3, equivalent: true },
      { supplier: "RateHawk", room: "Superior double", board: "Bed and breakfast", cancel: "Free cancellation until 14 days before arrival", refundable: true, taxes: "Catalan tourist tax included", net: 705, available: 2, equivalent: true },
      { supplier: "Hotelbeds", room: "Superior double", board: "Bed and breakfast", cancel: "Free cancellation until 14 days before arrival", refundable: true, taxes: "Catalan tourist tax included", net: 742, available: 4, equivalent: true },
      { supplier: "Expedia TAAP", room: "Superior double", board: "Bed and breakfast", cancel: "Free cancellation until 14 days before arrival", refundable: true, taxes: "Catalan tourist tax included", net: 836, available: 6, equivalent: true },
      { supplier: "Hotelbeds", room: "Superior double", board: "Bed and breakfast", cancel: "Non-refundable", refundable: false, taxes: "Catalan tourist tax included", net: 655, available: 2, equivalent: false },
    ];
  const r = mulberry([...id].reduce((t, c) => t + c.charCodeAt(0), 7));
  const base = nightly * nights;
  const order = [...OFFER_TEMPLATES].sort(() => r() - 0.5).slice(0, 3 + Math.floor(r() * 2));
  const out: Offer[] = order.map((o, i) => ({
    supplier: o.supplier,
    room,
    board: "Bed and breakfast",
    cancel: FREE_CANCEL,
    refundable: true,
    taxes: "Local taxes paid at the hotel",
    net: Math.round((base * (0.96 + i * 0.055 + r() * 0.03)) / 5) * 5,
    available: 1 + Math.floor(r() * 6),
    equivalent: true,
  }));
  out.push({ ...out[0], supplier: order[order.length - 1].supplier, cancel: "Non-refundable", refundable: false, net: Math.round((base * 0.88) / 5) * 5, available: 1, equivalent: false });
  return out;
}

export const PROPERTIES: Property[] = P.map(([id, name, city, country, address, stars, style, ph, nightly, features], i) => {
  const nights = id === "artemide" || id === "catalonia" ? 3 : id === "santalucia" ? 2 : 3;
  const r = mulberry(i + 11);
  const c = CITY_AT[city] || [0, 0];
  return {
    id,
    name,
    city,
    country,
    address,
    stars,
    style,
    photo: photo(ph),
    rating: Math.round((8 + r() * 1.6) * 10) / 10,
    nights,
    checkIn: id === "artemide" ? "2027-06-04" : id === "catalonia" ? "2027-06-14" : id === "santalucia" ? "2027-06-07" : "2027-06-04",
    at: [c[0] + (r() - 0.5) * 0.02, c[1] + (r() - 0.5) * 0.02],
    features,
    offers: id === "santalucia"
      ? [
          { supplier: "Hotelbeds", room: "Sea-view double", board: "Bed and breakfast", cancel: FREE_CANCEL, refundable: true, taxes: "City tax paid locally", net: 420, available: 2, equivalent: true },
          { supplier: "RateHawk", room: "Sea-view double", board: "Bed and breakfast", cancel: FREE_CANCEL, refundable: true, taxes: "City tax paid locally", net: 455, available: 3, equivalent: true },
          { supplier: "Expedia TAAP", room: "Sea-view double", board: "Bed and breakfast", cancel: FREE_CANCEL, refundable: true, taxes: "City tax paid locally", net: 498, available: 4, equivalent: true },
          { supplier: "WebBeds", room: "Classic double, city view", board: "Room only", cancel: "Non-refundable", refundable: false, taxes: "City tax paid locally", net: 352, available: 2, equivalent: false },
        ]
      : offersFor(id, nightly, nights),
  };
});
export const propertyById = (id?: string) => PROPERTIES.find((p) => p.id === id);

/* ── cruises ──────────────────────────────────────────────────────────── */
const port = (day: number, p: string, arrive: string, depart: string) => ({ day, port: p, arrive, depart, at: CITY_AT[p.split(" ")[0]] || CITY_AT[p] || [0, 0] as [number, number] });

export const CRUISES: Cruise[] = [
  {
    id: "msc-seaview-0609",
    line: "MSC Cruises",
    ship: "MSC Seaview",
    name: "Western Mediterranean, Naples to Barcelona",
    region: "Mediterranean",
    from: "Naples",
    to: "Barcelona",
    start: "2027-06-09",
    nights: 5,
    ports: [port(1, "Naples", "", "18:00"), port(2, "Palermo", "08:00", "17:00"), port(3, "Valletta", "08:00", "18:00"), port(4, "At sea", "", ""), port(5, "Marseille", "09:00", "18:00"), port(6, "Barcelona", "07:00", "")],
    cabins: [
      { type: "Inside", pp: 845, soloSupp: 0.8, left: 14 },
      { type: "Ocean view", pp: 1045, soloSupp: 0.8, left: 9 },
      { type: "Balcony", pp: 1325, soloSupp: 0.9, left: 6 },
      { type: "Yacht Club suite", pp: 2890, soloSupp: 1, left: 2 },
    ],
    inclusions: ["All meals in main restaurants and buffet", "Easy drinks package", "Port taxes", "Entertainment"],
    photo: photo("cruise-ship"),
    content: "MSC Seaview has a waterfront promenade close to the sea, a glass-floored bridge and five pools. A good ship for first-time cruisers who want space outdoors.",
    supplier: "MSC Cruises",
  },
  {
    id: "msc-world-0612",
    line: "MSC Cruises",
    ship: "MSC World Europa",
    name: "Western Mediterranean from Barcelona",
    region: "Mediterranean",
    from: "Barcelona",
    to: "Barcelona",
    start: "2027-06-12",
    nights: 7,
    ports: [port(1, "Barcelona", "", "18:00"), port(2, "Marseille", "08:00", "17:00"), port(3, "Genoa", "08:00", "18:00"), port(4, "Naples", "08:00", "17:00"), port(5, "Palermo", "09:00", "18:00"), port(6, "Valletta", "08:00", "17:00"), port(7, "At sea", "", ""), port(8, "Barcelona", "07:00", "")],
    cabins: [
      { type: "Inside", pp: 1090, soloSupp: 0.8, left: 20 },
      { type: "Balcony", pp: 1590, soloSupp: 0.9, left: 11 },
      { type: "Yacht Club suite", pp: 3490, soloSupp: 1, left: 3 },
    ],
    inclusions: ["All meals", "Port taxes", "Kids club"],
    photo: photo("cruise-pool"),
    content: "LNG-powered ship with a six-deck promenade and 13 dining venues.",
    supplier: "MSC Cruises",
  },
  {
    id: "celebrity-greek-0905",
    line: "Celebrity Cruises",
    ship: "Celebrity Apex",
    name: "Greek Isles from Athens",
    region: "Mediterranean",
    from: "Athens",
    to: "Athens",
    start: "2027-09-05",
    nights: 7,
    ports: [port(1, "Athens", "", "17:00"), port(2, "Santorini", "08:00", "18:00"), port(3, "Athens", "", "")],
    cabins: [
      { type: "Inside", pp: 1280, soloSupp: 1, left: 8 },
      { type: "Infinite veranda", pp: 1890, soloSupp: 1, left: 10 },
    ],
    inclusions: ["Classic drinks package", "Wi-Fi", "Tips included"],
    photo: photo("santorini"),
    content: "Modern premium ship. Infinite veranda cabins turn the balcony into part of the room.",
    supplier: "Celebrity Cruises",
  },
  {
    id: "rccl-carib-1120",
    line: "Royal Caribbean",
    ship: "Utopia of the Seas",
    name: "Bahamas from Miami",
    region: "Caribbean",
    from: "Miami",
    to: "Miami",
    start: "2027-11-20",
    nights: 4,
    ports: [port(1, "Miami", "", "16:00"), port(2, "At sea", "", ""), port(3, "Miami", "07:00", "")],
    cabins: [
      { type: "Inside", pp: 720, soloSupp: 1, left: 30 },
      { type: "Balcony", pp: 1060, soloSupp: 1, left: 14 },
    ],
    inclusions: ["Main dining", "Port taxes"],
    photo: photo("cruise-pool"),
    content: "Short break cruise with Perfect Day at CocoCay. Pairs well with a Florida stay.",
    supplier: "Royal Caribbean",
  },
  {
    id: "msc-fjords-0701",
    line: "MSC Cruises",
    ship: "MSC Euribia",
    name: "Norwegian Fjords from Kiel",
    region: "Northern Europe",
    from: "Kiel",
    to: "Kiel",
    start: "2027-07-01",
    nights: 7,
    ports: [port(1, "Bergen", "08:00", "17:00")],
    cabins: [
      { type: "Inside", pp: 990, soloSupp: 0.8, left: 12 },
      { type: "Balcony", pp: 1490, soloSupp: 0.9, left: 7 },
    ],
    inclusions: ["All meals", "Port taxes"],
    photo: photo("iceland"),
    content: "Geirangerfjord, Hellesylt and Bergen. Fjord scenery from the top deck.",
    supplier: "MSC Cruises",
  },
  {
    id: "celebrity-med-1004",
    line: "Celebrity Cruises",
    ship: "Celebrity Beyond",
    name: "Italy, Malta and Spain from Civitavecchia",
    region: "Mediterranean",
    from: "Civitavecchia",
    to: "Barcelona",
    start: "2027-10-04",
    nights: 9,
    ports: [port(1, "Civitavecchia", "", "17:00"), port(2, "Naples", "07:00", "18:00"), port(3, "Valletta", "08:00", "17:00"), port(4, "Palma", "09:00", "18:00"), port(5, "Barcelona", "06:00", "")],
    cabins: [
      { type: "Veranda", pp: 2190, soloSupp: 1, left: 9 },
      { type: "Concierge class", pp: 2690, soloSupp: 1, left: 4 },
    ],
    inclusions: ["Drinks package", "Wi-Fi", "Tips"],
    photo: photo("civitavecchia"),
    content: "Rooftop garden and a magic carpet platform that moves up the side of the ship.",
    supplier: "Celebrity Cruises",
  },
  {
    id: "msc-canaries-1102",
    line: "MSC Cruises",
    ship: "MSC Virtuosa",
    name: "Canary Islands and Madeira",
    region: "Atlantic",
    from: "Tenerife",
    to: "Tenerife",
    start: "2027-11-02",
    nights: 7,
    ports: [port(1, "Tenerife", "", "18:00"), port(2, "Lisbon", "08:00", "17:00")],
    cabins: [
      { type: "Inside", pp: 699, soloSupp: 0.6, left: 18 },
      { type: "Balcony", pp: 1099, soloSupp: 0.8, left: 9 },
    ],
    inclusions: ["All meals", "Port taxes"],
    photo: photo("tenerife"),
    content: "Winter sun cruise. Solo supplement reduced on inside cabins for selected dates.",
    supplier: "MSC Cruises",
  },
  {
    id: "rccl-med-0520",
    line: "Royal Caribbean",
    ship: "Odyssey of the Seas",
    name: "Greek Isles and Croatia from Rome",
    region: "Mediterranean",
    from: "Civitavecchia",
    to: "Civitavecchia",
    start: "2027-05-20",
    nights: 8,
    ports: [port(1, "Civitavecchia", "", "18:00"), port(2, "Naples", "07:00", "19:00"), port(3, "Dubrovnik", "08:00", "17:00"), port(4, "Santorini", "07:00", "16:00"), port(5, "Civitavecchia", "06:00", "")],
    cabins: [
      { type: "Inside", pp: 1190, soloSupp: 1, left: 16 },
      { type: "Balcony", pp: 1690, soloSupp: 1, left: 8 },
    ],
    inclusions: ["Main dining", "Port taxes"],
    photo: photo("dubrovnik"),
    content: "North Star observation capsule and skydiving simulator on board.",
    supplier: "Royal Caribbean",
  },
  {
    id: "msc-east-med-0915",
    line: "MSC Cruises",
    ship: "MSC Musica",
    name: "Adriatic and Greece from Venice area",
    region: "Mediterranean",
    from: "Split",
    to: "Split",
    start: "2027-09-15",
    nights: 7,
    ports: [port(1, "Split", "", "17:00"), port(2, "Dubrovnik", "08:00", "17:00"), port(3, "Athens", "08:00", "18:00"), port(4, "Split", "07:00", "")],
    cabins: [
      { type: "Inside", pp: 780, soloSupp: 0.5, left: 9 },
      { type: "Balcony", pp: 1180, soloSupp: 0.8, left: 6 },
    ],
    inclusions: ["All meals", "Port taxes"],
    photo: photo("croatia-split"),
    content: "Classic ship on a port-intensive route. Solo inside cabins at half supplement.",
    supplier: "MSC Cruises",
  },
  {
    id: "celebrity-iceland-0610",
    line: "Celebrity Cruises",
    ship: "Celebrity Silhouette",
    name: "Iceland and Norway",
    region: "Northern Europe",
    from: "Bergen",
    to: "Bergen",
    start: "2027-06-10",
    nights: 12,
    ports: [port(1, "Bergen", "", "17:00")],
    cabins: [{ type: "Veranda", pp: 2790, soloSupp: 1, left: 7 }],
    inclusions: ["Drinks package", "Wi-Fi"],
    photo: photo("iceland"),
    content: "Reykjavík, Akureyri and the Norwegian fjords.",
    supplier: "Celebrity Cruises",
  },
  {
    id: "msc-west-0619",
    line: "MSC Cruises",
    ship: "MSC Grandiosa",
    name: "Western Mediterranean from Genoa",
    region: "Mediterranean",
    from: "Genoa",
    to: "Genoa",
    start: "2027-06-19",
    nights: 7,
    ports: [port(1, "Genoa", "", "17:00"), port(2, "Naples", "08:00", "18:00"), port(3, "Palermo", "08:00", "17:00"), port(4, "Barcelona", "08:00", "18:00"), port(5, "Marseille", "08:00", "17:00"), port(6, "Genoa", "07:00", "")],
    cabins: [
      { type: "Inside", pp: 930, soloSupp: 0.8, left: 12 },
      { type: "Balcony", pp: 1390, soloSupp: 0.9, left: 8 },
    ],
    inclusions: ["All meals", "Port taxes"],
    photo: photo("genoa"),
    content: "Galleria with an LED sky dome, family friendly.",
    supplier: "MSC Cruises",
  },
  {
    id: "celebrity-alaska-0805",
    line: "Celebrity Cruises",
    ship: "Celebrity Edge",
    name: "Canary Islands from Southampton",
    region: "Atlantic",
    from: "Lisbon",
    to: "Lisbon",
    start: "2027-08-05",
    nights: 10,
    ports: [port(1, "Lisbon", "", "17:00"), port(2, "Tenerife", "08:00", "18:00"), port(3, "Lisbon", "07:00", "")],
    cabins: [{ type: "Infinite veranda", pp: 2390, soloSupp: 1, left: 10 }],
    inclusions: ["Drinks package", "Wi-Fi", "Tips"],
    photo: photo("lisbon"),
    content: "Lisbon round trip with Madeira and the Canaries.",
    supplier: "Celebrity Cruises",
  },
];
export const cruiseById = (id?: string) => CRUISES.find((c) => c.id === id);

/* ── Solo Travel escorted group departures ─────────────────────────────── */
export const GROUPS: GroupDeparture[] = [
  {
    id: "sicily",
    name: "Sicily and the Aeolian Islands",
    dest: "Sicily, Italy",
    nights: 9,
    photo: photo("aeolian"),
    blurb: "Palermo, Cefalù, Taormina and three nights on Lipari, escorted from Dublin by a Solo Travel leader. No single supplement on any date.",
    highlights: ["Boat day to Stromboli and Vulcano", "Etna and wine tasting", "Palermo street food walk", "Welcome dinner and farewell dinner"],
    dates: [
      { id: "sicily-0412", start: "2027-04-12", end: "2027-04-21", capacity: 24, booked: 22, price: 2195, singleSupp: 0, leader: "Tomás Kinsella" },
      { id: "sicily-0517", start: "2027-05-17", end: "2027-05-26", capacity: 24, booked: 19, price: 2295, singleSupp: 0, leader: "Tomás Kinsella" },
      { id: "sicily-0913", start: "2027-09-13", end: "2027-09-22", capacity: 24, booked: 12, price: 2345, singleSupp: 0, leader: "Tomás Kinsella" },
      { id: "sicily-1004", start: "2027-10-04", end: "2027-10-13", capacity: 24, booked: 24, price: 2245, singleSupp: 0, leader: "Pádraig Healy" },
    ],
    manifest: {},
  },
  {
    id: "vietnam",
    name: "Highlights of Vietnam",
    dest: "Vietnam",
    nights: 14,
    photo: photo("thailand"),
    blurb: "Hanoi, Ha Long Bay, Hoi An and Ho Chi Minh City with internal flights and a local guide throughout.",
    highlights: ["Overnight on Ha Long Bay", "Hoi An cooking class", "Mekong Delta"],
    dates: [
      { id: "vietnam-0301", start: "2027-03-01", end: "2027-03-15", capacity: 20, booked: 17, price: 3695, singleSupp: 0, leader: "Pádraig Healy" },
      { id: "vietnam-1101", start: "2027-11-01", end: "2027-11-15", capacity: 20, booked: 6, price: 3795, singleSupp: 0, leader: "Tomás Kinsella" },
    ],
    manifest: {},
  },
  {
    id: "croatia",
    name: "Croatian coast and islands",
    dest: "Croatia",
    nights: 8,
    photo: photo("croatia-split"),
    blurb: "Split, Hvar and Dubrovnik by catamaran. Small group, maximum 18.",
    highlights: ["Hvar old town", "Krka waterfalls", "Dubrovnik walls at sunset"],
    dates: [
      { id: "croatia-0607", start: "2027-06-07", end: "2027-06-15", capacity: 18, booked: 11, price: 1995, singleSupp: 0, leader: "Tomás Kinsella" },
      { id: "croatia-0906", start: "2027-09-06", end: "2027-09-14", capacity: 18, booked: 7, price: 1945, singleSupp: 0, leader: "Pádraig Healy" },
    ],
    manifest: {},
  },
  {
    id: "albania",
    name: "Albania: the Riviera and Butrint",
    dest: "Albania",
    nights: 7,
    photo: photo("ksamil"),
    blurb: "Tirana, Berat, Gjirokastër and four nights on the Riviera at Ksamil. New for 2027.",
    highlights: ["Butrint National Park", "Blue Eye spring", "Boat trip along the Riviera"],
    dates: [
      { id: "albania-0920", start: "2027-09-20", end: "2027-09-27", capacity: 20, booked: 4, price: 1695, singleSupp: 0, leader: "Tomás Kinsella" },
    ],
    manifest: {},
  },
];

/* Fictional traveller names for the group manifests. The last three places on each
   date are left as "booked in Vertical", the way a real manifest fills in. */
const MANIFEST_POOL = [
  "Bernadette Walsh", "Noreen Fitzgerald", "Gerry Coughlan", "Maura Lynch", "Philomena Daly", "Tom Hegarty", "Kathleen Burke", "Breda O'Shea",
  "Mary Carmody", "Liam Furlong", "Anne Marie Nolan", "Peggy Cronin", "Joan Mulcahy", "Declan Ruane", "Rita Geraghty", "Sheila Prendergast",
  "Frank Molloy", "Eileen Kavanagh", "Bríd Ní Mhurchú", "Colette Tierney", "Hugh Mac Lochlainn", "Dympna Corcoran", "Patricia Doyle", "Ursula Kehoe",
  "Marian Costello", "Jim Brophy", "Teresa Hanley", "Carmel Keogh", "Vincent Tully", "Imelda Dunphy", "Úna Moriarty", "Eamon Grehan",
  "Phil Carey", "Maeve Lenihan", "Nuala Garvey", "Seán Kirwan", "Josephine Foley", "Assumpta Ryan", "Gráinne Hickey", "Ger Madden", "Ita Morrissey",
];
const fillManifests = (gs: GroupDeparture[]) =>
  gs.forEach((g, gi) =>
    g.dates.forEach((d, di) => {
      g.manifest[d.id] = Array.from({ length: Math.max(0, d.booked - 3) }, (_, k) => MANIFEST_POOL[(k * 7 + gi * 11 + di * 5) % MANIFEST_POOL.length]);
    }),
  );

fillManifests(GROUPS);

/* ── search catalogues for the other component types ──────────────────── */
export type FlightOpt = { id: string; airline: string; code: string; from: string; to: string; dep: string; arr: string; date: string; fare: number; bag: string; stops: string; cabin: string };
export const FLIGHTS: FlightOpt[] = [
  { id: "f1", airline: "Aer Lingus", code: "EI 404", from: "DUB", to: "FCO", dep: "07:35", arr: "11:25", date: "2027-06-04", fare: 430, bag: "1 x 23kg each", stops: "Direct", cabin: "Economy" },
  { id: "f2", airline: "Ryanair", code: "FR 9416", from: "DUB", to: "FCO", dep: "06:25", arr: "10:10", date: "2027-06-04", fare: 318, bag: "1 x 20kg each", stops: "Direct", cabin: "Economy" },
  { id: "f3", airline: "Aer Lingus", code: "EI 404", from: "DUB", to: "FCO", dep: "07:35", arr: "11:25", date: "2027-06-04", fare: 1240, bag: "2 x 32kg each", stops: "Direct", cabin: "Business" },
  { id: "f4", airline: "Aer Lingus", code: "EI 567", from: "BCN", to: "DUB", dep: "16:50", arr: "18:25", date: "2027-06-17", fare: 390, bag: "1 x 23kg each", stops: "Direct", cabin: "Economy" },
  { id: "f5", airline: "Ryanair", code: "FR 6397", from: "BCN", to: "DUB", dep: "21:15", arr: "22:50", date: "2027-06-17", fare: 286, bag: "1 x 20kg each", stops: "Direct", cabin: "Economy" },
  { id: "f6", airline: "Aer Lingus", code: "EI 117", from: "DUB", to: "IAD", dep: "11:10", arr: "13:40", date: "", fare: 1380, bag: "1 x 23kg each", stops: "Direct", cabin: "Economy" },
];
export type RailOpt = { id: string; operator: string; train: string; from: string; to: string; dep: string; arr: string; date: string; fare: number; cls: string };
export const RAIL: RailOpt[] = [
  { id: "r1", operator: "Trenitalia", train: "Frecciarossa 9541", from: "Roma Termini", to: "Napoli Centrale", dep: "11:00", arr: "12:10", date: "2027-06-07", fare: 140, cls: "Premium, reserved seats" },
  { id: "r2", operator: "Trenitalia", train: "Frecciarossa 9545", from: "Roma Termini", to: "Napoli Centrale", dep: "13:00", arr: "14:10", date: "2027-06-07", fare: 118, cls: "Standard" },
  { id: "r3", operator: "Trenitalia", train: "Frecciarossa 9549", from: "Roma Termini", to: "Napoli Centrale", dep: "15:00", arr: "16:10", date: "2027-06-07", fare: 196, cls: "Business" },
];
export type SimpleOpt = { id: string; supplier: string; title: string; detail: string; city: string; price: number; tag: string };
export const TRANSFERS: SimpleOpt[] = [
  { id: "t1", supplier: "Hoppa", title: "Private transfer, Rome Fiumicino to hotel", detail: "Meet and greet in arrivals, up to 3 passengers", city: "Rome", price: 70, tag: "Private" },
  { id: "t2", supplier: "Hoppa", title: "Shared shuttle, Rome Fiumicino to city", detail: "Departs every 30 minutes", city: "Rome", price: 38, tag: "Shared" },
  { id: "t3", supplier: "Holiday Taxis", title: "Private transfer, Napoli Centrale to hotel", detail: "Driver waits at the platform exit", city: "Naples", price: 40, tag: "Private" },
  { id: "t4", supplier: "Holiday Taxis", title: "Private transfer, hotel to Naples cruise terminal", detail: "Stazione Marittima, luggage handled", city: "Naples", price: 35, tag: "Private" },
  { id: "t5", supplier: "Hoppa", title: "Private transfer, Barcelona cruise port to hotel", detail: "Driver at the terminal exit", city: "Barcelona", price: 45, tag: "Private" },
  { id: "t6", supplier: "Hoppa", title: "Private transfer, hotel to Barcelona airport", detail: "T1, three hours before departure", city: "Barcelona", price: 40, tag: "Private" },
  { id: "t7", supplier: "Hoppa", title: "Shared shuttle, Barcelona hotel to airport", detail: "Fixed pick-up windows", city: "Barcelona", price: 24, tag: "Shared" },
];
export const EXCURSIONS: SimpleOpt[] = [
  { id: "x1", supplier: "Viator", title: "Vatican Museums and Sistine Chapel, early entry", detail: "Small group, 3 hours", city: "Rome", price: 120, tag: "Skip the line" },
  { id: "x2", supplier: "Viator", title: "Pompeii half day with archaeologist guide", detail: "From Naples, hotel pick-up", city: "Naples", price: 150, tag: "Guided" },
  { id: "x3", supplier: "Viator", title: "Colosseum underground and Forum", detail: "Restricted areas, 3 hours", city: "Rome", price: 138, tag: "Guided" },
  { id: "x4", supplier: "Viator", title: "Sagrada Família guided visit", detail: "Fast-track entry, towers optional", city: "Barcelona", price: 96, tag: "Skip the line" },
  { id: "x5", supplier: "Viator", title: "Amalfi Coast by boat from Naples", detail: "Full day, Positano and Amalfi", city: "Naples", price: 260, tag: "Full day" },
];
