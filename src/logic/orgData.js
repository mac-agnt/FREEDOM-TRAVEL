/* Agents › Org chart seed for Freedom Travel and Solo Travel: an Irish travel agency of sixteen
   people, office and home, building bespoke holidays, cruises and escorted solo groups.

   Same schema as the org chart design, so its original data can be pasted in:
   DEPTS, ORCH, AGENTS (built with A), EX, ACT, SCENARIOS and DATA.
   Pulse adds a few optional fields, all safe to leave out:
   - DEPTS[].lead: the team lead's id when it is not the team's own id.
   - shape, tint on any agent: its AgentFace. An agent whose id is an AGENT_DEFS id
     takes that agent's real shape and tint, and Message opens its chat in Agents › Team.
   - ask on any other agent: what its Message button asks Helios instead.
   Team colours are the agent tints in FACE_TINTS, so the chart adds no new colours.

   The team leads that are real Pulse agents keep the template's AGENT_DEFS ids:
   stock = Atlas, ops = Verity, visits = Echo, credit = Ledger, counter = Compass,
   briefing = the morning brief, close = the month-end group. Muse has no AGENT_DEFS id. */
import { AGENT_DEFS, FACE_SHAPES, FACE_TINTS } from "./data";

const TINT = Object.fromEntries(FACE_TINTS.map((t) => [t[1], { tint: t[0], color: t[2] }]));
const REAL = Object.fromEntries(AGENT_DEFS.map((a) => [a.id, a]));
const nameOf = (id, fallback) => (REAL[id] && REAL[id].name) || fallback;
const roleOf = (id, fallback) => (REAL[id] && REAL[id].role) || fallback;

/* Left to right as a holiday runs: your office, the enquiry, the design, the customer, the paperwork, the money, then marketing. */
export const DEPTS = [
  { id: "office", short: "Office", name: "Managing Director's office", lead: "briefing", ...TINT.Lemon },
  { id: "sales", short: "Enquiries", name: "Enquiries & Sales", lead: "visits", ...TINT.Coral },
  { id: "design", short: "Design", name: "Travel Design & Suppliers", lead: "stock", ...TINT.Mint },
  { id: "customers", short: "Customers", name: "Customers & Solo Travel", lead: "counter", ...TINT.Teal },
  { id: "operations", short: "Documents", name: "Documents & Operations", lead: "ops", ...TINT.Violet },
  { id: "finance", short: "Payments", name: "Payments & Accounts", lead: "credit", ...TINT.Tangerine },
  { id: "marketing", short: "Marketing", name: "Marketing", lead: "muse", ...TINT.Sky },
];

const leadOf = (dept) => {
  const d = DEPTS.find((x) => x.id === dept);
  return d ? d.lead || d.id : dept;
};

export const STATUS = { live: "Live", idle: "Idle", approval: "Waiting on a person", planned: "Planned" };

export const ORCH = {
  id: "orch", kind: "orch", dept: null, name: "Helios", status: "live",
  role: "Routes every signal to the right team",
  summary: "Reads every email, WhatsApp, website enquiry and supplier notice as it lands, decides which team owns it and hands it over with the booking attached. It tracks each one to done. Anything that writes to a customer, pays a supplier or changes a price waits for a person.",
  triggers: ["Email to info@ or a consultant's inbox", "WhatsApp from a customer", "Website or Instagram enquiry", "The 02:00 sweep and the 07:00 brief", "A team lead escalates"],
  tools: ["Outlook", "WhatsApp", "Website", "Instagram", "Vertical", "Teams"],
  outputs: "A routed task with an owner, a due time and the booking it belongs to.",
  gate: "Customer messages, supplier payments and anything over €5,000 always wait for Ciara or Deirdre.",
  handoffs: [],
  shape: "wide-eyed", tint: TINT.Lime.tint,
};

/* What the orchestrator does, for its card. */
export const DUTIES = [
  ["Reads every email, WhatsApp and enquiry", "M4 6h16v12H4z M4 7l8 6 8-6"],
  ["Routes each task to the team that owns it", "M16 3h5v5 M4 20 21 3 M21 16v5h-5 M15 15l6 6 M4 4l5 5"],
  ["Holds anything customer-facing for your yes", "M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6z M9 12l2 2 4-4"],
];

const A = (id, dept, name, role, status, summary, triggers, tools, outputs, handoffs, gate, extra) => {
  const real = REAL[id];
  return {
    id, dept, kind: id === leadOf(dept) ? "head" : "sub", name, role, status, summary, triggers, tools, outputs,
    handoffs: handoffs || [], gate: gate || "",
    shape: (extra && extra.shape) || (real && real.shape) || "",
    tint: (extra && extra.tint) || (real && real.tint) || "",
    ...(extra || {}),
  };
};

export const AGENTS = [
  /* Managing Director's office */
  A("briefing", "office", nameOf("briefing", "Morning Brief"), roleOf("briefing", "Reads both brands every morning and tells you what matters"), "idle",
    "Reads Vertical, Outlook, WhatsApp and the supplier inboxes overnight and posts the 07:00 brief to Home. This morning it put the Gleeson voucher and the Murphy proposal in front of you and left the rest alone.",
    ["Every weekday at 07:00", "A team lead escalates overnight"], ["Vertical", "Outlook", "WhatsApp", "Approvals"],
    "One brief with at most three things that need you, each with one action.", ["office.approvals", "office.report"]),
  A("office.approvals", "office", "Approval Router", "Sends each approval to the right person", "live",
    "Runs every request through the approval rules: proposals and supplier payments over €5,000 go to Ciara, the rest to Deirdre. Each decision is written as the person who made it.",
    ["An approval is raised", "A request sits unanswered for 4 hours"], ["Approvals", "Tasks", "Outlook"],
    "Each request in the right queue, with its owner and due time.", ["briefing"],
    "It routes requests. Only a person approves them.", { ask: "What needs my decision today?" }),
  A("office.report", "office", "Weekly Report", "Writes Monday's one-pager by brand", "idle",
    "Pulls last week's bookings, enquiries and gross profit for Freedom Travel and Solo Travel separately, flags anything that moved more than 10% and sends one page to the management team.",
    ["Mondays at 08:00"], ["Vertical", "Tasks", "Outlook"],
    "A one-page report by brand, filed against the week.", ["close"], "",
    { ask: "What was gross profit by brand last week?" }),
  A("office.cover", "office", "Christmas Cover", "Keeps the holiday rota and out-of-hours line covered", "idle",
    "Lists who is in each day over Christmas and New Year, which departures fall on those days and who holds the out-of-hours phone.",
    ["Fridays at 16:00", "Someone books leave"], ["Calendar", "Teams", "Tasks"],
    "A cover rota with every departure day staffed.", ["ops"], "",
    { ask: "Who is covering departures over Christmas?" }),

  /* Enquiries & Sales */
  A("visits", "sales", "Echo", "Follows up every quote and every returned traveller", "live",
    "Finds quotes with no reply after 48 hours and drafts a follow-up for the consultant who sent them. Three are drafted this morning, Kenny's Lanzarote quote among them. It also asks returned travellers how it went.",
    ["A quote goes 48 hours without a reply", "A customer gets home"], ["Vertical", "Outlook", "WhatsApp", "Tasks"],
    "A follow-up draft in the consultant's voice, parked until they send it.", ["sales.enquiries", "customers.feedback"],
    "It drafts. The consultant sends."),
  A("sales.enquiries", "sales", "Enquiry Desk", "Answers new enquiries within minutes", "live",
    "Replies to every website, email and Instagram enquiry, asks the three questions a consultant always needs (dates, budget, who is travelling) and opens the enquiry in Vertical. 14 answered today.",
    ["Website or email enquiry", "An Instagram message", "An enquiry after 17:30"], ["Website", "Instagram", "Outlook", "Vertical"],
    "A first reply and an enquiry in Vertical with the details filled in.", ["sales.assign", "stock"],
    "First replies never quote a price.", { ask: "Who enquired this week?" }),
  A("sales.assign", "sales", "Consultant Match", "Gives each enquiry to the right consultant", "live",
    "Sends cruises to Conor, honeymoons to Aisling, multi-centre trips to Niamh, worldwide to Sinéad and solo enquiries to Fiona, and checks they have room in their week.",
    ["A new enquiry is qualified"], ["Vertical", "Calendar", "Teams"],
    "An owner on every enquiry within the hour.", ["stock", "counter"], "",
    { ask: "Which consultant has the most open enquiries?" }),
  A("sales.walkins", "sales", "Walk-ins & Calls", "Logs every walk-in and phone call", "idle",
    "Turns Clodagh's notes from the front desk and the phone line into enquiries in Vertical, so nothing said at the counter is lost.",
    ["A call is logged", "A walk-in is noted"], ["Phone line", "Vertical"],
    "An enquiry or a note on the customer's record.", ["sales.assign"], "",
    { ask: "How many walk-ins did we have this week?" }),

  /* Travel Design & Suppliers */
  A("stock", "design", "Atlas", "Builds itineraries and compares supplier rates", "live",
    "Builds the trip from the enquiry and compares the same room across the bedbanks. For the Murphys it priced Hotel Artemide in Rome from €690 on Hotelbeds to €895 on Expedia TAAP, and put Rome, Naples, the MSC cruise and Barcelona together in under an hour.",
    ["An enquiry is assigned", "A consultant asks for options"], ["Hotelbeds", "WebBeds", "RateHawk", "Expedia TAAP", "MSC Cruises"],
    "A priced itinerary with the cheapest sound option for each part, ready for the consultant to check and book.", ["design.proposals", "design.rates"],
    "It compares and drafts. A consultant checks the price again and books."),
  A("design.rates", "design", "Rate Compare", "Checks the same hotel across every bedbank", "live",
    "Runs one search across Hotelbeds, WebBeds, RateHawk and Expedia TAAP instead of six or seven separate logins, and shows the gap. The Rome hotel had a €205 spread.",
    ["A hotel is added to a trip", "A price is more than a day old"], ["Hotelbeds", "WebBeds", "RateHawk", "Expedia TAAP"],
    "One table of rates for the same room and dates.", ["stock"],
    "Rates are rechecked before anything is booked.", { ask: "What did the Rome hotel cost on each bedbank?" }),
  A("design.cruise", "design", "Cruise Content", "Pulls ship, cabin and port details", "idle",
    "Fills in ship, cabin and itinerary details from Widgety and the MSC trade site, so Conor stops copying them by hand.",
    ["A cruise is added to a trip"], ["Widgety", "MSC Cruises", "Files"],
    "Cruise pages with cabins, ports and times filled in.", ["design.proposals"], "",
    { ask: "Which cabins are on the Naples to Barcelona sailing?" }),
  A("design.proposals", "design", "Proposal Writer", "Turns the itinerary into a proposal", "approval",
    "Writes the day-by-day proposal with prices, photos and inclusions. The Murphy proposal at €7,200 is waiting on Ciara.",
    ["An itinerary is priced"], ["Files", "Vertical", "Outlook"],
    "A proposal ready to send, and the booking keyed into Vertical once accepted.", ["office.approvals", "credit"],
    "Proposals over €5,000 are checked by Ciara before they go.", { ask: "Which proposals are waiting to go out?" }),
  A("design.rail", "design", "Rail & Transfers", "Adds trains and transfers between stops", "planned",
    "Will add the high-speed train from Rome to Naples and each arrival transfer to the itinerary, with times that fit the flights.",
    ["A multi-centre trip is drafted"], ["Files", "Vertical"],
    "Trains and transfers slotted into the day plan.", ["stock"], "",
    { ask: "Which trips need a train between stops?" }),

  /* Customers & Solo Travel */
  A("counter", "customers", "Compass", "Remembers every customer and suggests where next", "live",
    "Keeps what each customer liked out of the CRM notes and in front of the consultant. Sarah Brennan loved a small beachfront hotel in the Algarve, so it suggests the Albanian Riviera or Puglia for her September trip.",
    ["A repeat customer gets in touch", "A customer is due their usual holiday"], ["Vertical", "Outlook", "WhatsApp"],
    "A short profile and two or three ideas for where next.", ["sales.assign", "muse"],
    "Suggestions go to the consultant, never straight to the customer."),
  A("customers.feedback", "customers", "Welcome Home", "Asks how the trip went", "live",
    "Messages each customer two days after they get home, logs what they say against the booking and passes anything unhappy to Deirdre the same day.",
    ["Two days after return"], ["WhatsApp", "Outlook", "Vertical"],
    "Feedback on the booking, and a heads-up on any problem.", ["counter", "customers.reviews"], "",
    { ask: "How did customers rate their trips this month?" }),
  A("customers.solo", "customers", "Solo Departures", "Fills Solo Travel group departures", "live",
    "Tracks places on every Solo Travel departure and matches solo enquiries to them. Sicily and the Aeolian Islands has four places left in May, and Margaret Hayes from Galway is asking.",
    ["A solo enquiry lands", "Places drop below five"], ["Vertical", "Website", "Outlook"],
    "Places left per departure and a list of people to offer them to.", ["customers.groups", "sales.assign"],
    "Holding extra places with a supplier needs Róisín's yes.", { ask: "How many places are left on Sicily?" }),
  A("customers.groups", "customers", "Group Manifests", "Keeps each escorted group's details in one place", "idle",
    "Builds the manifest for each Solo Travel group: passports, dietary needs, rooming and emergency contacts, for Pádraig and the tour leader.",
    ["A group is three weeks out"], ["Vertical", "Files"],
    "A manifest and rooming list for the tour leader.", ["ops"], "",
    { ask: "Who is on the May Sicily group?" }),
  A("customers.reviews", "customers", "Reviews", "Asks happy customers for a review", "planned",
    "Will ask for a Google review a week after a good trip, and pass anything unhappy straight to Welcome Home.",
    ["Seven days after a happy return"], ["Outlook", "WhatsApp"],
    "Review requests, and a heads-up on any unhappy reply.", ["customers.feedback"], "",
    { ask: "How are customers rating us?" }),

  /* Documents & Operations */
  A("ops", "operations", "Verity", "Checks every voucher, ticket and invoice against the booking", "live",
    "Reads every supplier voucher, e-ticket and invoice and matches it against the booking in Vertical. This morning it caught the Gleeson transfer voucher naming Wyndham Garden Washington North instead of the Hyattsville hotel, and held the travel pack.",
    ["A supplier document arrives", "Every departure 14 days out"], ["Outlook", "Vertical", "Files"],
    "A checked pack, or a held one with exactly what is wrong.", ["operations.packs", "operations.suppliers"],
    "A held pack is only released by Orla or Deirdre."),
  A("operations.packs", "operations", "Travel Packs", "Puts together each customer's documents", "approval",
    "Gathers tickets, vouchers, insurance and the day plan into one pack and sends it a week before departure. The Gleeson pack is waiting on one corrected voucher.",
    ["Seven days before departure", "Verity clears a booking"], ["Files", "Outlook", "WhatsApp"],
    "One travel pack per booking, sent to the customer.", ["customers.feedback"],
    "Packs only go once Verity has cleared every document.", { ask: "Which travel packs are waiting?" }),
  A("operations.suppliers", "operations", "Supplier Queries", "Asks suppliers to fix their documents", "live",
    "Drafts the correction to the supplier with the booking reference, the right hotel and the address, and chases it until a new voucher lands.",
    ["Verity holds a document"], ["Outlook", "Vertical"],
    "A correction request, and the new document filed when it arrives.", ["ops"], "",
    { ask: "Which suppliers owe us a corrected document?" }),
  A("operations.ticketing", "operations", "Ticketing", "Tracks ticketing deadlines", "idle",
    "Lists every fare with a ticketing deadline in the next seven days for Ciarán, so nothing lapses over a weekend.",
    ["Daily at 08:00"], ["Airline portals", "Vertical"],
    "A short list of tickets to issue today.", ["ops"], "",
    { ask: "Which tickets need issuing this week?" }),
  A("operations.departures", "operations", "Departure Watch", "Watches every trip in the air or on the road", "planned",
    "Will watch flight times for customers travelling and tell the consultant about a delay before the customer rings.",
    ["A customer departs"], ["Airline portals", "WhatsApp"],
    "A message to the consultant when a flight moves.", ["operations.packs"], "",
    { ask: "Who is travelling this week?" }),

  /* Payments & Accounts */
  A("credit", "finance", "Ledger", "Deposits, balances and supplier deadlines", "approval",
    "Tracks every deposit, balance and supplier deadline, and reconciles payments with Vertical each night. The Murphy deposit of €1,500 is due on acceptance, and the Sicily supplier deposit is ready for approval.",
    ["Daily at 11:00", "A payment lands", "A supplier deadline is 7 days out"], ["Vertical", "Bank feed", "Outlook"],
    "Balance reminders and supplier payments, parked for a person to approve.", ["close", "finance.brand"],
    "Payments out always wait for Méabh or Ciara."),
  A("close", "finance", "Month-end close", roleOf("close", "Three agents working the same close"), "live",
    "Three agents working one close in Vertical. December is down to matching the last supplier invoices. Everything else reconciles.",
    ["Last working day at 14:00"], ["Vertical", "Files"],
    "The close pack: payments in, supplier payments out and gross profit by brand.", ["office.report"],
    "The close is signed off by Méabh."),
  A("finance.balances", "finance", "Balance Reminders", "Reminds customers before a balance is due", "live",
    "Sends a friendly reminder 21 and 7 days before a balance falls due, from the consultant's own template.",
    ["21 days before a balance", "7 days before a balance"], ["Vertical", "Outlook"],
    "A reminder in the consultant's name.", ["credit"],
    "Only sends templates Ciara has approved.", { ask: "Which balances are due in the next 21 days?" }),
  A("finance.brand", "finance", "Profit by Brand", "Splits gross profit between the two brands", "idle",
    "Works out gross profit per booking for Freedom Travel and Solo Travel, and by consultant, from Vertical.",
    ["Mondays at 07:30"], ["Vertical"],
    "Gross profit by brand, consultant and campaign.", ["office.report", "muse"], "",
    { ask: "What was gross profit by brand last month?" }),

  /* Marketing */
  A("muse", "marketing", "Muse", "Marketing: audiences, campaigns and what they earned", "live",
    "Follows each enquiry from the post or email that brought it in to the booking and the profit it made. The Albania post on Instagram has brought 41 enquiries and six bookings so far.",
    ["A campaign goes out", "An enquiry names where it came from"], ["Instagram", "Website", "Vertical", "Outlook"],
    "Bookings and gross profit by campaign, and the next audience to talk to.", ["marketing.audiences", "marketing.calendar"],
    "Nothing is posted or emailed without Darragh's yes.", { ask: "What did the Albania campaign earn?" }),
  A("marketing.audiences", "marketing", "Audiences", "Builds follow-up lists from real enquiries", "approval",
    "Lists the people who enquired about Albania, didn't book and gave marketing consent, so Darragh can follow up with them. 29 people so far.",
    ["A campaign ends", "Darragh asks for a list"], ["Vertical", "Instagram"],
    "A consented audience ready to use.", ["muse"],
    "Only people who gave marketing consent are ever included.", { ask: "Who enquired about Albania and hasn't booked?" }),
  A("marketing.calendar", "marketing", "Social Calendar", "Plans posts across both brands", "idle",
    "Keeps the posting plan for Freedom Travel and Solo Travel, with the January sale, the Albania follow-up and the 2027 solo departures.",
    ["Wednesdays at 12:00"], ["Instagram", "Calendar"],
    "Next fortnight's posts with a draft for each.", ["muse"], "",
    { ask: "What is going out on Instagram next week?" }),
  A("marketing.newsletter", "marketing", "Newsletter", "Drafts the monthly email", "planned",
    "Will draft the monthly email from the best-selling trips and the departures with places left.",
    ["First Monday of the month"], ["Outlook", "Vertical"],
    "A draft newsletter for Darragh.", ["muse"], "",
    { ask: "What should go in January's newsletter?" }),
];

/* Faces: agents without a real Pulse face take their team's tint and a shape no one else in the team has. */
const SHAPES = FACE_SHAPES.map((s) => s[0]);
DEPTS.forEach((d, di) => {
  const team = AGENTS.filter((a) => a.dept === d.id);
  const used = new Set(team.map((a) => a.shape).filter(Boolean));
  let k = di * 5;
  team.forEach((a) => {
    if (!a.tint) a.tint = d.tint;
    if (a.shape) return;
    while (used.has(SHAPES[k % SHAPES.length])) k++;
    a.shape = SHAPES[k % SHAPES.length];
    used.add(a.shape);
    k++;
  });
});

/* What each agent handles, for the inspector. */
export const EX = {
  "orch": ["Routing every new signal", "Holding drafts for approval", "The 02:00 overnight sweep"],
  "briefing": ["The 07:00 brief", "What needs you today", "Overnight changes"],
  "office.approvals": ["Approvals over €5,000", "Reminders on open requests", "Decision history"],
  "office.report": ["Monday's one-pager", "Profit by brand", "Moves over 10%"],
  "office.cover": ["Christmas rota", "Out-of-hours phone", "Departure-day cover"],
  "visits": ["Quotes with no reply", "Returned travellers", "Follow-up drafts"],
  "sales.enquiries": ["First replies", "Dates, budget and party", "Enquiries in Vertical"],
  "sales.assign": ["Cruise to Conor", "Honeymoons to Aisling", "Solo to Fiona"],
  "sales.walkins": ["Front desk notes", "Phone calls", "Customer records"],
  "stock": ["Itineraries", "Bedbank comparison", "Cruise and city combinations"],
  "design.rates": ["Hotelbeds", "WebBeds and RateHawk", "Expedia TAAP"],
  "design.cruise": ["Ship details", "Cabin grades", "Port times"],
  "design.proposals": ["Day-by-day proposals", "Prices and inclusions", "Keying into Vertical"],
  "design.rail": ["High-speed trains", "Arrival transfers", "Connection times"],
  "counter": ["Customer preferences", "Where next ideas", "Repeat travellers"],
  "customers.feedback": ["Welcome home messages", "Trip feedback", "Unhappy returns"],
  "customers.solo": ["Places per departure", "Solo enquiries", "No single supplement trips"],
  "customers.groups": ["Manifests", "Rooming lists", "Tour leader packs"],
  "customers.reviews": ["Review requests", "Unhappy replies", "Ratings"],
  "ops": ["Voucher checks", "Ticket checks", "Supplier invoices"],
  "operations.packs": ["Travel packs", "Day plans", "Insurance documents"],
  "operations.suppliers": ["Correction requests", "Supplier chasing", "New vouchers filed"],
  "operations.ticketing": ["Ticketing deadlines", "Fares to issue", "Airline portals"],
  "operations.departures": ["Flights in the air", "Delays", "Consultant alerts"],
  "credit": ["Deposits", "Balances", "Supplier deadlines"],
  "close": ["Payments in", "Supplier payments out", "Gross profit by brand"],
  "finance.balances": ["21-day reminders", "7-day reminders", "Consultant templates"],
  "finance.brand": ["Freedom Travel profit", "Solo Travel profit", "Profit by consultant"],
  "muse": ["Campaign attribution", "Profit by campaign", "Next audience"],
  "marketing.audiences": ["Consented lists", "Unconverted enquiries", "Follow-up audiences"],
  "marketing.calendar": ["Instagram plan", "Both brands", "Post drafts"],
  "marketing.newsletter": ["Monthly email", "Best sellers", "Places left"],
};

/* What each agent is doing now. Live agents with more than one line cycle through them. */
export const ACT = {
  "orch": ["Routing an Albania enquiry to Sales", "Sweeping the info@ inbox", "Holding the Gleeson correction for your yes", "Filing a supplier voucher to a booking"],
  "briefing": ["Next brief tomorrow at 07:00"],
  "office.approvals": ["Routing the Murphy proposal to Ciara", "Sending a €1,180 supplier payment to Deirdre", "Nudging a request open 4 hours"],
  "office.report": ["Next report Monday at 08:00"],
  "office.cover": ["Christmas rota is covered"],
  "visits": ["Drafting a follow-up to the Kenny family", "Checking quotes past 48 hours", "Asking the O'Briens how Lisbon went"],
  "sales.enquiries": ["Replying to an Albania enquiry", "Asking for travel dates", "Opening an enquiry in Vertical"],
  "sales.assign": ["Giving a cruise enquiry to Conor", "Checking Aisling's week"],
  "sales.walkins": ["Waiting for the front desk"],
  "stock": ["Comparing a Lisbon hotel across four bedbanks", "Building a Vietnam multi-centre", "Matching a cruise to a city stay"],
  "design.rates": ["Checking Hotel Artemide again", "Comparing four bedbanks for Algarve dates"],
  "design.cruise": ["Waiting for a cruise enquiry"],
  "design.proposals": ["Murphy proposal is with Ciara"],
  "design.rail": ["Planned"],
  "counter": ["Reading Sarah Brennan's past trips", "Suggesting Puglia or Albania", "Finding customers due their usual holiday"],
  "customers.feedback": ["Welcoming home the Lisbon group", "Logging feedback on a Maldives trip"],
  "customers.solo": ["Four places left on Sicily in May", "Matching Margaret Hayes to Sicily", "Counting places on the 2027 dates"],
  "customers.groups": ["Next manifest in three weeks"],
  "ops": ["Holding the Gleeson pack", "Checking tickets for Christmas departures", "Matching a supplier invoice to Vertical"],
  "operations.packs": ["Gleeson pack waiting on one voucher"],
  "operations.suppliers": ["Chasing the corrected Gleeson voucher", "Filing a new voucher from WebBeds"],
  "operations.ticketing": ["Fourteen tickets issued yesterday"],
  "credit": ["Sicily supplier deposit ready for approval"],
  "close": ["Matching December supplier invoices", "Splitting profit by brand", "Reconciling payments in Vertical"],
  "finance.balances": ["Reminding two balances due in 21 days", "Drafting in Niamh's template"],
  "finance.brand": ["Next refresh Monday at 07:30"],
  "muse": ["Counting Albania bookings", "Tracing an enquiry to the Instagram post", "Adding up profit by campaign"],
  "marketing.audiences": ["Albania follow-up list waiting on Darragh"],
  "marketing.calendar": ["Next plan Wednesday at 12:00"],
};

/* Workflows the Run button plays: [agent id, what it does at that step], and the line it ends on. */
export const SCENARIOS = [
  { id: "murphy", name: "A complex holiday gets built", done: "Done. The Murphy proposal at €7,200 is waiting for your yes.", steps: [
    ["orch", "Michael Murphy emails: Italy and a cruise for two in June, about €7,500."],
    ["sales.enquiries", "Asks for dates and opens the enquiry in Vertical: 4 to 17 June 2027, from Dublin."],
    ["sales.assign", "Gives it to Niamh. Multi-centre trips are hers."],
    ["stock", "Builds Rome, Naples, a five-night MSC cruise to Barcelona and home."],
    ["design.rates", "Prices Hotel Artemide on four bedbanks. Hotelbeds is €205 cheaper than Expedia TAAP."],
    ["design.proposals", "€6,000 cost, €7,200 sell, €1,200 profit. Over €5,000, so it goes to Ciara."]]},
  { id: "gleeson", name: "A wrong voucher gets caught", done: "Done. The Gleeson pack is held and the correction is waiting for your yes.", steps: [
    ["orch", "The Washington transfer supplier emails the Gleeson voucher."],
    ["ops", "Matches it against Vertical. The voucher says Wyndham Garden Washington North; the booking is Hyattsville."],
    ["operations.packs", "Holds the travel pack. The Gleesons fly in four days."],
    ["operations.suppliers", "Drafts the correction with the right hotel and address."],
    ["office.approvals", "Puts it in front of you. Nothing goes to the supplier until you say yes."]]},
  { id: "brennan", name: "A repeat customer gets an idea", done: "Done. Aisling has two ideas for Sarah Brennan. Nothing needs you.", steps: [
    ["counter", "Sarah Brennan usually books for September. Customer since 2019."],
    ["customers.feedback", "Her Algarve feedback: she loved the small beachfront hotel. She spends €2,400 to €2,800."],
    ["stock", "Finds boutique beach hotels in Ksamil and in Puglia within that budget."],
    ["sales.assign", "Puts both ideas on Aisling's call with Sarah."]]},
  { id: "solo", name: "A solo enquiry finds its group", done: "Done. Fiona is calling Margaret about the May Sicily departure. Nothing needs you.", steps: [
    ["orch", "Margaret Hayes in Galway asks about an escorted trip with no single supplement."],
    ["customers.solo", "Sicily and the Aeolian Islands fits. Four places left in May."],
    ["sales.assign", "Gives it to Fiona on the Solo Travel team."],
    ["credit", "Notes the supplier deposit due if the last places are held."]]},
  { id: "albania", name: "A campaign turns into profit", done: "Done. The Albania follow-up list is waiting on Darragh.", steps: [
    ["muse", "The Albania post on Instagram brings in 41 enquiries."],
    ["sales.enquiries", "Replies to each and records where they came from."],
    ["finance.brand", "Six have booked. Adds up the gross profit they made."],
    ["marketing.audiences", "Lists the 29 who didn't book and gave marketing consent, for a follow-up."]]},
];

/* Data layer: what each team keeps in the shared database, and which agents use each table. */
export const DATA = {
  office: { name: "Office data", tables: [["Briefs", ["briefing"]], ["Approvals", ["office.approvals", "design.proposals", "credit"]], ["Reports", ["office.report", "close"]], ["Staff rota", ["office.cover"]]] },
  sales: { name: "Enquiry data", tables: [["Enquiries", ["sales.enquiries", "sales.assign", "visits"]], ["Quotes", ["visits", "design.proposals"]], ["Calls & walk-ins", ["sales.walkins"]], ["Customer messages", ["sales.enquiries", "customers.feedback"]]] },
  design: { name: "Itinerary data", tables: [["Itineraries", ["stock", "design.proposals"]], ["Hotel rates", ["design.rates", "stock"]], ["Cruise content", ["design.cruise", "stock"]], ["Proposals", ["design.proposals", "office.approvals"]]] },
  customers: { name: "Customer data", tables: [["Customers", ["counter", "sales.assign", "customers.feedback"]], ["Preferences", ["counter", "stock"]], ["Solo departures", ["customers.solo", "customers.groups"]], ["Feedback & reviews", ["customers.feedback", "customers.reviews"]]] },
  operations: { name: "Booking data", tables: [["Bookings", ["ops", "credit", "operations.packs"]], ["Supplier documents", ["ops", "operations.suppliers"]], ["Travel packs", ["operations.packs"]], ["Tickets", ["operations.ticketing", "ops"]]] },
  finance: { name: "Financial data", tables: [["Payments", ["credit", "close"]], ["Balances due", ["finance.balances", "credit"]], ["Supplier payments", ["credit", "close"]], ["Profit by brand", ["finance.brand", "close", "office.report"]]] },
  marketing: { name: "Marketing data", tables: [["Campaigns", ["muse", "marketing.calendar"]], ["Enquiry sources", ["muse", "sales.enquiries"]], ["Audiences", ["marketing.audiences"]], ["Marketing consent", ["marketing.audiences", "muse"]]] },
};

/* The one database underneath. */
export const DB = {
  name: "Freedom Travel database",
  blurb: "One record for every customer and booking, across Freedom Travel and Solo Travel. Vertical stays the system of record; every agent reads and writes here, and anything that leaves the business waits for a person.",
  syncs: ["Vertical", "Outlook", "Teams", "WhatsApp", "Instagram"],
};

/* The connectors: each tool that used to be a silo, what it holds, where that lands and who
   watches it. Re-skin them here. Every one is live: the demo shows the tools working.
   - id: the tool's key in the brand logo file under components/, which draws its real logo.
   - last: when it last synced. note: an optional line of reassurance under what it brings in.
   - holds: what sits in the tool, with a count each (sample figures, like the rest of the seed).
   - feeds: the DATA teams it lands in. by: the agent that looks after it (an agent id, or "orch"). */
export const CONNECTORS = [
  { id: "vertical", name: "Vertical", status: "live", last: "Last sync 3 minutes ago",
    brings: "Brings in customers, bookings, payments and supplier costs. Still the system of record.",
    note: "Pulse reads it and writes back only what a person has approved.",
    holds: [["Customers", "18,240"], ["Bookings", "41,906"], ["Payments", "63,512"], ["Supplier invoices", "29,870"]],
    feeds: ["customers", "operations", "finance"], by: "credit", how: "Reconciled by" },
  { id: "outlook", name: "Outlook", status: "live", last: "Last read just now",
    brings: "Brings in info@, every consultant's inbox and supplier vouchers and invoices.",
    note: "Helios reads and files. Nothing is sent without your yes.",
    holds: [["Threads", "96,430"], ["Supplier vouchers", "12,204"], ["Enquiries by email", "8,348"], ["Attachments filed", "31,612"]],
    feeds: ["sales", "operations", "office"], by: "orch", how: "Read by" },
  { id: "teams", name: "Teams", status: "live", last: "Last message 2 minutes ago",
    brings: "Brings in the team's handovers and the notes consultants leave each other.",
    holds: [["Channels", "14"], ["Handover notes", "3,120"], ["Meetings", "1,486"], ["Files shared", "4,930"]],
    feeds: ["office"], by: "briefing", how: "Read by" },
  { id: "whatsapp", name: "WhatsApp", status: "live", last: "Last message just now",
    brings: "Brings in customer messages before, during and after a trip.",
    holds: [["Conversations", "6,286"], ["Customers", "4,904"], ["Travel questions", "2,412"], ["Welcome home replies", "1,870"]],
    feeds: ["customers", "sales"], by: "visits", how: "Followed up by" },
  { id: "instagram", name: "Instagram", status: "live", last: "Last sync 9 minutes ago",
    brings: "Brings in messages, comments and which post each enquiry came from.",
    holds: [["Posts", "1,140"], ["Direct messages", "3,962"], ["Enquiries", "614"], ["Campaigns", "38"]],
    feeds: ["marketing", "sales"], by: "muse", how: "Tracked by" },
  { id: "website", name: "Website enquiries", status: "live", last: "Last enquiry 12 minutes ago",
    brings: "Brings in enquiry forms from freedomtravel.ie and solotravel.ie, with the page they came from.",
    holds: [["Enquiries", "9,127"], ["Brochure requests", "2,364"], ["Solo enquiries", "1,508"], ["Newsletter sign-ups", "7,215"]],
    feeds: ["sales", "marketing"], by: "visits", how: "Answered by" },
  { id: "hotelbeds", name: "Hotelbeds", status: "live", last: "Last rate check 6 minutes ago",
    brings: "Brings in hotel content and the rates a consultant searches, side by side with the other bedbanks.",
    note: "Rates are rechecked before anything is booked. Booking stays with the consultant.",
    holds: [["Hotels searched", "4,312"], ["Rate checks", "18,906"], ["Bookings", "2,740"]],
    feeds: ["design"], by: "stock", how: "Compared by" },
  { id: "webbeds", name: "WebBeds", status: "live", last: "Last rate check 6 minutes ago",
    brings: "Brings in hotel rates for the same rooms and dates, for comparison.",
    holds: [["Hotels searched", "3,980"], ["Rate checks", "15,214"], ["Bookings", "1,906"]],
    feeds: ["design"], by: "stock", how: "Compared by" },
  { id: "ratehawk", name: "RateHawk", status: "live", last: "Last rate check 7 minutes ago",
    brings: "Brings in hotel rates for the same rooms and dates, for comparison.",
    holds: [["Hotels searched", "3,104"], ["Rate checks", "11,860"], ["Bookings", "1,288"]],
    feeds: ["design"], by: "stock", how: "Compared by" },
  { id: "expediataap", name: "Expedia TAAP", status: "live", last: "Last rate check 8 minutes ago",
    brings: "Brings in hotel rates for the same rooms and dates, for comparison.",
    holds: [["Hotels searched", "2,655"], ["Rate checks", "9,412"], ["Bookings", "864"]],
    feeds: ["design"], by: "stock", how: "Compared by" },
  { id: "msccruises", name: "MSC Cruises", status: "live", last: "Last sync 14 minutes ago",
    brings: "Brings in sailings, cabin grades and the option dates Conor holds.",
    holds: [["Sailings", "1,286"], ["Cabins on option", "42"], ["Bookings", "612"]],
    feeds: ["design"], by: "stock", how: "Kept in step by" },
  { id: "widgety", name: "Widgety", status: "live", last: "Last sync 20 minutes ago",
    brings: "Brings in ship, cabin and port content for cruise proposals.",
    holds: [["Ships", "418"], ["Itineraries", "6,930"], ["Port guides", "1,204"]],
    feeds: ["design"], by: "stock", how: "Used by" },
];

/* What each table holds and where it comes from: [rows, the connector that feeds it or ""].
   Keyed by the table names in DATA. Sample figures; a table with no connector is made in Pulse. */
export const TABLE_ROWS = {
  "Briefs": ["214", ""], "Approvals": ["1,038", ""], "Reports": ["96", ""], "Staff rota": ["52", ""],
  "Enquiries": ["9,127", "website"], "Quotes": ["14,864", "vertical"], "Calls & walk-ins": ["3,342", ""], "Customer messages": ["6,286", "whatsapp"],
  "Itineraries": ["2,410", ""], "Hotel rates": ["55,392", "hotelbeds"], "Cruise content": ["6,930", "widgety"], "Proposals": ["1,906", ""],
  "Customers": ["18,240", "vertical"], "Preferences": ["11,935", ""], "Solo departures": ["64", ""], "Feedback & reviews": ["2,271", "whatsapp"],
  "Bookings": ["41,906", "vertical"], "Supplier documents": ["12,204", "outlook"], "Travel packs": ["8,655", ""], "Tickets": ["19,388", "vertical"],
  "Payments": ["63,512", "vertical"], "Balances due": ["148", "vertical"], "Supplier payments": ["29,870", "vertical"], "Profit by brand": ["26", ""],
  "Campaigns": ["38", "instagram"], "Enquiry sources": ["9,741", "instagram"], "Audiences": ["19", ""], "Marketing consent": ["12,460", "website"],
};
