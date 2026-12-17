/* Freedom Travel × Pulse: one typed model for the whole travel workspace.
   Brands → Consultants → Travellers → Enquiries → Itineraries → Components →
   Quotes → Bookings → Documents → Payments → Campaigns → Tasks.
   Everything here is fictional demonstration data. */

export type BrandId = "freedom" | "solo";
export type BrandFilter = "all" | BrandId;
export type Role = "md" | "consultant" | "ops" | "traveller";

export type Staff = {
  id: string;
  name: string;
  role: string;
  brand: BrandId | "both";
  dept: "management" | "sales" | "ops" | "accounts" | "marketing";
};

export type TripHistory = {
  year: number;
  month: number; // 1-12
  dest: string;
  country: string;
  region: Region;
  type: TripType;
  hotel: string;
  spend: number;
  rating: number; // 1-5
  note?: string;
};

export type Region = "Mediterranean" | "Long-haul" | "City break" | "Cruise" | "Sun" | "Escorted";
export type TripType = "Multi-centre" | "Cruise" | "Sun" | "City break" | "Honeymoon" | "Escorted" | "Worldwide" | "Luxury";

export type Traveller = {
  id: string;
  first: string;
  last: string;
  name: string;
  email: string;
  phone: string;
  town: string;
  brand: BrandId;
  household: { name: string; rel: string; id?: string }[];
  since: number;
  consultant: string;
  interests: string[];
  airports: string[];
  airlines: string[];
  cabin: string;
  room: string;
  board: string;
  hotelStyle: string;
  months: number[];
  budget: [number, number];
  trips: TripHistory[];
  favourites: string[];
  passport: { name: string; expires: string }[];
  access?: string;
  dietary?: string;
  feedback: { date: string; score: number; text: string }[];
  comms: { date: string; channel: Channel; by: string; text: string }[];
  consent: { email: boolean; sms: boolean; whatsapp: boolean };
  solo: boolean;
};

export type Channel = "Email" | "Phone" | "WhatsApp" | "Walk-in" | "Teams" | "Instagram" | "Website";

export type Stage = "new" | "consult" | "sourcing" | "quoted" | "followup" | "deposit" | "booked" | "lost";
export type Source = "Email" | "Phone" | "Walk-in" | "Website" | "Instagram" | "Facebook" | "WhatsApp" | "Referral" | "Holiday show";

export type LogEntry = { at: string; by: string; text: string };

export type Enquiry = {
  id: string;
  ref: string;
  travellerId: string;
  brand: BrandId;
  source: Source;
  campaignId?: string;
  consultant: string;
  stage: Stage;
  type: TripType;
  destination: string;
  region: Region;
  flexibility: string;
  adults: number;
  children: number;
  airport: string;
  start: string;
  end: string;
  budget: number;
  accommodation: string;
  requests: string;
  nextAction: string;
  nextDue: string;
  created: string;
  value: number;
  lostReason?: string;
  itineraryId?: string;
  quoteId?: string;
  bookingId?: string;
  groupDepartureId?: string;
  log: LogEntry[];
  reminders: { at: string; text: string }[];
};

export type Kind = "flight" | "hotel" | "rail" | "transfer" | "cruise" | "car" | "excursion" | "insurance" | "custom";
export type CompStatus = "confirmed" | "held" | "quote" | "unconfirmed";

export type Component = {
  id: string;
  kind: Kind;
  title: string;
  detail: string;
  supplier: string;
  start: string; // ISO date
  end?: string; // ISO date, stays and cruises
  time?: string; // HH:MM departure or check-in
  arrive?: string; // HH:MM arrival
  from?: string; // city or code
  to?: string;
  city?: string; // where a stay or excursion happens
  pax: number;
  cost: number; // net for all passengers
  status: CompStatus;
  ref?: string;
  propertyId?: string;
  cruiseId?: string;
  room?: string;
  board?: string;
  cancel?: string;
  photo?: string;
  at?: [number, number];
  ports?: string[];
};

export type Pricing = { mode: "fixed" | "margin"; sell: number; marginPct: number };

export type Itinerary = {
  id: string;
  name: string;
  travellerId: string;
  enquiryId?: string;
  brand: BrandId;
  consultant: string;
  pax: number;
  paxNames: string[];
  start: string;
  end: string;
  budget: number;
  airport: string;
  components: Component[];
  pricing: Pricing;
  version: number;
  updated: string;
  variantOf?: string;
  status: "draft" | "quoted" | "booked";
};

export type QuoteStatus = "draft" | "sent" | "viewed" | "changes" | "accepted" | "expired" | "declined";

export type Quote = {
  id: string;
  ref: string;
  itineraryId?: string;
  travellerId: string;
  enquiryId?: string;
  brand: BrandId;
  title: string;
  dest: string;
  sell: number;
  cost: number;
  depositPct: number;
  version: number;
  versions: { v: number; at: string; sell: number; note: string }[];
  status: QuoteStatus;
  sent?: string;
  expires: string;
  consultant: string;
  depart: string;
  photo: string;
  changeRequest?: string;
};

export type BookingStatus = "provisional" | "deposit" | "supplier" | "balance" | "docs" | "ready" | "travelling" | "returned";

export type BookingItem = { kind: Kind; title: string; supplier: string; ref: string; date: string; status: "confirmed" | "pending" };

export type Booking = {
  id: string;
  ref: string;
  verticalRef: string;
  quoteId?: string;
  itineraryId?: string;
  enquiryId?: string;
  travellerId: string;
  brand: BrandId;
  title: string;
  dest: string;
  region: Region;
  type: TripType;
  depart: string;
  ret: string;
  pax: number;
  paxNames: string[];
  sell: number;
  cost: number;
  status: BookingStatus;
  consultant: string;
  opsOwner: string;
  items: BookingItem[];
  tasks: { id: string; text: string; done: boolean; owner: string }[];
  handover: "sales" | "ops";
  docs: "pending" | "checked" | "issue" | "released";
  groupDepartureId?: string;
  groupDateId?: string;
  created: string;
  comms: { date: string; channel: Channel; by: string; text: string }[];
};

export type DocField = { label: string; booking: string; doc: string; critical: boolean };
export type DocStatus = "unchecked" | "ok" | "discrepancy" | "requested" | "corrected" | "approved";

export type TravelDoc = {
  id: string;
  bookingId: string;
  kind: "Transfer voucher" | "Hotel voucher" | "E-ticket" | "Supplier invoice" | "Cruise ticket" | "Rail ticket";
  supplier: string;
  received: string;
  ref: string;
  fields: DocField[];
  status: DocStatus;
  version: number;
  request?: string;
};

export type PayKind = "deposit" | "balance" | "supplier" | "refund" | "commission";

export type Payment = {
  id: string;
  bookingId: string;
  kind: PayKind;
  party: string;
  amount: number;
  due: string;
  paid?: string;
  method?: string;
  reconciled: boolean;
};

export type Campaign = {
  id: string;
  name: string;
  brand: BrandId;
  channel: "Instagram" | "Email" | "Facebook" | "Google" | "WhatsApp" | "Event";
  owner: string;
  start: string;
  end: string;
  spend: number;
  reach: number;
  clicks: number;
  status: "live" | "scheduled" | "ended" | "draft";
  audienceId?: string;
  blurb: string;
  photo: string;
};

export type AudienceFilter = {
  dest?: string;
  minSpend?: number;
  month?: number;
  cruise?: boolean;
  solo?: boolean;
  interest?: string;
  sinceMonths?: number; // months since last trip, at least
  returnedWithinDays?: number;
  unconverted?: boolean;
  consent: boolean;
  brand?: BrandFilter;
};

export type Audience = { id: string; name: string; filter: AudienceFilter; created: string; note: string };

export type Task = { id: string; title: string; due: string; owner: string; page: string; focus?: Record<string, string>; done: boolean };

export type Audit = { id: string; at: string; by: string; text: string; ref?: string };

export type Automation = { id: string; name: string; trigger: string; action: string; on: boolean; runs: number; last: string; agent: string; setting: string; options: string[] };

export type SocialPost = { id: string; brand: BrandId; date: string; channel: "Instagram" | "Facebook" | "TikTok"; title: string; status: "draft" | "scheduled" | "posted" };

export type Offer = {
  supplier: string;
  room: string;
  board: string;
  cancel: string;
  refundable: boolean;
  taxes: string;
  net: number;
  available: number;
  equivalent: boolean;
};

export type Property = {
  id: string;
  name: string;
  city: string;
  country: string;
  address: string;
  at: [number, number];
  stars: number;
  style: string;
  photo: string;
  rating: number;
  nights: number; // the nights the seeded offers are priced for
  checkIn: string;
  offers: Offer[];
  features: string[];
};

export type CruisePort = { day: number; port: string; arrive: string; depart: string; at: [number, number] };

export type Cruise = {
  id: string;
  line: string;
  ship: string;
  name: string;
  region: string;
  from: string;
  to: string;
  start: string;
  nights: number;
  ports: CruisePort[];
  cabins: { type: string; pp: number; soloSupp: number; left: number }[];
  inclusions: string[];
  photo: string;
  content: string; // Widgety-style descriptive content, separate from availability
  supplier: string;
};

export type GroupDate = { id: string; start: string; end: string; capacity: number; booked: number; price: number; singleSupp: number; leader: string };
export type GroupDeparture = { id: string; name: string; dest: string; nights: number; photo: string; blurb: string; highlights: string[]; dates: GroupDate[]; manifest: Record<string, string[]> };
