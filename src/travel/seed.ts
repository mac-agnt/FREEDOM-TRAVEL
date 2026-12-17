/* Deterministic demo data. The same seed always produces the same agency.
   Operational dates (departures, balances, follow-ups) are relative to today
   so the demo always opens on a live week; the Murphy trip is fixed to June 2027. */
import type {
  Audience, Automation, Booking, BookingStatus, Campaign, Component, Enquiry, Itinerary, Payment, Quote, Region, SocialPost,
  Source, Stage, Task, TravelDoc, Traveller, TripHistory, TripType,
} from "./types";
import { CITY_AT, GROUPS, photo } from "./catalog";
import { addDays, mulberry, yearOf } from "./util";

const FIRST_F = ["Aoife", "Siobhán", "Mary", "Catherine", "Bríd", "Úna", "Grainne", "Emma", "Claire", "Louise", "Deborah", "Helen", "Fionnuala", "Maeve", "Rachel", "Jennifer", "Anne", "Sheila", "Karen", "Orlaith", "Joan", "Patricia", "Eimear", "Lorraine", "Noeleen"];
const FIRST_M = ["Seán", "Declan", "John", "Brendan", "Colm", "Kevin", "Gerard", "Liam", "Paul", "Ronan", "Fergal", "Barry", "Dermot", "Shane", "Cathal", "Diarmuid", "Philip", "Niall", "Peter", "Eamon", "Owen", "Alan", "Donal", "Ger", "Kieran"];
const LAST = ["O'Brien", "Ryan", "O'Sullivan", "Walsh", "McCarthy", "Doherty", "Kennedy", "Lynch", "Murray", "Quinn", "Moore", "McLoughlin", "Carroll", "Connolly", "Daly", "Connell", "Wilson", "Dunne", "Griffin", "Clarke", "Hughes", "Power", "Duffy", "Whelan", "Foley", "Keane", "Sheehan", "Farrell", "Cullen", "Tierney", "Hogan", "Dolan", "Boyle", "Molloy", "Fahy"];
const TOWNS = ["Clontarf, Dublin 3", "Rathfarnham, Dublin 14", "Swords, Co. Dublin", "Malahide, Co. Dublin", "Lucan, Co. Dublin", "Naas, Co. Kildare", "Maynooth, Co. Kildare", "Bray, Co. Wicklow", "Greystones, Co. Wicklow", "Navan, Co. Meath", "Drogheda, Co. Louth", "Dundalk, Co. Louth", "Cork city", "Ballincollig, Co. Cork", "Galway city", "Salthill, Galway", "Limerick city", "Ennis, Co. Clare", "Kilkenny city", "Athlone, Co. Westmeath", "Mullingar, Co. Westmeath", "Wexford town", "Sligo town", "Tullamore, Co. Offaly", "Portlaoise, Co. Laois"];

type Dest = { dest: string; country: string; region: Region; type: TripType; hotel: string; pp: number; photo: string; city: string };
export const DESTS: Dest[] = [
  { dest: "Rome and Naples", country: "Italy", region: "Mediterranean", type: "Multi-centre", hotel: "Hotel Artemide", pp: 1900, photo: "rome", city: "Rome" },
  { dest: "Mediterranean cruise", country: "Italy, Spain", region: "Cruise", type: "Cruise", hotel: "MSC Seaview", pp: 1650, photo: "cruise-ship", city: "Barcelona" },
  { dest: "Algarve", country: "Portugal", region: "Sun", type: "Sun", hotel: "Casa Marinha Beach House", pp: 1250, photo: "algarve", city: "Algarve" },
  { dest: "Albanian Riviera", country: "Albania", region: "Mediterranean", type: "Sun", hotel: "Ksamil Bay Boutique", pp: 1150, photo: "ksamil", city: "Ksamil" },
  { dest: "Puglia", country: "Italy", region: "Mediterranean", type: "Multi-centre", hotel: "Masseria Polignano", pp: 1600, photo: "puglia", city: "Puglia" },
  { dest: "Sicily", country: "Italy", region: "Escorted", type: "Escorted", hotel: "Villa Taormina Belvedere", pp: 2200, photo: "sicily", city: "Taormina" },
  { dest: "Lake Como", country: "Italy", region: "Mediterranean", type: "Luxury", hotel: "Villa Bellagio Lago", pp: 2100, photo: "lakecomo", city: "Como" },
  { dest: "Barcelona", country: "Spain", region: "City break", type: "City break", hotel: "Hotel Catalonia Ramblas", pp: 780, photo: "barcelona", city: "Barcelona" },
  { dest: "Lisbon", country: "Portugal", region: "City break", type: "City break", hotel: "Alfama Patio Hotel", pp: 720, photo: "lisbon", city: "Lisbon" },
  { dest: "Tenerife", country: "Spain", region: "Sun", type: "Sun", hotel: "Los Gigantes Ocean Resort", pp: 1100, photo: "tenerife", city: "Tenerife" },
  { dest: "Santorini", country: "Greece", region: "Mediterranean", type: "Honeymoon", hotel: "Oia Caldera Suites", pp: 2600, photo: "santorini", city: "Santorini" },
  { dest: "Maldives", country: "Maldives", region: "Long-haul", type: "Honeymoon", hotel: "Baa Atoll Water Villas", pp: 4800, photo: "maldives", city: "Maldives" },
  { dest: "New York", country: "United States", region: "City break", type: "City break", hotel: "Midtown Park Hotel", pp: 1450, photo: "newyork", city: "New York" },
  { dest: "Washington DC", country: "United States", region: "Long-haul", type: "Worldwide", hotel: "Capitol Hill Townhouse Hotel", pp: 1700, photo: "washington", city: "Washington" },
  { dest: "Dubrovnik and Split", country: "Croatia", region: "Mediterranean", type: "Multi-centre", hotel: "Villa Old Town Dubrovnik", pp: 1350, photo: "dubrovnik", city: "Dubrovnik" },
  { dest: "Mallorca", country: "Spain", region: "Sun", type: "Sun", hotel: "Palma Old Town Palace", pp: 1200, photo: "palma", city: "Palma" },
  { dest: "Vietnam", country: "Vietnam", region: "Escorted", type: "Escorted", hotel: "Group hotels", pp: 3700, photo: "thailand", city: "Hanoi" },
  { dest: "Greek Isles cruise", country: "Greece", region: "Cruise", type: "Cruise", hotel: "Celebrity Apex", pp: 1900, photo: "santorini", city: "Athens" },
  { dest: "Norwegian fjords cruise", country: "Norway", region: "Cruise", type: "Cruise", hotel: "MSC Euribia", pp: 1450, photo: "iceland", city: "Bergen" },
  { dest: "Croatia escorted", country: "Croatia", region: "Escorted", type: "Escorted", hotel: "Group hotels", pp: 1995, photo: "croatia-split", city: "Split" },
];
export const destByName = (n: string) => DESTS.find((d) => d.dest === n) || DESTS[0];

const INTERESTS = ["Food and wine", "History", "Beaches", "Walking", "Art", "Cruising", "Golf", "Wellness", "Photography", "Small hotels", "Culture", "Island hopping", "Wildlife", "Shopping"];
const AIRPORTS = ["Dublin", "Dublin", "Dublin", "Cork", "Shannon", "Knock"];
const CONSULT_F = ["niamh", "conor", "aisling", "eoin", "sinead", "clodagh"];
const CONSULT_S = ["roisin", "fiona"];

export type Seed = {
  travellers: Traveller[];
  enquiries: Enquiry[];
  itineraries: Itinerary[];
  quotes: Quote[];
  bookings: Booking[];
  docs: TravelDoc[];
  payments: Payment[];
  campaigns: Campaign[];
  audiences: Audience[];
  tasks: Task[];
  automations: Automation[];
  social: SocialPost[];
  groupBooked: Record<string, number>;
};

/* ── the Murphy itinerary: the centrepiece ─────────────────────────────── */
export function murphyComponents(): Component[] {
  const at = (c: string) => CITY_AT[c];
  return [
    { id: "m-f1", kind: "flight", title: "Dublin to Rome Fiumicino", detail: "Aer Lingus EI 404, economy, 1 x 23kg bag each", supplier: "Aer Lingus", start: "2027-06-04", time: "07:35", arrive: "11:25", from: "Dublin", to: "Rome", pax: 2, cost: 430, status: "held", ref: "EI404-4JUN", at: at("Rome") },
    { id: "m-t1", kind: "transfer", title: "Private transfer, Fiumicino to Hotel Artemide", detail: "Meet and greet in arrivals", supplier: "Hoppa", start: "2027-06-04", time: "12:15", from: "Rome Fiumicino", to: "Hotel Artemide", city: "Rome", pax: 2, cost: 70, status: "quote", at: at("Rome") },
    { id: "m-h1", kind: "hotel", title: "Hotel Artemide, Rome", detail: "Deluxe double, bed and breakfast", supplier: "Hotelbeds", start: "2027-06-04", end: "2027-06-07", city: "Rome", pax: 2, cost: 690, status: "held", propertyId: "artemide", room: "Deluxe double", board: "Bed and breakfast", cancel: "Free cancellation until 7 days before arrival", photo: photo("rome"), at: at("Rome") },
    { id: "m-x1", kind: "excursion", title: "Vatican Museums and Sistine Chapel, early entry", detail: "Small group, 3 hours", supplier: "Viator", start: "2027-06-05", time: "07:30", city: "Rome", pax: 2, cost: 120, status: "quote", at: at("Rome") },
    { id: "m-r1", kind: "rail", title: "Frecciarossa, Roma Termini to Napoli Centrale", detail: "Train 9541, premium, reserved seats", supplier: "Trenitalia", start: "2027-06-07", time: "11:00", arrive: "12:10", from: "Rome", to: "Naples", pax: 2, cost: 140, status: "quote", photo: photo("train"), at: at("Naples") },
    { id: "m-t2", kind: "transfer", title: "Private transfer, Napoli Centrale to hotel", detail: "Driver waits at the platform exit", supplier: "Holiday Taxis", start: "2027-06-07", time: "12:30", from: "Napoli Centrale", to: "Grand Hotel Lungomare", city: "Naples", pax: 2, cost: 40, status: "quote", at: at("Naples") },
    { id: "m-h2", kind: "hotel", title: "Grand Hotel Lungomare, Naples", detail: "Sea-view double, bed and breakfast", supplier: "Hotelbeds", start: "2027-06-07", end: "2027-06-09", city: "Naples", pax: 2, cost: 420, status: "held", propertyId: "santalucia", room: "Sea-view double", board: "Bed and breakfast", cancel: "Free cancellation until 7 days before arrival", photo: photo("naples"), at: at("Naples") },
    { id: "m-x2", kind: "excursion", title: "Pompeii half day with archaeologist guide", detail: "Hotel pick-up 08:30", supplier: "Viator", start: "2027-06-08", time: "08:30", city: "Naples", pax: 2, cost: 150, status: "quote", at: at("Naples") },
    { id: "m-t3", kind: "transfer", title: "Private transfer, hotel to Naples cruise terminal", detail: "Stazione Marittima, luggage handled", supplier: "Holiday Taxis", start: "2027-06-09", time: "12:00", from: "Grand Hotel Lungomare", to: "Naples cruise terminal", city: "Naples", pax: 2, cost: 35, status: "quote", at: at("Naples") },
    { id: "m-c1", kind: "cruise", title: "MSC Seaview, Naples to Barcelona", detail: "Balcony cabin, Easy drinks package. Palermo, Valletta, a sea day, Marseille", supplier: "MSC Cruises", start: "2027-06-09", end: "2027-06-14", time: "18:00", from: "Naples", to: "Barcelona", pax: 2, cost: 2650, status: "held", cruiseId: "msc-seaview-0609", room: "Balcony", board: "Full board", photo: photo("cruise-ship"), ports: ["Naples", "Palermo", "Valletta", "At sea", "Marseille", "Barcelona"], at: at("Palermo") },
    { id: "m-t4", kind: "transfer", title: "Private transfer, Barcelona cruise port to hotel", detail: "Driver at the terminal exit", supplier: "Hoppa", start: "2027-06-14", time: "08:30", from: "Barcelona cruise port", to: "Hotel Catalonia Ramblas", city: "Barcelona", pax: 2, cost: 45, status: "quote", at: at("Barcelona") },
    { id: "m-h3", kind: "hotel", title: "Hotel Catalonia Ramblas, Barcelona", detail: "Superior double, bed and breakfast", supplier: "WebBeds", start: "2027-06-14", end: "2027-06-17", city: "Barcelona", pax: 2, cost: 780, status: "held", propertyId: "catalonia", room: "Superior double", board: "Bed and breakfast", cancel: "Free cancellation until 14 days before arrival", photo: photo("barcelona"), at: at("Barcelona") },
    { id: "m-t5", kind: "transfer", title: "Private transfer, hotel to Barcelona airport", detail: "Terminal 1, three hours before departure", supplier: "Hoppa", start: "2027-06-17", time: "13:30", from: "Hotel Catalonia Ramblas", to: "Barcelona airport", city: "Barcelona", pax: 2, cost: 40, status: "quote", at: at("Barcelona") },
    { id: "m-f2", kind: "flight", title: "Barcelona to Dublin", detail: "Aer Lingus EI 567, economy, 1 x 23kg bag each", supplier: "Aer Lingus", start: "2027-06-17", time: "16:50", arrive: "18:25", from: "Barcelona", to: "Dublin", pax: 2, cost: 390, status: "held", ref: "EI567-17JUN", at: at("Dublin") },
  ];
}

export function murphyItinerary(today: string): Itinerary {
  return {
    id: "it-murphy",
    name: "Italian discovery and Mediterranean cruise",
    travellerId: "tr-murphy",
    enquiryId: "enq-murphy",
    brand: "freedom",
    consultant: "niamh",
    pax: 2,
    paxNames: ["Michael Murphy", "Elaine Murphy"],
    start: "2027-06-04",
    end: "2027-06-17",
    budget: 7500,
    airport: "Dublin",
    components: murphyComponents(),
    pricing: { mode: "fixed", sell: 7200, marginPct: 16.67 },
    version: 3,
    updated: today,
    status: "draft",
  };
}

/* ── generator ─────────────────────────────────────────────────────────── */
export function makeSeed(today: string): Seed {
  const r = mulberry(20270604);
  const pick = <T,>(xs: T[]) => xs[Math.floor(r() * xs.length)];
  const between = (a: number, b: number) => a + Math.floor(r() * (b - a + 1));
  const ty = yearOf(today);

  /* travellers */
  const travellers: Traveller[] = [];
  const mkTrips = (n: number, solo: boolean, budget: number): TripHistory[] =>
    Array.from({ length: n }, (_, i) => {
      const d = solo ? pick(DESTS.filter((x) => x.region === "Escorted" || x.region === "Cruise" || x.region === "City break")) : pick(DESTS);
      return { year: ty - 1 - i - Math.floor(r() * 2), month: between(4, 10), dest: d.dest, country: d.country, region: d.region, type: d.type, hotel: d.hotel, spend: Math.round((budget * (0.8 + r() * 0.5)) / 10) * 10, rating: 4 + (r() > 0.4 ? 1 : 0) };
    });
  const named: Traveller[] = [
    {
      id: "tr-murphy", first: "Michael", last: "Murphy", name: "Michael and Elaine Murphy", email: "michael.murphy@eircom-demo.ie", phone: "+353 87 555 0118", town: "Castleknock, Dublin 15", brand: "freedom",
      household: [{ name: "Elaine Murphy", rel: "Wife" }], since: 2016, consultant: "niamh",
      interests: ["History", "Food and wine", "Cruising", "Art"], airports: ["Dublin"], airlines: ["Aer Lingus"], cabin: "Economy, extra legroom when long haul", room: "Double, quiet floor", board: "Bed and breakfast", hotelStyle: "Central 4-star, walkable",
      months: [5, 6, 9], budget: [6000, 8000],
      trips: [
        { year: 2025, month: 9, dest: "Lake Como", country: "Italy", region: "Mediterranean", type: "Luxury", hotel: "Villa Bellagio Lago", spend: 5400, rating: 5, note: "Loved the lake ferry days, asked for more guided history next time" },
        { year: 2023, month: 6, dest: "Greek Isles cruise", country: "Greece", region: "Cruise", type: "Cruise", hotel: "Celebrity Apex", spend: 6100, rating: 5, note: "First cruise. Balcony cabin made the trip" },
        { year: 2021, month: 9, dest: "Algarve", country: "Portugal", region: "Sun", type: "Sun", hotel: "Lagos Bay Resort", spend: 2900, rating: 4 },
      ],
      favourites: ["Italy", "Balcony cabins", "Aer Lingus"], passport: [{ name: "Michael Murphy", expires: "2031-03-14" }, { name: "Elaine Murphy", expires: "2027-08-21" }],
      dietary: "Elaine: coeliac, gluten free meals needed",
      feedback: [{ date: "2025-10-02", score: 5, text: "Niamh thought of everything. The ferry pass on Como was a great touch." }, { date: "2023-07-01", score: 5, text: "Cruise was brilliant. Would do a longer one." }],
      comms: [
        { date: addDays(today, -3), channel: "Email", by: "Michael Murphy", text: "Hi Niamh, we'd love Italy again next June, maybe Rome and a cruise. Budget about €7,500 for the two of us." },
        { date: addDays(today, -2), channel: "Phone", by: "Niamh Kelly", text: "Call with Michael: Rome first, Naples for Pompeii, then a cruise ending in Barcelona. Elaine is coeliac." },
      ],
      consent: { email: true, sms: true, whatsapp: true }, solo: false,
    },
    {
      id: "tr-brennan", first: "Sarah", last: "Brennan", name: "Sarah Brennan", email: "sarah.brennan@demo-mail.ie", phone: "+353 86 555 0164", town: "Ranelagh, Dublin 6", brand: "freedom",
      household: [], since: 2019, consultant: "aisling",
      interests: ["Beaches", "Small hotels", "Food and wine", "Walking", "Photography"], airports: ["Dublin"], airlines: ["Aer Lingus", "Ryanair"], cabin: "Economy", room: "Double for sole use, sea view", board: "Bed and breakfast", hotelStyle: "Boutique, under 30 rooms, beachfront",
      months: [9], budget: [2400, 2800],
      trips: [
        { year: 2025, month: 9, dest: "Dubrovnik and Split", country: "Croatia", region: "Mediterranean", type: "Multi-centre", hotel: "Villa Old Town Dubrovnik", spend: 2650, rating: 4, note: "Found Dubrovnik busy in the day. Preferred the quieter islands" },
        { year: 2024, month: 9, dest: "Algarve", country: "Portugal", region: "Sun", type: "Sun", hotel: "Casa Marinha Beach House", spend: 2480, rating: 5, note: "Small beachfront hotel, 11 rooms. Her favourite trip with us" },
        { year: 2022, month: 9, dest: "Puglia", country: "Italy", region: "Mediterranean", type: "Multi-centre", hotel: "Masseria Polignano", spend: 2390, rating: 5 },
        { year: 2019, month: 9, dest: "Lisbon", country: "Portugal", region: "City break", type: "City break", hotel: "Alfama Patio Hotel", spend: 1180, rating: 4 },
      ],
      favourites: ["Casa Marinha Beach House", "Boutique hotels", "September"], passport: [{ name: "Sarah Brennan", expires: "2030-05-02" }],
      feedback: [{ date: "2025-10-01", score: 4, text: "Croatia was lovely but Dubrovnik was packed. Next year somewhere quieter." }, { date: "2024-10-03", score: 5, text: "Casa Marinha was perfect. Small, on the beach, staff knew my name." }],
      comms: [{ date: addDays(today, -40), channel: "Email", by: "Aisling Doyle", text: "Sent the 2026 brochure and a note about September availability." }],
      consent: { email: true, sms: false, whatsapp: true }, solo: false,
    },
    {
      id: "tr-gleeson", first: "Patrick", last: "Gleeson", name: "Patrick and Mary Gleeson", email: "pgleeson@demo-mail.ie", phone: "+353 87 555 0190", town: "Clontarf, Dublin 3", brand: "freedom",
      household: [{ name: "Mary Gleeson", rel: "Wife" }], since: 2018, consultant: "sinead",
      interests: ["History", "Culture", "Walking"], airports: ["Dublin"], airlines: ["Aer Lingus"], cabin: "Economy", room: "Two queen beds", board: "Room only", hotelStyle: "Practical, near transport",
      months: [12, 4], budget: [4000, 6000],
      trips: [{ year: 2024, month: 4, dest: "New York", country: "United States", region: "City break", type: "City break", hotel: "Midtown Park Hotel", spend: 4300, rating: 5 }],
      favourites: ["USA", "Aer Lingus"], passport: [{ name: "Patrick Gleeson", expires: "2029-11-03" }, { name: "Mary Gleeson", expires: "2030-02-18" }],
      access: "Mary uses a walking stick, ground floor or lift access", feedback: [{ date: "2024-05-01", score: 5, text: "Great trip, US preclearance tip saved us." }],
      comms: [{ date: addDays(today, -6), channel: "Email", by: "Sinéad Lynch", text: "Final documents will be with you once our operations team has checked them." }],
      consent: { email: true, sms: true, whatsapp: false }, solo: false,
    },
    {
      id: "tr-hayes", first: "Margaret", last: "Hayes", name: "Margaret Hayes", email: "margaret.hayes@demo-mail.ie", phone: "+353 91 555 0133", town: "Salthill, Galway", brand: "solo",
      household: [], since: 2022, consultant: "fiona",
      interests: ["History", "Food and wine", "Island hopping", "Walking"], airports: ["Dublin", "Shannon"], airlines: ["Aer Lingus"], cabin: "Economy", room: "Single room, no sharing", board: "Half board", hotelStyle: "Group hotels, central",
      months: [5, 9, 10], budget: [2000, 2600],
      trips: [{ year: 2024, month: 5, dest: "Croatia escorted", country: "Croatia", region: "Escorted", type: "Escorted", hotel: "Group hotels", spend: 1995, rating: 5, note: "Travelled with Tomás. Asked about Italy" }],
      favourites: ["Escorted groups", "No single supplement"], passport: [{ name: "Margaret Hayes", expires: "2028-06-30" }],
      dietary: "Vegetarian", feedback: [{ date: "2024-06-01", score: 5, text: "Never felt on my own. Tomás was brilliant." }],
      comms: [{ date: addDays(today, -1), channel: "Website", by: "Margaret Hayes", text: "Interested in Sicily next year. Is there really no single supplement? September or May would suit." }],
      consent: { email: true, sms: true, whatsapp: true }, solo: true,
    },
  ];
  travellers.push(...named);

  for (let i = travellers.length; i < 100; i++) {
    const solo = i % 10 >= 7;
    const female = r() > 0.45;
    const first = female ? pick(FIRST_F) : pick(FIRST_M);
    const last = pick(LAST);
    const couple = !solo && r() > 0.35;
    const partner = couple ? (female ? pick(FIRST_M) : pick(FIRST_F)) : "";
    const lo = solo ? 1500 + Math.floor(r() * 8) * 150 : 1800 + Math.floor(r() * 14) * 300;
    const trips = mkTrips(between(0, 4), solo, lo * (couple ? 1.6 : 1));
    const months = [between(4, 10)];
    if (r() > 0.6) months.push(between(1, 12));
    const name = couple ? `${first} and ${partner} ${last}` : `${first} ${last}`;
    travellers.push({
      id: `tr-${i}`, first, last, name,
      email: `${first.toLowerCase().replace(/[^a-z]/g, "")}.${last.toLowerCase().replace(/[^a-z]/g, "")}${i}@demo-mail.ie`,
      phone: `+353 8${between(3, 7)} 555 0${String(100 + i).slice(-3)}`,
      town: pick(TOWNS), brand: solo ? "solo" : "freedom",
      household: couple ? [{ name: `${partner} ${last}`, rel: "Partner" }] : [],
      since: 2014 + between(0, 11), consultant: solo ? pick(CONSULT_S) : pick(CONSULT_F),
      interests: [pick(INTERESTS), pick(INTERESTS), pick(INTERESTS)].filter((x, k, a) => a.indexOf(x) === k),
      airports: [pick(AIRPORTS)], airlines: [r() > 0.5 ? "Aer Lingus" : "Ryanair"], cabin: r() > 0.85 ? "Premium economy" : "Economy",
      room: solo ? "Single room" : couple ? "Double" : "Double for sole use", board: pick(["Bed and breakfast", "Half board", "All inclusive", "Room only"]),
      hotelStyle: pick(["Boutique", "Resort with pool", "Central 4-star", "Beachfront", "Adults only"]),
      months, budget: [lo, lo + 800], trips, favourites: trips.slice(0, 1).map((t) => t.country),
      passport: [{ name: `${first} ${last}`, expires: addDays(today, between(-30, 3000)) }],
      dietary: r() > 0.88 ? pick(["Vegetarian", "Coeliac", "Nut allergy"]) : undefined,
      feedback: trips.slice(0, 1).map((t) => ({ date: `${t.year}-${String(t.month + 1 > 12 ? 12 : t.month + 1).padStart(2, "0")}-05`, score: t.rating, text: t.rating === 5 ? "Everything went to plan, would book again." : "Good trip, one transfer was late." })),
      comms: [],
      consent: { email: r() > 0.15, sms: r() > 0.5, whatsapp: r() > 0.4 }, solo,
    });
  }
  // A few travellers whose history makes the Albania question interesting.
  [8, 13, 21, 34, 47, 52, 66].forEach((k, j) => {
    const t = travellers[k];
    t.months = [9];
    t.interests = Array.from(new Set(["Beaches", "Small hotels", ...t.interests])).slice(0, 4);
    t.trips.unshift({ year: ty - 1 - (j % 2), month: 9, dest: j % 2 ? "Dubrovnik and Split" : "Algarve", country: j % 2 ? "Croatia" : "Portugal", region: "Mediterranean", type: "Sun", hotel: j % 2 ? "Lapad Bay Hotel" : "Casa Marinha Beach House", spend: 2300 + j * 140, rating: 5 });
    t.consent.email = j !== 5;
  });

  /* campaigns */
  const campaigns: Campaign[] = [
    { id: "cmp-albania", name: "Albania: the Riviera before everyone else", brand: "freedom", channel: "Instagram", owner: "darragh", start: addDays(today, -38), end: addDays(today, 14), spend: 1850, reach: 48200, clicks: 2140, status: "live", blurb: "Reels and carousel of Ksamil and Sarandë, lead form to a consultant.", photo: photo("ksamil") },
    { id: "cmp-nosupp", name: "No single supplement 2027", brand: "solo", channel: "Email", owner: "darragh", start: addDays(today, -30), end: addDays(today, 30), spend: 320, reach: 6400, clicks: 910, status: "live", blurb: "2027 escorted departures with no single supplement.", photo: photo("aeolian") },
    { id: "cmp-medcruise", name: "Mediterranean cruise and stay", brand: "freedom", channel: "Facebook", owner: "darragh", start: addDays(today, -75), end: addDays(today, -15), spend: 2400, reach: 61000, clicks: 1870, status: "ended", blurb: "Cruise plus pre and post stays in Rome and Barcelona.", photo: photo("cruise-ship") },
    { id: "cmp-multicentre", name: "Italy multi-centre search", brand: "freedom", channel: "Google", owner: "darragh", start: addDays(today, -90), end: addDays(today, 30), spend: 3100, reach: 22000, clicks: 2650, status: "live", blurb: "Search ads on Italy multi-centre and Rome and Amalfi terms.", photo: photo("amalfi") },
    { id: "cmp-september", name: "September sun for repeat customers", brand: "freedom", channel: "Email", owner: "darragh", start: addDays(today, -20), end: addDays(today, 10), spend: 180, reach: 2900, clicks: 520, status: "live", blurb: "Repeat September holidaymakers: early 2027 availability.", photo: photo("algarve") },
    { id: "cmp-show", name: "Holiday World Show stand", brand: "freedom", channel: "Event", owner: "ciara", start: addDays(today, 42), end: addDays(today, 44), spend: 4200, reach: 0, clicks: 0, status: "scheduled", blurb: "RDS stand, both brands, show offers.", photo: photo("dublin") },
    { id: "cmp-honeymoon", name: "Honeymoons, planned properly", brand: "freedom", channel: "Instagram", owner: "darragh", start: addDays(today, -60), end: addDays(today, -5), spend: 1400, reach: 33500, clicks: 1180, status: "ended", blurb: "Maldives and Santorini honeymoons.", photo: photo("maldives") },
    { id: "cmp-welcomeback", name: "Welcome home: where next", brand: "solo", channel: "WhatsApp", owner: "darragh", start: addDays(today, -10), end: addDays(today, 20), spend: 0, reach: 140, clicks: 61, status: "live", blurb: "Message to recently returned solo travellers.", photo: photo("croatia-split") },
  ];

  /* enquiries */
  const STAGES: Stage[] = ["new", "new", "new", "new", "new", "new", "consult", "consult", "consult", "consult", "consult", "sourcing", "sourcing", "sourcing", "sourcing", "sourcing", "quoted", "quoted", "quoted", "quoted", "quoted", "quoted", "quoted", "followup", "followup", "followup", "followup", "followup", "deposit", "deposit", "deposit", "booked", "booked", "booked", "booked", "lost", "lost", "lost"];
  const enquiries: Enquiry[] = [];
  const mkEnq = (o: Partial<Enquiry> & { travellerId: string; stage: Stage; destination: string }, n: number): Enquiry => {
    const d = destByName(o.destination);
    const t = travellers.find((x) => x.id === o.travellerId)!;
    const start = o.start || addDays(today, between(60, 300));
    const nights = d.type === "City break" ? 4 : d.type === "Escorted" ? 9 : between(7, 14);
    const adults = o.adults || (t.household.length ? 2 : 1);
    const budget = o.budget || Math.round((d.pp * adults * (0.9 + r() * 0.4)) / 100) * 100;
    return {
      id: o.id || `enq-${n}`, ref: `ENQ-${2400 + n}`, brand: t.brand, source: "Website", consultant: t.consultant, type: d.type, region: d.region,
      flexibility: pick(["Dates fixed", "Plus or minus 3 days", "Any week in the month", "Flexible on destination"]), children: 0,
      airport: t.airports[0], end: addDays(start, nights), accommodation: t.hotelStyle + ", " + t.board.toLowerCase(), requests: t.dietary ? t.dietary : t.access || "",
      nextAction: "", nextDue: addDays(today, between(-2, 6)), created: addDays(today, -between(1, 40)), value: budget, log: [], reminders: [],
      ...o, adults, start, budget,
    } as Enquiry;
  };
  enquiries.push(
    mkEnq({ id: "enq-murphy", travellerId: "tr-murphy", stage: "sourcing", destination: "Rome and Naples", source: "Email", consultant: "niamh", start: "2027-06-04", end: "2027-06-17", budget: 7500, value: 7200, adults: 2, type: "Multi-centre", region: "Mediterranean", flexibility: "Dates fixed, 13 nights", airport: "Dublin", accommodation: "Central 4-star hotels, bed and breakfast, balcony cabin on the cruise", requests: "Elaine is coeliac. Pompeii a must. Would like to end in Barcelona.", nextAction: "Finish the itinerary and send the proposal", nextDue: addDays(today, 1), created: addDays(today, -3), itineraryId: "it-murphy", log: [{ at: addDays(today, -3), by: "Outlook", text: "Enquiry created from Michael's email to niamh@freedomtravel.ie" }, { at: addDays(today, -2), by: "Niamh Kelly", text: "Consultation call, 22 minutes. Requirements confirmed." }, { at: addDays(today, -1), by: "Atlas", text: "Searched 4 bedbanks, MSC and Trenitalia. Draft itinerary v3 ready." }] }, 0),
    mkEnq({ id: "enq-hayes", travellerId: "tr-hayes", stage: "new", destination: "Sicily", source: "Website", consultant: "fiona", start: "2027-09-13", budget: 2600, adults: 1, type: "Escorted", region: "Escorted", flexibility: "May or September 2027", airport: "Dublin", accommodation: "Single room, no sharing", requests: "No single supplement. Vegetarian.", nextAction: "Call Margaret and check Sicily dates", nextDue: today, created: addDays(today, -1), log: [{ at: addDays(today, -1), by: "Website", text: "Form on solotravel.ie: Sicily and the Aeolian Islands" }] }, 1),
  );
  // Albania demand: rising enquiries, low conversion.
  const albaniaPeople = [5, 9, 17, 23, 29, 41, 58, 73];
  albaniaPeople.forEach((k, j) => {
    const t = travellers[k];
    if (t.brand === "solo") t.brand = "freedom";
    enquiries.push(mkEnq({ travellerId: t.id, stage: j === 0 ? "booked" : j < 3 ? "quoted" : j < 5 ? "followup" : j < 7 ? "new" : "lost", destination: "Albanian Riviera", source: j < 6 ? "Instagram" : "Website", campaignId: j < 6 ? "cmp-albania" : undefined, created: addDays(today, -Math.round(4 + j * 4.5)), start: `${ty + 1}-09-${String(8 + j).padStart(2, "0")}`, lostReason: j === 7 ? "Price: found a package elsewhere" : undefined, nextAction: j < 3 ? "Chase the quote" : "Call back with options" }, enquiries.length));
  });
  // Story E: the Instagram honeymoon campaign, traced from the post through to booked profit.
  const honeymoon: [number, string, number, number][] = [[12, "Maldives", 9840, 8180], [34, "Santorini", 6960, 5810], [47, "Maldives", 10320, 8620]];
  honeymoon.forEach(([k, dest], j) => {
    const t = travellers[k];
    t.brand = "freedom";
    enquiries.push(mkEnq({ travellerId: t.id, stage: "booked", destination: dest, source: "Instagram", campaignId: "cmp-honeymoon", adults: 2, created: addDays(today, -(52 - j * 9)), start: addDays(today, 120 + j * 40), nextAction: "Hand over to operations" }, enquiries.length));
  });
  // Instagram also brought in honeymoon and cruise leads.
  let s = 0;
  for (let i = 4; enquiries.length < 45; i++) {
    const t = travellers[(i * 7) % 100];
    if (enquiries.some((e) => e.travellerId === t.id) || t.id === "tr-gleeson") continue;
    const stage = STAGES[s++ % STAGES.length];
    const pool = t.brand === "solo" ? DESTS.filter((d) => d.region === "Escorted" || d.region === "Cruise") : DESTS.filter((d) => d.dest !== "Albanian Riviera");
    const d = pool[(i * 3) % pool.length];
    const source: Source = pick(["Email", "Phone", "Walk-in", "Website", "Facebook", "Referral", "WhatsApp", "Instagram", "Holiday show"]) as Source;
    const campaignId = source === "Instagram" ? (d.type === "Honeymoon" ? "cmp-honeymoon" : "cmp-albania") : source === "Facebook" ? "cmp-medcruise" : source === "Email" && t.brand === "solo" ? "cmp-nosupp" : source === "Website" && d.dest === "Rome and Naples" ? "cmp-multicentre" : source === "Email" && r() > 0.6 ? "cmp-september" : undefined;
    enquiries.push(mkEnq({ travellerId: t.id, stage, destination: d.dest, source, campaignId: campaignId === "cmp-albania" ? undefined : campaignId, nextAction: stage === "new" ? "Assign and call back" : stage === "consult" ? "Book a consultation" : stage === "sourcing" ? "Source hotels and flights" : stage === "quoted" ? "Follow up the quote" : stage === "followup" ? "Second follow-up" : stage === "deposit" ? "Take the deposit" : "Hand over to operations", lostReason: stage === "lost" ? pick(["Price", "Went direct to the hotel", "Dates did not work"]) : undefined }, enquiries.length));
  }
  // New enquiries arrive unassigned for the assignment automation and Home.
  enquiries.filter((e) => e.stage === "new" && e.id !== "enq-hayes").slice(0, 3).forEach((e) => (e.consultant = ""));

  /* itineraries */
  const itineraries: Itinerary[] = [murphyItinerary(today)];

  /* quotes: from quoted, follow-up, deposit and booked enquiries */
  const quotes: Quote[] = [];
  const qEnq = enquiries.filter((e) => ["quoted", "followup", "deposit", "booked"].includes(e.stage));
  qEnq.forEach((e, i) => {
    const d = destByName(e.destination);
    const sell = Math.round(e.budget * (0.92 + r() * 0.1) / 10) * 10;
    const cost = Math.round(sell * (0.8 + r() * 0.07) / 10) * 10;
    const status = e.stage === "booked" ? "accepted" : e.stage === "deposit" ? "accepted" : e.stage === "followup" ? (i % 3 === 0 ? "changes" : "viewed") : i % 2 ? "sent" : "viewed";
    const sent = addDays(today, -(e.stage === "quoted" ? between(1, 4) : between(4, 14)));
    const q: Quote = {
      id: `q-${i}`, ref: `Q-${3100 + i}`, travellerId: e.travellerId, enquiryId: e.id, brand: e.brand, title: d.dest + (d.type === "Escorted" ? ", escorted" : ""), dest: d.dest, sell, cost, depositPct: 20,
      version: 1 + (i % 3), versions: Array.from({ length: 1 + (i % 3) }, (_, v) => ({ v: v + 1, at: addDays(sent, -(2 - v)), sell: sell + (2 - v) * 120 * (v < 1 + (i % 3) - 1 ? 1 : 0), note: v === 0 ? "First proposal" : v === 1 ? "Swapped hotel for a cheaper equivalent" : "Added transfers" })),
      status, sent, expires: addDays(sent, 10), consultant: e.consultant, depart: e.start, photo: photo(d.photo),
      changeRequest: status === "changes" ? "Could we look at a hotel closer to the beach?" : undefined,
    };
    quotes.push(q);
    e.quoteId = q.id;
  });
  // Quotes that were never answered: the follow-up assistant needs them.
  quotes.filter((q) => q.status === "sent").slice(0, 4).forEach((q) => (q.sent = addDays(today, -3)));
  while (quotes.length < 24) {
    const t = travellers[40 + quotes.length];
    const d = DESTS[quotes.length % DESTS.length];
    const sell = Math.round((d.pp * (t.household.length ? 2 : 1)) / 10) * 10;
    quotes.push({ id: `q-${quotes.length}`, ref: `Q-${3100 + quotes.length}`, travellerId: t.id, brand: t.brand, title: d.dest, dest: d.dest, sell, cost: Math.round(sell * 0.84), depositPct: 20, version: 1, versions: [{ v: 1, at: addDays(today, -40), sell, note: "First proposal" }], status: quotes.length % 2 ? "expired" : "declined", sent: addDays(today, -40), expires: addDays(today, -30), consultant: t.consultant, depart: addDays(today, 90), photo: photo(d.photo) });
  }

  /* bookings */
  const bookings: Booking[] = [];
  const statusFor = (dep: number, ret: number): BookingStatus => (ret < 0 ? "returned" : dep <= 0 ? "travelling" : dep <= 6 ? "ready" : dep <= 21 ? "docs" : dep <= 56 ? "balance" : dep <= 120 ? "supplier" : "deposit");
  const mkBooking = (o: Partial<Booking> & { travellerId: string; dest: string; depart: string; nights: number }, n: number): Booking => {
    const t = travellers.find((x) => x.id === o.travellerId)!;
    const d = destByName(o.dest);
    const pax = t.household.length + 1;
    const sell = o.sell || Math.round((d.pp * pax * (0.9 + r() * 0.35)) / 10) * 10;
    const cost = o.cost || Math.round(sell * (0.81 + r() * 0.06) / 10) * 10;
    const ret = addDays(o.depart, o.nights);
    const depIn = Math.round((Date.parse(o.depart) - Date.parse(today)) / 86400000);
    const retIn = Math.round((Date.parse(ret) - Date.parse(today)) / 86400000);
    const brandP = t.brand === "solo" ? "ST" : "FT";
    const { nights: _n, ...rest } = o;
    void _n;
    return {
      id: `bk-${n}`, ref: `${brandP}-${24810 + n * 7}`, verticalRef: `VRT-${88120 + n * 13}`, brand: t.brand, region: d.region, type: d.type, pax,
      paxNames: [t.first + " " + t.last].concat(t.household.map((h) => h.name)), sell, cost, status: statusFor(depIn, retIn), consultant: t.consultant, opsOwner: pick(["orla", "ciaran"]),
      items: [
        { kind: "flight", title: `Dublin to ${d.city}`, supplier: d.region === "Long-haul" ? "Aer Lingus" : pick(["Aer Lingus", "Ryanair"]), ref: `${pick(["EI", "FR"])}${between(100, 999)}`, date: o.depart, status: "confirmed" },
        { kind: d.type === "Cruise" ? "cruise" : "hotel", title: d.hotel, supplier: d.type === "Cruise" ? pick(["MSC Cruises", "Celebrity Cruises"]) : pick(["Hotelbeds", "WebBeds", "RateHawk", "Expedia TAAP"]), ref: `HB-${between(100000, 999999)}`, date: o.depart, status: depIn > 120 ? "pending" : "confirmed" },
        { kind: "transfer", title: `Airport transfers, ${d.city}`, supplier: pick(["Hoppa", "Holiday Taxis"]), ref: `TR-${between(10000, 99999)}`, date: o.depart, status: "confirmed" },
      ],
      tasks: [], handover: depIn < 120 ? "ops" : "sales", docs: depIn <= 6 ? "released" : depIn <= 21 ? "checked" : "pending", created: addDays(today, -between(30, 200)), comms: [],
      ...rest, title: o.title || d.dest, depart: o.depart, ret,
    };
  };
  // Story B: the Gleesons fly in 4 days and their transfer voucher is wrong.
  const gDep = addDays(today, 4);
  bookings.push(mkBooking({ id: "bk-gleeson", travellerId: "tr-gleeson", dest: "Washington DC", depart: gDep, nights: 7, sell: 5640, cost: 4790, consultant: "sinead", opsOwner: "orla", title: "Washington DC at Christmas", status: "docs", docs: "issue",
    items: [
      { kind: "flight", title: "Dublin to Washington Dulles, EI 117", supplier: "Aer Lingus", ref: "EI117-" + gDep.slice(5).replace("-", ""), date: gDep, status: "confirmed" },
      { kind: "hotel", title: "Wyndham Garden Washington DC Area, Hyattsville, Maryland", supplier: "Expedia TAAP", ref: "EXP-7734120", date: gDep, status: "confirmed" },
      { kind: "transfer", title: "Private transfer, Dulles to hotel", supplier: "Capital Transfers", ref: "HT-552019", date: gDep, status: "confirmed" },
      { kind: "excursion", title: "Smithsonian and Capitol guided day", supplier: "Viator", ref: "VI-88213", date: addDays(gDep, 2), status: "confirmed" },
      { kind: "flight", title: "Washington Dulles to Dublin, EI 118", supplier: "Aer Lingus", ref: "EI118-" + addDays(gDep, 7).slice(5).replace("-", ""), date: addDays(gDep, 7), status: "confirmed" },
    ],
    tasks: [{ id: "tk-g1", text: "Check all supplier documents", done: false, owner: "orla" }, { id: "tk-g2", text: "Release travel pack", done: false, owner: "orla" }],
  }, 0));
  const plan: [number, number, number][] = [
    // [traveller index, departs in days, nights]
    [12, 2, 7], [19, 3, 4], [27, 5, 10], [31, 6, 7], [38, 9, 14], [44, 12, 7], [49, 16, 4], [55, 20, 9], [61, 27, 7], [67, 33, 10],
    [70, 41, 7], [74, 48, 14], [79, 55, 7], [83, 63, 9], [86, 78, 7], [88, 95, 12], [90, 110, 7], [92, 140, 10], [94, 170, 14], [96, 210, 7],
    [15, -3, 7], [22, -5, 4], [26, -1, 7], [33, -9, 10], [36, -16, 7], [42, -25, 14], [45, -40, 7], [51, -2, 3], [57, 1, 7],
  ];
  plan.forEach(([k, dep, nights], j) => {
    const t = travellers[k];
    const pool = t.brand === "solo" ? DESTS.filter((d) => d.region === "Escorted" || d.region === "Cruise" || d.region === "City break") : DESTS.filter((d) => d.dest !== "Washington DC");
    const d = pool[(j * 5 + 3) % pool.length];
    bookings.push(mkBooking({ travellerId: t.id, dest: d.dest, depart: addDays(today, dep), nights }, bookings.length));
  });
  // Bookings created from accepted quotes.
  enquiries.filter((e) => e.stage === "booked").forEach((e) => {
    const q = quotes.find((x) => x.id === e.quoteId);
    const b = mkBooking({ travellerId: e.travellerId, dest: e.destination, depart: e.start, nights: 7, sell: q?.sell, cost: q?.cost, quoteId: q?.id, enquiryId: e.id }, bookings.length);
    bookings.push(b);
    e.bookingId = b.id;
  });
  // Solo Travel group places, on the Sicily departures.
  const groupBooked: Record<string, number> = {};
  GROUPS.forEach((g) => g.dates.forEach((d) => (groupBooked[d.id] = d.booked)));
  bookings.filter((b) => b.brand === "solo" && b.type === "Escorted" && b.dest === "Sicily").forEach((b, i) => {
    b.groupDepartureId = "sicily";
    b.groupDateId = GROUPS[0].dates[i % 2].id;
  });
  while (bookings.length < 35) {
    const t = travellers[(bookings.length * 11) % 100];
    const d = DESTS[bookings.length % DESTS.length];
    bookings.push(mkBooking({ travellerId: t.id, dest: d.dest, depart: addDays(today, 180 + bookings.length * 6), nights: 7 }, bookings.length));
  }
  // Campaign enquiries that booked: Albania's one booking, and Story E's honeymoons at their real prices.
  enquiries.filter((e) => (e.campaignId === "cmp-albania" || e.campaignId === "cmp-honeymoon") && e.stage === "booked" && !e.bookingId).forEach((e) => {
    const h = honeymoon.find(([k]) => travellers[k].id === e.travellerId);
    const b = mkBooking({ travellerId: e.travellerId, dest: e.destination, depart: e.start, nights: h ? 10 : 7, enquiryId: e.id, sell: h?.[2], cost: h?.[3] }, bookings.length);
    bookings.push(b);
    e.bookingId = b.id;
  });

  /* documents */
  const docs: TravelDoc[] = [];
  const g = bookings[0];
  docs.push(
    {
      id: "doc-gleeson-transfer", bookingId: g.id, kind: "Transfer voucher", supplier: "Capital Transfers", received: addDays(today, -1), ref: "HT-552019", status: "discrepancy", version: 1,
      fields: [
        { label: "Lead passenger", booking: "Mr Patrick Gleeson", doc: "Mr Patrick Gleeson", critical: true },
        { label: "Passengers", booking: "2 adults", doc: "2 adults", critical: true },
        { label: "Booking reference", booking: "HT-552019", doc: "HT-552019", critical: true },
        { label: "Pick-up", booking: `Washington Dulles (IAD), EI 117, ${gDep}, 13:40`, doc: `Washington Dulles (IAD), EI 117, ${gDep}, 13:40`, critical: true },
        { label: "Drop-off property", booking: "Wyndham Garden Washington DC Area", doc: "Wyndham Garden Washington North", critical: true },
        { label: "Drop-off address", booking: "4095 Powder Mill Road, Hyattsville, MD 20705", doc: "8727 Colesville Road, Silver Spring, MD 20910", critical: true },
        { label: "Vehicle", booking: "Private sedan, 2 cases", doc: "Private sedan, 2 cases", critical: false },
        { label: "Amount", booking: "€165.00", doc: "€165.00", critical: false },
      ],
    },
    {
      id: "doc-gleeson-hotel", bookingId: g.id, kind: "Hotel voucher", supplier: "Expedia TAAP", received: addDays(today, -2), ref: "EXP-7734120", status: "ok", version: 1,
      fields: [
        { label: "Guests", booking: "Patrick Gleeson, Mary Gleeson", doc: "Patrick Gleeson, Mary Gleeson", critical: true },
        { label: "Property", booking: "Wyndham Garden Washington DC Area", doc: "Wyndham Garden Washington DC Area", critical: true },
        { label: "Address", booking: "4095 Powder Mill Road, Hyattsville, MD 20705", doc: "4095 Powder Mill Road, Hyattsville, MD 20705", critical: true },
        { label: "Dates", booking: `${gDep} to ${addDays(gDep, 7)}, 7 nights`, doc: `${gDep} to ${addDays(gDep, 7)}, 7 nights`, critical: true },
        { label: "Room", booking: "Two queen beds, accessible, ground floor", doc: "Two queen beds, accessible, ground floor", critical: true },
        { label: "Board", booking: "Room only", doc: "Room only", critical: false },
      ],
    },
    {
      id: "doc-gleeson-ticket", bookingId: g.id, kind: "E-ticket", supplier: "Aer Lingus", received: addDays(today, -5), ref: "EI-0532219", status: "ok", version: 1,
      fields: [
        { label: "Passengers", booking: "GLEESON/PATRICK MR, GLEESON/MARY MRS", doc: "GLEESON/PATRICK MR, GLEESON/MARY MRS", critical: true },
        { label: "Outbound", booking: `EI 117 DUB-IAD ${gDep} 11:10`, doc: `EI 117 DUB-IAD ${gDep} 11:10`, critical: true },
        { label: "Return", booking: `EI 118 IAD-DUB ${addDays(gDep, 7)} 17:55`, doc: `EI 118 IAD-DUB ${addDays(gDep, 7)} 17:55`, critical: true },
        { label: "Baggage", booking: "1 x 23kg each", doc: "1 x 23kg each", critical: false },
      ],
    },
  );
  // The next week of departures: vouchers and invoices for Verity to check.
  bookings.slice(1).filter((b) => b.status === "ready" || b.status === "docs").forEach((b, i) => {
    docs.push({
      id: `doc-${b.id}`, bookingId: b.id, kind: i % 3 === 2 ? "Supplier invoice" : "Hotel voucher", supplier: b.items[1].supplier, received: addDays(today, -between(1, 8)), ref: b.items[1].ref, status: b.status === "ready" ? "approved" : "ok", version: 1,
      fields: [
        { label: "Guests", booking: b.paxNames.join(", "), doc: b.paxNames.join(", "), critical: true },
        { label: "Property", booking: b.items[1].title, doc: b.items[1].title, critical: true },
        { label: "Dates", booking: `${b.depart} to ${b.ret}`, doc: `${b.depart} to ${b.ret}`, critical: true },
        { label: i % 3 === 2 ? "Invoice amount" : "Board", booking: i % 3 === 2 ? `€${(b.cost * 0.6).toFixed(2)}` : "Bed and breakfast", doc: i % 3 === 2 ? `€${(b.cost * 0.6).toFixed(2)}` : "Bed and breakfast", critical: false },
      ],
    });
  });

  /* payments */
  const payments: Payment[] = [];
  let pn = 0;
  bookings.forEach((b) => {
    const dep = b.status === "provisional" ? 0 : Math.round(b.sell * 0.2 / 10) * 10;
    const balDue = addDays(b.depart, -56);
    const isPast = Date.parse(balDue) < Date.parse(today);
    if (dep) payments.push({ id: `pay-${pn++}`, bookingId: b.id, kind: "deposit", party: b.paxNames[0], amount: dep, due: b.created, paid: b.created, method: "Card", reconciled: true });
    const balPaid = isPast && !["balance"].includes(b.status);
    payments.push({ id: `pay-${pn++}`, bookingId: b.id, kind: "balance", party: b.paxNames[0], amount: b.sell - dep, due: balDue, paid: balPaid ? addDays(balDue, -between(0, 6)) : undefined, method: balPaid ? pick(["Card", "Bank transfer"]) : undefined, reconciled: balPaid });
    b.items.slice(0, 2).forEach((it, k) => {
      const amt = Math.round((b.cost * (k === 0 ? 0.32 : 0.6)) / 10) * 10;
      const due = addDays(b.depart, k === 0 ? -70 : -35);
      const paid = Date.parse(due) < Date.parse(today);
      payments.push({ id: `pay-${pn++}`, bookingId: b.id, kind: "supplier", party: it.supplier, amount: amt, due, paid: paid ? due : undefined, method: paid ? "Bank transfer" : undefined, reconciled: paid });
    });
    if (b.type === "Cruise") payments.push({ id: `pay-${pn++}`, bookingId: b.id, kind: "commission", party: b.items[1].supplier, amount: Math.round(b.sell * 0.1), due: addDays(b.ret, 30), paid: b.status === "returned" ? addDays(b.ret, 20) : undefined, reconciled: b.status === "returned" });
  });
  // Two customers are late with balances; the balance reminders act on them.
  bookings.filter((b) => b.status === "balance").slice(0, 2).forEach((b) => {
    const p = payments.find((x) => x.bookingId === b.id && x.kind === "balance");
    if (p) p.due = addDays(today, -between(2, 6));
  });
  // A refund for a cancelled excursion.
  payments.push({ id: `pay-${pn++}`, bookingId: bookings[5].id, kind: "refund", party: bookings[5].paxNames[0], amount: 140, due: addDays(today, 3), reconciled: false });

  /* audiences */
  const audiences: Audience[] = [
    { id: "aud-medcruise", name: "Previous Mediterranean cruise customers", filter: { cruise: true, consent: true }, created: addDays(today, -60), note: "Anyone who has cruised with us, email consent" },
    { id: "aud-albania", name: "Customers interested in Albania", filter: { dest: "Albanian Riviera", consent: true }, created: addDays(today, -20), note: "Albania enquiries and beach lovers" },
    { id: "aud-nosupp", name: "Solo travellers seeking no single supplement", filter: { solo: true, consent: true, brand: "solo" }, created: addDays(today, -30), note: "Solo Travel database" },
    { id: "aud-september", name: "Repeat September holidaymakers", filter: { month: 9, consent: true }, created: addDays(today, -21), note: "Usually travel in September" },
    { id: "aud-returned", name: "Customers who returned recently", filter: { returnedWithinDays: 30, consent: true }, created: addDays(today, -5), note: "Back in the last 30 days" },
    { id: "aud-unconverted", name: "Unconverted quotes requiring follow-up", filter: { unconverted: true, consent: true }, created: addDays(today, -3), note: "Quoted, no decision" },
  ];

  const tasks: Task[] = [
    { id: "task-1", title: "Send the Murphy proposal", due: addDays(today, 1), owner: "niamh", page: "Builder", focus: { itineraryId: "it-murphy" }, done: false },
    { id: "task-2", title: "Resolve the Gleeson transfer voucher", due: today, owner: "orla", page: "Documents", focus: { docId: "doc-gleeson-transfer" }, done: false },
    { id: "task-3", title: "Call Margaret Hayes about Sicily", due: today, owner: "fiona", page: "Enquiries", focus: { enquiryId: "enq-hayes" }, done: false },
    { id: "task-4", title: "September idea for Sarah Brennan", due: addDays(today, 2), owner: "aisling", page: "Travellers", focus: { travellerId: "tr-brennan" }, done: false },
  ];

  const automations: Automation[] = [
    { id: "au-assign", name: "New enquiry assignment", trigger: "A new enquiry arrives from any channel", action: "Assign by destination expertise and workload, then post in Teams", on: true, runs: 214, last: addDays(today, 0), agent: "Helios", setting: "Round robin within specialism", options: ["Round robin within specialism", "Least busy consultant", "Always ask Deirdre"] },
    { id: "au-followup", name: "Quote follow-up", trigger: "A quote has had no reply", action: "Draft a personal follow-up for the consultant to approve", on: true, runs: 96, last: addDays(today, -1), agent: "Echo", setting: "After 48 hours", options: ["After 24 hours", "After 48 hours", "After 72 hours"] },
    { id: "au-balance", name: "Balance reminders", trigger: "A customer balance is due", action: "Send a reminder with a payment link, copy to Vertical", on: true, runs: 58, last: addDays(today, -1), agent: "Ledger", setting: "14 and 3 days before due", options: ["14 and 3 days before due", "7 days before due", "On the due date"] },
    { id: "au-invoice", name: "Supplier invoice matching", trigger: "A supplier invoice lands in the accounts inbox", action: "Match it to the booking and flag any difference over €5", on: true, runs: 341, last: addDays(today, 0), agent: "Ledger", setting: "Flag differences over €5", options: ["Flag any difference", "Flag differences over €5", "Flag differences over €25"] },
    { id: "au-docs", name: "Pre-departure document check", trigger: "A booking departs within 14 days", action: "Compare every voucher and ticket with the booking", on: true, runs: 122, last: addDays(today, 0), agent: "Verity", setting: "14 days before departure", options: ["21 days before departure", "14 days before departure", "7 days before departure"] },
    { id: "au-pack", name: "Travel pack preparation", trigger: "All documents for a booking pass the check", action: "Assemble the branded travel pack and hold it for release", on: true, runs: 88, last: addDays(today, -1), agent: "Verity", setting: "Hold for ops approval", options: ["Hold for ops approval", "Release automatically"] },
    { id: "au-feedback", name: "Post-holiday feedback", trigger: "A customer returns home", action: "Send a short feedback form two days later", on: true, runs: 77, last: addDays(today, -2), agent: "Echo", setting: "2 days after return", options: ["1 day after return", "2 days after return", "7 days after return"] },
    { id: "au-repeat", name: "Repeat booking opportunities", trigger: "A customer is near their usual booking month", action: "Suggest a where-next idea to their consultant", on: false, runs: 0, last: "", agent: "Compass", setting: "8 weeks before usual month", options: ["6 weeks before usual month", "8 weeks before usual month", "12 weeks before usual month"] },
  ];

  const social: SocialPost[] = [
    { id: "so-1", brand: "freedom", date: addDays(today, 1), channel: "Instagram", title: "Ksamil in September: the water at 24°C", status: "scheduled" },
    { id: "so-2", brand: "solo", date: addDays(today, 2), channel: "Facebook", title: "Meet Tomás, your Sicily tour leader", status: "scheduled" },
    { id: "so-3", brand: "freedom", date: addDays(today, 3), channel: "Instagram", title: "Rome, Naples and a cruise home via Barcelona", status: "draft" },
    { id: "so-4", brand: "solo", date: addDays(today, 5), channel: "Instagram", title: "No single supplement: what that really means", status: "draft" },
    { id: "so-5", brand: "freedom", date: addDays(today, -2), channel: "Facebook", title: "Holiday World Show: see us at stand 42", status: "posted" },
    { id: "so-6", brand: "freedom", date: addDays(today, 6), channel: "TikTok", title: "Three days in Puglia, packed into 30 seconds", status: "draft" },
    { id: "so-7", brand: "solo", date: addDays(today, -4), channel: "Instagram", title: "Vietnam group photo from Hoi An", status: "posted" },
  ];

  return { travellers, enquiries, itineraries, quotes, bookings, docs, payments, campaigns, audiences, tasks, automations, social, groupBooked };
}
