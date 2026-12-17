/* Demo data and pure helpers for the Pulse prototype (Freedom Travel and Solo Travel).
   Every customer, price, rate and number here is fictional demonstration data. */

const INK="var(--ink)", BODY="var(--body)", DIM="var(--dim)", FAINT="var(--faint)";
const LIME="var(--accent)", GREEN="var(--ok)", AMBER="var(--warn)", RED="var(--bad)", NEUTRAL="var(--neutral)";
const MONO="var(--mono)";

const ICONS = {
  navHome:"M12 3.2 3.6 9.1v10a1.5 1.5 0 0 0 1.5 1.5h13.8a1.5 1.5 0 0 0 1.5-1.5v-10L12 3.2Z M8.9 13.1h2l1-2.6 1.5 5 1.1-2.4h1.6",
  navAgents:"M12 2.4v2.3 M12 2.4a.9.9 0 1 0 0-.02 M8.2 6.5h7.6A2.2 2.2 0 0 1 18 8.7v5.1a2.2 2.2 0 0 1-2.2 2.2H8.2A2.2 2.2 0 0 1 6 13.8V8.7a2.2 2.2 0 0 1 2.2-2.2Z M9.9 10.6v1.4 M14.1 10.6v1.4 M6 10h-1.9 M18 10h1.9 M9.2 18.6h5.6 M9.2 21.2h5.6",
  navDash:"M4 5.6h7.2v5.1H4V5.6Z M13.6 5.6H20v8.6h-6.4V5.6Z M4 13.1h7.2v5.3H4v-5.3Z M13.6 16.6H20v1.8h-6.4v-1.8Z",
  navWork:"M9.4 4.4h5.2a1.4 1.4 0 0 1 1.4 1.4v1.1h2.4A1.6 1.6 0 0 1 20 8.5v9.1a1.6 1.6 0 0 1-1.6 1.6H5.6A1.6 1.6 0 0 1 4 17.6V8.5a1.6 1.6 0 0 1 1.6-1.6H8V5.8a1.4 1.4 0 0 1 1.4-1.4Z M8 6.9h8 M9.6 13.3l1.8 1.8 3.4-3.6",
  navRecords:"M12 3.6c3.9 0 7 1.1 7 2.5S15.9 8.6 12 8.6 5 7.5 5 6.1 8.1 3.6 12 3.6Z M5 6.1v5.7c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6.1 M5 11.8v5.7c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-5.7",
  navActivity:"M4.6 4.6h14.8A1.6 1.6 0 0 1 21 6.2v11.6a1.6 1.6 0 0 1-1.6 1.6H4.6A1.6 1.6 0 0 1 3 17.8V6.2a1.6 1.6 0 0 1 1.6-1.6Z M6 12.4h2.2l1.5-4.1 2.3 8 1.9-5.4 1.2 1.5H18",
  navAdmin:"M12 2.9 5 5.6v5.9c0 4 2.8 7.1 7 8.6 4.2-1.5 7-4.6 7-8.6V5.6L12 2.9Z M12 8.6a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z M8.8 16.3a3.6 3.6 0 0 1 6.4 0",
  helios:"M21 11.5a8.4 8.4 0 0 1-9 8.4 9.9 9.9 0 0 1-4-.8L3 21l1.9-4.9A8.3 8.3 0 0 1 4 11.5 8.4 8.4 0 0 1 12 3a8.4 8.4 0 0 1 9 8.5Z M8 12h1.6l1.2-2.6 1.6 5 1.4-2.4H16",
  inbox:"M3 13h4l1.5 3h7l1.5-3h4 M3 13l2.4-7A2 2 0 0 1 7.3 4.6h9.4a2 2 0 0 1 1.9 1.4L21 13v4.4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V13Z",
  work:"M6 4.6h12a1.6 1.6 0 0 1 1.6 1.6v12.2A1.6 1.6 0 0 1 18 20H6a1.6 1.6 0 0 1-1.6-1.6V6.2A1.6 1.6 0 0 1 6 4.6Z M8.4 10.4l1.9 1.9 3.9-3.9 M8.4 15.6h7.2",
  approvals:"M12 3.6 19.5 6v6.1c0 4-3.1 6.9-7.5 8.3-4.4-1.4-7.5-4.3-7.5-8.3V6L12 3.6Z M9.2 12.2l2 2 3.6-3.7",
  insights:"M4.5 19.5V13 M9.7 19.5V7.5 M14.9 19.5v-8 M20 19.5V5",
  people:"M12 12.5a3.6 3.6 0 1 0 0-7.2 3.6 3.6 0 0 0 0 7.2Z M5 20.2c.9-3.1 3.6-4.9 7-4.9s6.1 1.8 7 4.9",
  orgs:"M4.5 20V6.4A1.4 1.4 0 0 1 5.9 5h6.2a1.4 1.4 0 0 1 1.4 1.4V20 M13.5 10.5h4.6A1.4 1.4 0 0 1 19.5 12v8 M3 20h18 M7.5 8.5h2.5 M7.5 12h2.5 M7.5 15.5h2.5",
  teams:"M9 12a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 0 0 9 12Z M16.5 12.5a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z M2.6 19.6c.8-2.8 3.2-4.4 6.4-4.4s5.6 1.6 6.4 4.4 M17 15.4c2.2.4 3.7 1.8 4.3 4.2",
  locations:"M12 21s6.5-5.6 6.5-11a6.5 6.5 0 1 0-13 0C5.5 15.4 12 21 12 21Z M12 12.8a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z",
  visits:"M8 4v3 M16 4v3 M4.5 9.5h15 M6.4 6h11.2A1.9 1.9 0 0 1 19.5 8v10a1.9 1.9 0 0 1-1.9 1.9H6.4A1.9 1.9 0 0 1 4.5 18V8A1.9 1.9 0 0 1 6.4 6Z M9 13.5l1.6 1.6 3.4-3.4",
  autos:"M18.5 8.5A5 5 0 0 0 8.9 7.3 3.8 3.8 0 0 0 6 14.6 M8 17.5l3.2 3.2 M11.2 20.7l3.2-3.2 M11.2 20.7V9.6",
  health:"M3 12.5h3.4l2-5 3 10 2.2-5H21",
  modules:"M6.6 4.4h10.8a2.2 2.2 0 0 1 2.2 2.2v10.8a2.2 2.2 0 0 1-2.2 2.2H6.6a2.2 2.2 0 0 1-2.2-2.2V6.6a2.2 2.2 0 0 1 2.2-2.2Z M4.4 9.6h15.2 M9.6 19.6V9.6",
  agents:"M8.5 3.6h7A2.4 2.4 0 0 1 17.9 6v5.6a2.4 2.4 0 0 1-2.4 2.4h-7A2.4 2.4 0 0 1 6.1 11.6V6a2.4 2.4 0 0 1 2.4-2.4Z M9.6 8.2h.01 M14.4 8.2h.01 M12 14v2.6 M7.6 20.4h8.8 M12 16.6c-2.4 0-4.4 1.7-4.4 3.8h8.8c0-2.1-2-3.8-4.4-3.8Z",
  dash:"M4.4 4.4h6v6h-6v-6Z M13.6 4.4h6v3.6h-6V4.4Z M13.6 11.6h6v8h-6v-8Z M4.4 14h6v5.6h-6V14Z",
  files:"M5 7.2a1.8 1.8 0 0 1 1.8-1.8h3l1.8 2.2h5.6A1.8 1.8 0 0 1 19 9.4v7.4a1.8 1.8 0 0 1-1.8 1.8H6.8A1.8 1.8 0 0 1 5 16.8V7.2Z",
  pulseLine:"M2.5 12.5h3.6l2.1-6.4 3.2 12.2 2.6-8.4 1.8 2.6h5.7",
  records:"M6.4 3.6h7.4l4.2 4.2v12.6H6.4V3.6Z M13.4 3.8v4.2h4.2 M9 12.4h6 M9 16h4",
  tree:"M4.5 6h5 M4.5 12h5 M4.5 18h5 M12.5 6h7 M12.5 12h7 M12.5 18h7",
  graph:"M7 7.4a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8Z M17.6 10.4a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8Z M9.4 21.4a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8Z M8.6 6.4l7.6 2.6 M15.8 11.4l-5.6 5.2",
  bell:"M6 8.5a6 6 0 0 1 12 0c0 6.5 2.6 8.5 2.6 8.5H3.4S6 15 6 8.5Z M10.3 20.5a1.94 1.94 0 0 0 3.4 0",
  brief:"M3.5 17.5h17 M7 17.5a5 5 0 0 1 10 0 M12 5v2.6 M5.4 9.9l1.8 1.3 M18.6 9.9l-1.8 1.3 M9 20.5h6"
};

/* Ontology stays first and is never removed (PulseLogic enforces this too). */
const REC_SECTIONS = [
  {id:"ontology", label:"Ontology", blurb:"How every record connects: entities, predicates and the paths between them."},
  {id:"files", label:"Files", blurb:"Proposals, vouchers, supplier invoices and brochures, indexed where Helios can read them."},
  {id:"contacts", label:"Contacts", blurb:"Every traveller, supplier and colleague the business deals with."},
  {id:"data", label:"Data", blurb:"The tools that used to be silos, the one database they feed, and each team's tables."}
];

const CONTACTS = [
  ["Deirdre Walsh","Operations Manager","deirdre@freedomtravel.ie","Freedom Travel","staff","var(--accent)"],
  ["Niamh Kelly","Senior Travel Consultant","niamh@freedomtravel.ie","Freedom Travel","staff","#9fd6f0"],
  ["Orla Quinn","Operations Coordinator, documents","orla@freedomtravel.ie","Freedom Travel","staff","#e6c78a"],
  ["Aisling Doyle","Travel Consultant, honeymoons and luxury","aisling@freedomtravel.ie","Freedom Travel","staff","#c8b4f0"],
  ["Conor Byrne","Cruise Specialist","conor@freedomtravel.ie","Freedom Travel","staff","#a8e0c0"],
  ["Róisín Gallagher","Solo Travel Lead","roisin@solotravel.ie","Solo Travel","staff","#e2a08c"],
  ["Méabh Kavanagh","Accounts and Payments","meabh@freedomtravel.ie","Freedom Travel","staff","#f0c48a"],
  ["Michael Murphy","Traveller, Italy and MSC cruise","michael.murphy@example.ie","Murphy household","customer","#9fd6f0"],
  ["Patrick Gleeson","Traveller, Washington DC","patrick.gleeson@example.ie","Gleeson household","watch","#e6c78a"],
  ["Sarah Brennan","Repeat traveller since 2019","sarah.brennan@example.ie","Brennan household","customer","#a8e0c0"],
  ["Margaret Hayes","Solo Travel enquiry, Sicily","margaret.hayes@example.ie","Hayes household","customer","#c8b4f0"],
  ["Brendan Tierney","Traveller, Tenerife","brendan.tierney@example.ie","Tierney household","watch","#e2a08c"],
  ["Giulia Ricci","Partner account manager","giulia.ricci@msc.example","MSC Cruises","supplier","#c8b4f0"],
  ["Daniel Ortega","Partner account manager","daniel.ortega@hotelbeds.example","Hotelbeds","supplier","#9fd6f0"]
];

const FILE_TREE = [
  {type:"folder", id:"f-org", name:"Proposals", depth:0},
  {type:"file", id:"fl-1", name:"Murphy, Italy and MSC cruise proposal.pdf", depth:1, parent:"f-org", indexed:true,
   path:"Proposals / Murphy household", title:"Murphy, Italy and MSC cruise proposal",
   facts:[["TYPE","PDF · 9 pages"],["ADDED","15 Dec 2026"],["INDEXED","All 9 pages"],["OWNER","Niamh Kelly"]],
   body:["Michael and Elaine Murphy, two adults from Dublin, 4 to 17 June 2027. Rome for 3 nights, the high-speed train to Naples, 2 nights there, then a 5-night MSC cruise from Naples to Barcelona and 3 nights in Barcelona before the flight home.",
     "Supplier cost is €6,000 and the sell is €7,200, a gross profit of €1,200 (16.67%). That is €300 under the €7,500 budget they gave in their first email.",
     "Atlas compared four suppliers for Hotel Artemide on Via Nazionale: Hotelbeds €690, WebBeds €735, RateHawk €810 and Expedia TAAP €895. Hotelbeds is in the proposal. Deposit €1,500, balance €5,700."],
   links:[["Michael Murphy","person"],["Niamh Kelly","person"],["MSC Cruises","org"],["Q-2291","order"]]},
  {type:"file", id:"fl-2", name:"Brennan, Algarve September 2024.pdf", depth:1, parent:"f-org", indexed:true,
   path:"Proposals / Brennan household", title:"Brennan, Algarve September 2024",
   facts:[["TYPE","PDF · 4 pages"],["ADDED","2 Jun 2024"],["INDEXED","All 4 pages"],["OWNER","Aisling Doyle"]],
   body:["Sarah Brennan's 2024 holiday: a small beachfront hotel near Lagos for 8 nights in September. She rated it 5 of 5 and asked for somewhere like it again.",
     "She has travelled with Freedom Travel every year since 2019, nearly always in September, and usually spends €2,400 to €2,800.",
     "Compass reads this proposal and her feedback when it suggests where she goes next."],
   links:[["Sarah Brennan","person"],["Aisling Doyle","person"],["BK-36120","order"]]},
  {type:"folder", id:"f-cert", name:"Vouchers", depth:0},
  {type:"file", id:"fl-3", name:"Gleeson, Washington DC transfer voucher.pdf", depth:1, parent:"f-cert", indexed:true,
   path:"Vouchers / Gleeson household", title:"Gleeson, Washington DC transfer voucher",
   facts:[["TYPE","PDF · 1 page"],["DEPARTS","In 4 days"],["INDEXED","Whole page"],["OWNER","Orla Quinn"]],
   body:["Supplier transfer voucher for Patrick and Mary Gleeson, airport to hotel on arrival in Washington DC.",
     "It names Wyndham Garden Washington North. The hotel booked is Wyndham Garden Washington DC Area in Hyattsville, Maryland: a different property at a different address.",
     "Verity matched the voucher against the booking and held the travel pack. It goes out once the corrected voucher matches."],
   links:[["Patrick Gleeson","person"],["Orla Quinn","person"],["BK-40817","order"]]},
  {type:"file", id:"fl-4", name:"Solo Travel, Sicily and the Aeolian Islands 2027.pdf", depth:1, parent:"f-cert", indexed:false,
   path:"Brochures / Solo Travel", title:"Solo Travel, Sicily and the Aeolian Islands 2027",
   facts:[["TYPE","PDF · 12 pages"],["ADDED","1 Nov 2026"],["INDEXED","Not indexed"],["OWNER","Róisín Gallagher"]],
   body:["The 2027 brochure for the escorted Sicily and Aeolian Islands holiday, led by Tomás Kinsella, with no single supplement. Several dates, each with limited places.",
     "Not indexed yet, so Helios cannot answer questions from it. Indexing it would let Compass match solo enquiries like Margaret Hayes's to the right date."],
   links:[["Tomás Kinsella","person"],["Margaret Hayes","person"],["Solo Travel","org"]]},
  {type:"folder", id:"f-fin", name:"Supplier invoices", depth:0},
  {type:"file", id:"fl-5", name:"Hotelbeds HB-558120.pdf", depth:1, parent:"f-fin", indexed:true,
   path:"Supplier invoices / Hotelbeds", title:"Hotelbeds HB-558120",
   facts:[["TYPE","PDF · 1 page"],["VALUE","€2,140"],["DUE","8 Jan 2027"],["OWNER","Méabh Kavanagh"]],
   body:["Hotelbeds invoice for the Kearney booking: 4 nights in Lisbon for two adults.",
     "Verity matched every line to the booking in Vertical. Ledger has it in the January supplier payment run."],
   links:[["Hotelbeds","org"],["Méabh Kavanagh","person"],["Vertical reconciliation","workflow"]]},
  {type:"file", id:"fl-6", name:"Supplier payments, December.xlsx", depth:1, parent:"f-fin", indexed:false,
   path:"Supplier invoices / Payment runs", title:"Supplier payments, December",
   facts:[["TYPE","XLSX · 6 sheets"],["ADDED","1 Dec 2026"],["INDEXED","Not indexed"],["OWNER","Méabh Kavanagh"]],
   body:["The working file behind December's supplier payment run: €318,200 due across 41 suppliers.",
     "Spreadsheets are stored but not indexed by default. The numbers Helios quotes come from Vertical, not from here."],
   links:[["Finance and margin","area"],["Month-end close pack","workflow"]]}
];

const ONTO_NODES = [
  ["Traveller","entity",500,300,1,"Every customer, with their trips, preferences and payments in one record."],
  ["Consultant","entity",300,190,1,"Staff across Freedom Travel and Solo Travel, scoped by role rather than split in two."],
  ["Supplier","entity",700,190,1,"Bedbanks, airlines, cruise lines, rail and transfer companies."],
  ["Enquiry","entity",250,430,1,"Where every holiday starts: email, phone, WhatsApp, Instagram or a walk-in."],
  ["Itinerary","entity",690,430,1,"The trip, day by day, built from components and turned into a quote."],
  ["Quote","entity",850,320,0,"Sell, cost and margin. Under the target margin it routes to Ciara."],
  ["Payment","ledger",390,95,0,"Deposits and balances, read through from Vertical, the system of record."],
  ["Booking","ledger",620,95,0,"Confirmed in Vertical and linked to the traveller and every supplier."],
  ["Component","module",860,470,0,"A hotel, flight, cruise, train or transfer inside an itinerary."],
  ["Document","entity",140,300,0,"Vouchers, tickets, invoices and proposals. Verity checks each against the booking."],
  ["booked by","predicate",395,240,0,"Traveller → Consultant."],
  ["supplied by","predicate",605,240,0,"Booking → Supplier."],
  ["raised","predicate",360,370,0,"Traveller → Enquiry."],
  ["part of","predicate",600,370,0,"Component → Itinerary."],
  ["attached to","predicate",140,372,0,"Document → anything."]
];

const ONTO_EDGES = [
  [500,300,300,190],[500,300,700,190],[500,300,250,430],[500,300,690,430],
  [500,300,850,320],[500,300,390,95],[500,300,620,95],[500,300,140,300],
  [300,190,250,430],[700,190,860,470],[690,430,850,320],[690,430,860,470],
  [300,190,140,300],[390,95,620,95]
];

const REC_TEMPLATES = [
  ["Field sheet","Records","Labelled fields in a grid. The default for a traveller, supplier or destination.",
   "M5 5.5h14v13H5v-13Z M5 10h14 M12 10v8.5","grid"],
  ["Contact card","Records","A portrait, key fields and every linked record in one compact panel.",
   "M12 11.5a3.4 3.4 0 1 0 0-6.8 3.4 3.4 0 0 0 0 6.8Z M5.5 19c.8-3 3.3-4.7 6.5-4.7s5.7 1.7 6.5 4.7","card"],
  ["Directory","Records","A sortable table of many records at once, built for lists.",
   "M4.5 6.5h15 M4.5 12h15 M4.5 17.5h15 M4.5 6.5h.01 M4.5 12h.01 M4.5 17.5h.01","rows"],
  ["Timeline","Case work","Ordered events with who did what and when. Good for a complaint or a change of plan.",
   "M12 3.5v17 M12 7.5h6 M12 13h-6 M12 18h6","timeline"],
  ["Kanban board","Case work","Cards in columns by status. For anything that moves from enquiry to booked.",
   "M5 5h4.5v14H5V5Z M9.75 5h4.5v9h-4.5V5Z M14.5 5H19v6h-4.5V5Z","kanban"],
  ["Checklist","Case work","Ticked steps in order, with an owner and a due date on each.",
   "M5 6.5h2l1.4 1.4L11 5.5 M5 12.5h2l1.4 1.4 2.6-2.4 M5 18.5h2l1.4 1.4 2.6-2.4 M15 6.5h4 M15 12.5h4 M15 18.5h4","checklist"],
  ["Ledger","Finance","Rows and running totals. For deposits, balances and supplier payments.",
   "M4 6h16 M4 12h16 M4 18h16 M9 3.5v17","ledger"],
  ["Invoice","Finance","Line items, totals and a status. Built to be sent, not just stored.",
   "M7 3.5h10v17H7v-17Z M9.5 8h5 M9.5 11.5h5 M9.5 15h3","invoice"],
  ["Document","Notes","Long-form text with linked records pulled out down the side.",
   "M7 3.5h7l5 5v12H7v-17Z M14 3.7v5h5 M10 13h6 M10 16.5h4","document"],
  ["Gallery","Notes","A wall of images and files with a caption on each. For a hotel or a destination.",
   "M4.5 6h6v6h-6V6Z M13.5 6h6v6h-6V6Z M4.5 14h6v4h-6v-4Z M13.5 14h6v4h-6v-4Z","gallery"],
  ["Map & locations","Ops","A pinboard of places, with the record's fields beside each pin.",
   "M12 21s6.5-5.6 6.5-11a6.5 6.5 0 1 0-13 0C5.5 15.4 12 21 12 21Z M12 12.8a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z","map"],
  ["Schedule","Ops","A calendar of departures against this record, with recurring rules.",
   "M8 4v3 M16 4v3 M4.5 9.5h15 M6.4 6h11.2A1.9 1.9 0 0 1 19.5 8v10a1.9 1.9 0 0 1-1.9 1.9H6.4A1.9 1.9 0 0 1 4.5 18V8A1.9 1.9 0 0 1 6.4 6Z","schedule"]
];
const REC_TEMPLATE_CATS = ["All","Records","Case work","Finance","Notes","Ops"];

/* ---- admin hub: 13 settings areas in five groups ---- */
/* Ciara first: Work resolves a task's initials to the first matching name here. */
const PEOPLE = [
  ["Ciara Mooney","Managing Director","ciara@freedomtravel.ie","Dublin office","active","Admin","just now"],
  ["Deirdre Walsh","Operations Manager","deirdre@freedomtravel.ie","Dublin office","active","Admin","2 min ago"],
  ["Niamh Kelly","Senior Travel Consultant","niamh@freedomtravel.ie","Dublin office","active","Manager","11 min ago"],
  ["Conor Byrne","Cruise Specialist","conor@freedomtravel.ie","Home working","active","Standard","26 min ago"],
  ["Aisling Doyle","Travel Consultant, honeymoons and luxury","aisling@freedomtravel.ie","Dublin office","active","Standard","8 min ago"],
  ["Róisín Gallagher","Solo Travel Lead","roisin@solotravel.ie","Dublin office","active","Manager","1 h ago"],
  ["Eoin Fitzgerald","Travel Consultant, sun and city","eoin@freedomtravel.ie","Home working","active","Standard","40 min ago"],
  ["Sinéad Lynch","Travel Consultant, worldwide","sinead@freedomtravel.ie","Dublin office","active","Standard","19 min ago"],
  ["Pádraig Healy","Groups and Escorted Tours Coordinator","padraig@solotravel.ie","Home working","active","Standard","2 h ago"],
  ["Orla Quinn","Operations Coordinator, documents","orla@freedomtravel.ie","Home working","active","Standard","34 min ago"],
  ["Ciarán McCarthy","Operations Coordinator, ticketing","ciaran@freedomtravel.ie","Dublin office","active","Standard","15 min ago"],
  ["Méabh Kavanagh","Accounts and Payments","meabh@freedomtravel.ie","Dublin office","active","Manager","5 min ago"],
  ["Darragh Nolan","Marketing and Social","darragh@freedomtravel.ie","Home working","active","Standard","1 h ago"],
  ["Clodagh Ryan","Customer Care and walk-ins","clodagh@freedomtravel.ie","Dublin office","active","Standard","3 min ago"],
  ["Fiona Moran","Travel Consultant","fiona@solotravel.ie","Home working","active","Standard","52 min ago"],
  ["Tomás Kinsella","Tour Leader","tomas@solotravel.ie","Travelling","active","Standard","2 days ago"]
];
const ROLE_LEVELS = ["Admin","Manager","Standard","External"];
const PERM_KEYS = [["view","View records"],["edit","Edit records"],["approve","Approve payments"]];
const GRANT_DEFS = [
  ["view","View records","Read anything in scope"],
  ["edit","Edit records","Create and change records"],
  ["approve","Approve decisions","Say yes to parked work"],
  ["pay","Release payments","Send money out"],
  ["export","Export data","Download and share out"],
  ["agents","Manage agents","Create and grant agents"],
  ["settings","Change settings","Modules, roles, integrations"],
  ["audit","Read the audit log","Every action, everyone"]
];
const ROLE_SCOPES = ["All records","Their location","Assigned only"];
const DEFAULT_PERMS = {Admin:{view:true,edit:true,approve:true}, Manager:{view:true,edit:true,approve:true},
  Standard:{view:true,edit:true,approve:false}, External:{view:true,edit:false,approve:false}};
/* Vertical, Outlook, Teams, WhatsApp and Instagram are what Freedom Travel runs on today.
   The bedbanks, MSC Cruises and Widgety are proposed connections: nothing here claims
   live rates, live availability or automatic booking. */
const INTEGRATIONS = [
  {name:"Vertical", blurb:"Bookings, travellers and accounts from the system of record. Pulse reads it so nobody re-keys what Vertical already holds.", tint:"#2f6fd6", status:"connected", statusKind:"ok",
   glyph:"M4.5 7.5c0-1.7 3.4-3 7.5-3s7.5 1.3 7.5 3-3.4 3-7.5 3-7.5-1.3-7.5-3Z M4.5 7.5v9c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-9 M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3",
   lastSync:"3 min ago", usage:"164 bookings this month", auth:"API key", scopes:["Read","Write"]},
  {name:"Outlook", blurb:"Mail in and out of Pulse. Threads attach to the traveller they mention, and drafts wait for your yes.", tint:"#0f6cbd", status:"connected", statusKind:"ok",
   glyph:"M4 7.2 12 13 20 7.2 M4 7.2v10.6h16V7.2 M4 7.2 8.5 4h7L20 7.2",
   lastSync:"2 min ago", usage:"410 emails/day", auth:"OAuth 2.0", scopes:["Read","Send"]},
  {name:"Microsoft Teams", blurb:"Calls and chats with the team, logged against the booking they were about.", tint:"#5b5fc7", status:"connected", statusKind:"ok",
   glyph:"M9 12a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 0 0 9 12Z M16.5 12.5a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z M2.6 19.6c.8-2.8 3.2-4.4 6.4-4.4s5.6 1.6 6.4 4.4 M17 15.4c2.2.4 3.7 1.8 4.3 4.2",
   lastSync:"6 min ago", usage:"38 calls/day", auth:"OAuth 2.0", scopes:["Read"]},
  {name:"WhatsApp Business", blurb:"Customer messages in and out, logged against the traveller as they go.", tint:"#25d366", status:"connected", statusKind:"ok",
   glyph:"M4 19.5 5.3 15A7.7 7.7 0 1 1 8.6 18.2L4 19.5Z M8.6 10.3c0 3 2.4 5.4 5.4 5.4",
   lastSync:"1 min ago", usage:"74 messages/day", auth:"API key", scopes:["Read","Send"]},
  {name:"Instagram", blurb:"Campaign enquiries tagged as they arrive, so Muse can trace a post to a booking.", tint:"#e1306c", status:"read only", statusKind:"warn",
   glyph:"M7 4h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Z M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z M17 7h.01",
   lastSync:"12 min ago", usage:"38 campaign enquiries", auth:"OAuth 2.0", scopes:["Read"]},
  {name:"Hotelbeds", blurb:"Proposed. Bedbank rates side by side with the others, so Atlas can show the spread before a quote goes out.", tint:DIM, status:"not connected", statusKind:"off",
   glyph:"M3.5 18V8 M3.5 14h17v4 M20.5 14v-2.5a2.5 2.5 0 0 0-2.5-2.5h-7v5 M7 11.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z",
   lastSync:"Not yet", usage:"Proposed", auth:"Partner agreement", scopes:[]},
  {name:"WebBeds", blurb:"Proposed. A second bedbank in the same comparison, so nobody runs six searches for one hotel.", tint:DIM, status:"not connected", statusKind:"off",
   glyph:"M3.5 18V8 M3.5 14h17v4 M20.5 14v-2.5a2.5 2.5 0 0 0-2.5-2.5h-7v5 M7 11.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z",
   lastSync:"Not yet", usage:"Proposed", auth:"Partner agreement", scopes:[]},
  {name:"RateHawk", blurb:"Proposed. Adds its rates to the comparison Atlas builds for each hotel.", tint:DIM, status:"not connected", statusKind:"off",
   glyph:"M3.5 18V8 M3.5 14h17v4 M20.5 14v-2.5a2.5 2.5 0 0 0-2.5-2.5h-7v5 M7 11.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z",
   lastSync:"Not yet", usage:"Proposed", auth:"Partner agreement", scopes:[]},
  {name:"Expedia TAAP", blurb:"Proposed. The agent rate from Expedia TAAP beside the bedbanks.", tint:DIM, status:"not connected", statusKind:"off",
   glyph:"M3.5 18V8 M3.5 14h17v4 M20.5 14v-2.5a2.5 2.5 0 0 0-2.5-2.5h-7v5 M7 11.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z",
   lastSync:"Not yet", usage:"Proposed", auth:"Partner agreement", scopes:[]},
  {name:"MSC Cruises", blurb:"Proposed. Cabin grades and sailings for cruise extensions, read into the itinerary.", tint:DIM, status:"not connected", statusKind:"off",
   glyph:"M3.5 15.5h17l-2.2 4H5.7l-2.2-4Z M6 15.5V11h12v4.5 M9 11V7.5h6V11 M12 7.5V4.5",
   lastSync:"Not yet", usage:"Proposed", auth:"Partner agreement", scopes:[]},
  {name:"Widgety", blurb:"Proposed. Cruise content, ship pictures and deck plans for proposals.", tint:DIM, status:"not connected", statusKind:"off",
   glyph:"M3.5 15.5h17l-2.2 4H5.7l-2.2-4Z M6 15.5V11h12v4.5 M9 11V7.5h6V11 M12 7.5V4.5",
   lastSync:"Not yet", usage:"Proposed", auth:"API key", scopes:[]}
];

/* Background catalogue. Each entry is pure CSS so a tile is the real thing at
   thumbnail size, not a picture of it. */
const BG_DEFS = [
  {id:"bloom", name:"Bloom", cat:"Signature",
   css:"background:radial-gradient(60% 48% at 50% 34%, var(--accent-faint), transparent 72%), radial-gradient(44% 38% at 16% 84%, rgba(255,255,255,.05), transparent 70%)",
   thumb:"background:radial-gradient(62% 58% at 46% 34%, var(--accent-soft), transparent 74%), radial-gradient(50% 46% at 82% 84%, rgba(255,255,255,.08), transparent 72%), var(--surface-2)"},
  {id:"mist", name:"Mist", cat:"Signature",
   css:"background:radial-gradient(52% 44% at 24% 22%, rgba(255,255,255,.07), transparent 70%), radial-gradient(56% 46% at 80% 76%, rgba(255,255,255,.05), transparent 72%)",
   thumb:"background:radial-gradient(58% 52% at 24% 22%, rgba(255,255,255,.16), transparent 72%), radial-gradient(60% 54% at 82% 78%, rgba(255,255,255,.10), transparent 74%), var(--surface-2)"},
  {id:"grid", name:"Grid", cat:"Signature",
   css:"background-image:linear-gradient(var(--border) 1px, transparent 1px),linear-gradient(90deg, var(--border) 1px, transparent 1px);background-size:56px 56px;mask-image:radial-gradient(62% 56% at 50% 46%, #000, transparent 78%);-webkit-mask-image:radial-gradient(62% 56% at 50% 46%, #000, transparent 78%)",
   thumb:"background-color:var(--surface-2);background-image:linear-gradient(var(--border-strong) 1px, transparent 1px),linear-gradient(90deg, var(--border-strong) 1px, transparent 1px);background-size:14px 14px"},
  {id:"none", name:"None", cat:"Signature", css:"", thumb:"background:var(--surface-2)"},

  {id:"aurora", name:"Aurora", cat:"Gradient",
   css:"background:radial-gradient(70% 52% at 18% 8%, var(--bloom-a), transparent 66%), radial-gradient(64% 48% at 84% 22%, var(--bloom-b), transparent 68%), radial-gradient(70% 60% at 50% 104%, var(--bloom-c), transparent 70%);filter:blur(24px)",
   thumb:"background:radial-gradient(72% 60% at 16% 6%, var(--bloom-a), transparent 68%), radial-gradient(66% 54% at 86% 24%, var(--bloom-b), transparent 70%), radial-gradient(74% 66% at 50% 108%, var(--bloom-c), transparent 72%), var(--surface-2)"},
  {id:"horizon", name:"Horizon", cat:"Gradient",
   css:"background:linear-gradient(180deg, transparent 0%, var(--accent-faint) 58%, transparent 100%), radial-gradient(90% 40% at 50% 72%, var(--accent-soft), transparent 70%)",
   thumb:"background:linear-gradient(180deg, var(--surface-2) 0%, var(--accent-faint) 58%, var(--surface-2) 100%), radial-gradient(90% 44% at 50% 74%, var(--accent-soft), transparent 70%)"},
  {id:"dusk", name:"Dusk", cat:"Gradient",
   css:"background:linear-gradient(200deg, var(--bloom-c) -10%, transparent 46%), linear-gradient(20deg, var(--bloom-b) -10%, transparent 52%);opacity:.5",
   thumb:"background:linear-gradient(200deg, var(--bloom-c) -12%, transparent 48%), linear-gradient(20deg, var(--bloom-b) -12%, transparent 54%), var(--surface-2)"},
  {id:"ember", name:"Ember", cat:"Gradient",
   css:"background:radial-gradient(60% 70% at 84% 96%, var(--bloom-a), transparent 64%), radial-gradient(50% 60% at 10% 96%, var(--bloom-c), transparent 66%)",
   thumb:"background:radial-gradient(64% 76% at 84% 100%, var(--bloom-a), transparent 66%), radial-gradient(54% 66% at 8% 100%, var(--bloom-c), transparent 68%), var(--surface-2)"},

  {id:"mesh", name:"Mesh", cat:"Abstract",
   css:"background-image:radial-gradient(var(--border-strong) 1px, transparent 1px);background-size:22px 22px;mask-image:radial-gradient(70% 62% at 50% 46%, #000, transparent 76%);-webkit-mask-image:radial-gradient(70% 62% at 50% 46%, #000, transparent 76%)",
   thumb:"background-color:var(--surface-2);background-image:radial-gradient(var(--border-strong) 1px, transparent 1px);background-size:8px 8px"},
  {id:"contour", name:"Contour", cat:"Abstract",
   css:"background:repeating-radial-gradient(circle at 30% 110%, transparent 0 22px, var(--border) 22px 23px);mask-image:radial-gradient(80% 70% at 40% 80%, #000, transparent 78%);-webkit-mask-image:radial-gradient(80% 70% at 40% 80%, #000, transparent 78%)",
   thumb:"background:repeating-radial-gradient(circle at 26% 116%, var(--surface-2) 0 9px, var(--border-strong) 9px 10px)"},
  {id:"weave", name:"Weave", cat:"Abstract",
   css:"background:repeating-linear-gradient(48deg, transparent 0 16px, var(--border) 16px 17px), repeating-linear-gradient(-48deg, transparent 0 16px, var(--border) 16px 17px);opacity:.7",
   thumb:"background-color:var(--surface-2);background-image:repeating-linear-gradient(48deg, transparent 0 7px, var(--border-strong) 7px 8px), repeating-linear-gradient(-48deg, transparent 0 7px, var(--border-strong) 7px 8px)"},
  {id:"halo", name:"Halo", cat:"Abstract",
   css:"background:repeating-radial-gradient(circle at 50% 50%, transparent 0 46px, var(--accent-line) 46px 47px);mask-image:radial-gradient(60% 60% at 50% 50%, #000, transparent 72%);-webkit-mask-image:radial-gradient(60% 60% at 50% 50%, #000, transparent 72%)",
   thumb:"background:repeating-radial-gradient(circle at 50% 50%, var(--surface-2) 0 11px, var(--accent-line) 11px 12px)"},
  {id:"drift", name:"Drift", cat:"Abstract",
   css:"background:conic-gradient(from 210deg at 32% 38%, var(--bloom-b), transparent 38%), conic-gradient(from 20deg at 76% 70%, var(--bloom-a), transparent 34%);filter:blur(30px);opacity:.6",
   thumb:"background:conic-gradient(from 210deg at 32% 38%, var(--bloom-b), transparent 38%), conic-gradient(from 20deg at 76% 70%, var(--bloom-a), transparent 34%), var(--surface-2)"},
  {id:"scan", name:"Scanlines", cat:"Abstract",
   css:"background:repeating-linear-gradient(0deg, var(--border) 0 1px, transparent 1px 7px);mask-image:linear-gradient(180deg, #000, transparent 88%);-webkit-mask-image:linear-gradient(180deg, #000, transparent 88%)",
   thumb:"background-color:var(--surface-2);background-image:repeating-linear-gradient(0deg, var(--border-strong) 0 1px, transparent 1px 5px)"}
];

const THEMES = [
  {id:"dark", label:"Dark", group:"Dark", bg:"#0b0c0b", surface:"#1a1c19", ink:"#f2f3ef", accent:"#c8f04b"},
  {id:"indigo", label:"Indigo", group:"Dark", bg:"#0a0b13", surface:"#1a1b26", ink:"#f0f1fa", accent:"#8b93ff"},
  {id:"slate", label:"Slate", group:"Dark", bg:"#100e0c", surface:"#211c17", ink:"#f4f0ea", accent:"#e8a14a"},
  {id:"plum", label:"Plum", group:"Dark", bg:"#100a10", surface:"#20151f", ink:"#f6eef4", accent:"#f077b0"},
  {id:"ember", label:"Ember", group:"Dark", bg:"#0b0b0b", surface:"#1c1714", ink:"#f7f3ef", accent:"#f4561a"},
  {id:"harbour", label:"Harbour", group:"Dark", bg:"#0b0e10", surface:"#13171a", ink:"#f3f5f4", accent:"#5ee79a"},
  {id:"cargo", label:"Cargo", group:"Dark", bg:"#0a0a0a", surface:"#1a1c1a", ink:"#f2f5f2", accent:"#4ade80"},
  {id:"ocean", label:"Ocean", group:"Dark", bg:"#080e12", surface:"#141f25", ink:"#eaf4f8", accent:"#4fd4d0"},
  {id:"graphite", label:"Graphite", group:"Dark", bg:"#111112", surface:"#212124", ink:"#f4f4f5", accent:"#f4f4f5"},
  {id:"light", label:"Cream", group:"Light", bg:"#f4f2ed", surface:"#ffffff", ink:"#16181c", accent:"#0071e3"},
  {id:"warm", label:"Warm paper", group:"Light", bg:"#faf5ec", surface:"#fffdf9", ink:"#2a2016", accent:"#c9683f"},
  {id:"mist", label:"Mist", group:"Light", bg:"#eef1f4", surface:"#ffffff", ink:"#141e20", accent:"#0e9f6e"},
  {id:"sand", label:"Sand", group:"Light", bg:"#f6f1e6", surface:"#fffdf7", ink:"#221d12", accent:"#7d5fd6"}
];

const ADMIN_ICONS = {
  people:"M12 12.5a3.6 3.6 0 1 0 0-7.2 3.6 3.6 0 0 0 0 7.2Z M5 20.2c.9-3.1 3.6-4.9 7-4.9s6.1 1.8 7 4.9",
  teams:"M9 12a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 0 0 9 12Z M16.5 12.5a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z M2.6 19.6c.8-2.8 3.2-4.4 6.4-4.4s5.6 1.6 6.4 4.4 M17 15.4c2.2.4 3.7 1.8 4.3 4.2",
  structure:"M4.5 20V6.4A1.4 1.4 0 0 1 5.9 5h6.2a1.4 1.4 0 0 1 1.4 1.4V20 M13.5 10.5h4.6A1.4 1.4 0 0 1 19.5 12v8 M3 20h18 M7.5 8.5h2.5 M7.5 12h2.5",
  shield:"M12 3.6 19.5 6v6.1c0 4-3.1 6.9-7.5 8.3-4.4-1.4-7.5-4.3-7.5-8.3V6L12 3.6Z M9.2 12.2l2 2 3.6-3.7",
  agent:"M2 12h4l2.5-6 3.5 12 3-8 2 2h5",
  flow:"M18.5 8.5A5 5 0 0 0 8.9 7.3 3.8 3.8 0 0 0 6 14.6 M8 17.5l3.2 3.2 M11.2 20.7l3.2-3.2 M11.2 20.7V9.6",
  plug:"M9 3.5v5 M15 3.5v5 M6.5 8.5h11v3a5.5 5.5 0 0 1-11 0v-3Z M12 17v3.5",
  modules:"M6.6 4.4h10.8a2.2 2.2 0 0 1 2.2 2.2v10.8a2.2 2.2 0 0 1-2.2 2.2H6.6a2.2 2.2 0 0 1-2.2-2.2V6.6a2.2 2.2 0 0 1 2.2-2.2Z M4.4 9.6h15.2 M9.6 19.6V9.6",
  health:"M3 12.5h3.4l2-5 3 10 2.2-5H21",
  lock:"M6.5 10.5h11a1.5 1.5 0 0 1 1.5 1.5v7a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19v-7a1.5 1.5 0 0 1 1.5-1.5Z M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3",
  audit:"M8 3.5h8l3.5 3.5v13a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 6 3.5h2Z M9 12h6 M9 16h4",
  brand:"M12 3.5 14.6 9l6.4.6-4.8 4.2 1.4 6.2-5.6-3.3-5.6 3.3 1.4-6.2L3 9.6 9.4 9 12 3.5Z",
  bell:"M6 8.5a6 6 0 0 1 12 0c0 6.5 2.6 8.5 2.6 8.5H3.4S6 15 6 8.5Z M10.3 20.5a1.94 1.94 0 0 0 3.4 0",
  data:"M4.5 7.5c0-1.7 3.4-3 7.5-3s7.5 1.3 7.5 3-3.4 3-7.5 3-7.5-1.3-7.5-3Z M4.5 7.5v9c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-9 M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"
};

const ADMIN_CARDS = [
  {id:"people", group:"ORGANISATION", title:"People & access", icon:"people", tint:"#6ad0f0",
   blurb:"Invite, suspend and offboard the people who use Pulse.",
   tags:["16 people","6 teams","2 brands"], badge:"2 waiting", badgeKind:"warn",
   footer:"Last login checked 4 minutes ago", action:"Review 2 invites",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Add, invite or remove employees","",""],["Create teams and departments","6 teams"],["Assign managers","4 reporting lines"],
     ["Set locations","Dublin office · Home working"],["Suspend accounts","none suspended"],["View last login","16 people tracked"]]},
  {id:"teams", group:"ORGANISATION", title:"Roles & permissions", icon:"shield", tint:"var(--accent)",
   blurb:"Permission templates, and exactly what each person can reach.",
   tags:["4 roles","64 permissions","3 scopes"],
   heroLabel:"THE QUESTION THIS ANSWERS", heroAction:"Show me what someone can access",
   heroText:"Pick a person and see every traveller, booking, action and export they can reach, resolved through their grants rather than guessed from the menus.",
   footer:"Preview Pulse as another user", action:"Open preview",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Create permission templates","4 in use"],["View, edit, export and delete access","per permission"],
     ["Restrict by team, brand or record owner","3 scopes"],["Set approval limits","Margins under 18%"],["Preview Pulse as another user",""]]},
  {id:"structure", group:"ORGANISATION", title:"Company structure", icon:"structure", tint:"#f0c04b",
   blurb:"Who reports to whom, where they work and when.",
   tags:["2 brands","Europe/Dublin","EUR"],
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Company details","Freedom Travel"],["Brands","Freedom Travel · Solo Travel"],["Teams","6"],["Locations","2"],
     ["Reporting lines","4"],["Working hours","09:00 to 17:30, Mon to Sat"],["Holidays","Irish public holidays"],
     ["Default currency and timezone","EUR · Europe/Dublin"]]},

  {id:"agents", group:"CONTROL", title:"Agents & AI controls", icon:"agent", tint:"var(--accent)",
   blurb:"What agents may read, what they may do, and where they must stop.",
   tags:["7 agents","284 actions today","€0.54 spent"],
   heroLabel:"GLOBAL CONTROL", heroAction:"Pause every agent",
   heroText:"One switch stops every agent immediately. Anything mid-run finishes its current step and then holds.",
   footer:"Anything sent to a traveller or a supplier needs a yes", action:"Review limits",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Create approved agent roles","7 approved"],["Control which data agents can read","by permission"],
     ["Control which actions agents can take","read · write · external"],["Set approval requirements","all write tools", true],
     ["Set spending and usage limits","€40/month cap"],["Manage agent memory and retention","90 days"]]},
  {id:"wf", group:"CONTROL", title:"Workflow controls", icon:"flow", tint:"#9d8cf5",
   blurb:"The guardrails for anything that runs on its own.",
   tags:["Managers only","2 approval rules","Retry twice"],
   footer:"Recurring runs live in Work, on the Calendar", action:"Open Work",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Who can create workflows","Managers only"],["Maximum autonomy","proposes, never books", true],
     ["Approval rules","2 configured"],["Failure handling","retry twice, then notify"],
     ["Usage limits","500 runs/day"],["Global pause","all workflows", true],["Default notification settings","inbox only"]]},
  {id:"notif", group:"CONTROL", title:"Notifications", icon:"bell", tint:"#f0994b",
   blurb:"Which events reach people, on which channel, and when not to.",
   tags:["Inbox","Teams","Quiet 19:00 to 07:00"],
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Which events trigger notifications","16 of 22 events"],["Email","", true],["WhatsApp","", true],
     ["Mobile push","", false],["In-app","", true],["Escalation rules","after 4 hours unread"],
     ["Quiet hours","19:00 to 07:00"],["Daily and weekly summaries","07:00 daily"]]},

  {id:"integrations", group:"SYSTEMS", title:"Integrations", icon:"plug", tint:"#6ad0f0",
   blurb:"Vertical, email, Teams, WhatsApp and the proposed supplier connections.",
   tags:["5 connected","6 proposed","All live"],
   footer:"Every connection synced in the last hour", action:"Open integrations",
   listLabel:"CONNECTIONS",
   rows:[["Vertical","read and write"],["Outlook","read and send"],["Microsoft Teams","read only"],["WhatsApp Business","read and send"],
     ["Instagram","read only"],["Hotelbeds, WebBeds, RateHawk, Expedia TAAP","proposed"],["MSC Cruises and Widgety","proposed"]]},
  {id:"modules", group:"SYSTEMS", title:"Modules & configuration", icon:"modules", tint:"#f0c04b",
   blurb:"Turn modules on, and make Pulse speak the business's own words.",
   tags:["3 installed","1 available","2 renamed terms"],
   heroLabel:"TERMINOLOGY", heroAction:"Edit terminology",
   heroText:"Person reads as Traveller, and Organisation reads as Supplier, everywhere in the interface, including what Helios says back to you.",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Enable or disable modules","3 installed"],["Rename business terminology","2 overridden"],
     ["Create custom fields","11 fields"],["Configure statuses","6 sets"],["Edit record types","9 types"],
     ["Set required information","per record type"],["Manage form layouts","4 layouts"]]},
  {id:"health", group:"SYSTEMS", title:"Data health", icon:"health", tint:"#e2705c",
   blurb:"What Pulse found in the data, and the fix for each.",
   tags:["7 issue types","198 records affected"], badge:"3 fixes ready", badgeKind:"warn",
   footer:"Last scanned 12 minutes ago", action:"Fix 3 automatically",
   listLabel:"ISSUES FOUND",
   trend:[286,262,248,231,219,207,198],
   bySeverity:[["High","112",RED],["Medium","54",AMBER],["Low","32",DIM]],
   issues:[["Duplicate travellers","61","high","Merge on matching name, email and date of birth","Fix automatically"],
     ["Missing required fields","48","high","Bookings with no emergency contact","Fix automatically"],
     ["Preferences only in notes","22","medium","Hotel and room preferences typed into free text","Review"],
     ["Out-of-date information","32","medium","No trip or enquiry in over 3 years","Review"],
     ["Bookings with no consultant","3","high","Three web bookings have no consultant against them","Assign"],
     ["Unmatched supplier invoices","20","low","Invoices with no booking attached yet","Review"],
     ["Records needing review","12","low","Flagged by an agent as inconsistent","Review"]],
   rows:[]},

  {id:"security", group:"GOVERNANCE", title:"Security", icon:"lock", tint:"#8fa6ff",
   blurb:"Sign-in, sessions, devices and the keys that reach the API.",
   tags:["SSO on","2FA enforced","3 API keys"], badge:"2 advisories", badgeKind:"warn",
   footer:"2 security recommendations open", action:"Review",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Single sign-on","Microsoft 365", true],["Two-factor authentication","enforced", true],
     ["Login policies","30-day session"],["Active sessions","19"],["Approved devices","24"],
     ["IP restrictions","off", false],["Security alerts","on", true],["API keys","3 active"],
     ["Data retention rules","7 years"]]},
  {id:"audit", group:"GOVERNANCE", title:"Audit log", icon:"audit", tint:"#9d8cf5",
   blurb:"A locked history of who changed what. Searchable, exportable, never editable.",
   tags:["Append-only","7-year retention"],
   footer:"Nobody can edit or delete entries", action:"Export",
   listLabel:"WHAT IS RECORDED",
   rows:[["Permission changes","12 this month"],["Employee access","64"],["Data exports","5"],
     ["Integration changes","4"],["Agent actions","1,860"],["Deleted records","2"],["Admin changes","18"]]},
  {id:"datamgmt", group:"GOVERNANCE", title:"Data management", icon:"data", tint:"#5fe0a8",
   blurb:"Import, export, restore and, carefully, delete.",
   tags:["Backup 02:00","30-day restore"],
   footer:"Last backup completed 02:00 today", action:"Run backup",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Import data","CSV, Vertical, Outlook"],["Export data","full or per module"],["Backup status","healthy · 02:00 daily"],
     ["Restore previous versions","30 days available"],["Merge records","61 candidates"],
     ["Data retention","7 years"],["Delete company data","requires two admins"]]},

  {id:"brand", group:"EXPERIENCE", title:"Branding", icon:"brand", tint:"var(--accent)",
   blurb:"Logos, accent colour, templates and how agents appear.",
   tags:["2 brands","3 templates"],
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Company logo","freedom-travel-mark.svg"],["Pulse accent colour","oklch(0.82 0.17 155)"],
     ["Email templates","4"],["Document templates","3"],["Agent appearance","12 faces · 6 shells"],
     ["Customer-facing portal branding","on", true]]},
  {id:"appearance", group:"EXPERIENCE", title:"Appearance & themes", icon:"brand", tint:"#6ad0f0",
   blurb:"Pick a light or dark theme for how Pulse looks to you.",
   tags:["8 themes","4 dark","4 light"],
   listLabel:"THEMES", rows:[]}
];

/* How each Settings row is changed, keyed by the row's label in ADMIN_CARDS.
   A list = pick one from a menu (include the row's current value). "text" = type it in.
   A row with no entry here is shown as a fact and can't be edited. Re-skin with the rows. */
const ADMIN_CHOICES = {
  "Set approval limits": ["Margins under 15%", "Margins under 16%", "Margins under 18%", "Margins under 20%"],
  "Company details": "text",
  "Working hours": "text",
  "Holidays": ["Irish public holidays", "UK bank holidays", "No holidays set"],
  "Default currency and timezone": ["EUR · Europe/Dublin", "GBP · Europe/London", "USD · America/New_York"],
  "Set spending and usage limits": ["€20/month cap", "€40/month cap", "€100/month cap", "No cap"],
  "Manage agent memory and retention": ["30 days", "90 days", "1 year", "Until deleted"],
  "Who can create workflows": ["Admins only", "Managers only", "Everyone"],
  "Failure handling": ["retry once, then notify", "retry twice, then notify", "notify at once"],
  "Usage limits": ["100 runs/day", "500 runs/day", "2,000 runs/day"],
  "Default notification settings": ["inbox only", "inbox and email", "inbox and WhatsApp", "inbox and Teams"],
  "Escalation rules": ["after 1 hour unread", "after 4 hours unread", "after 1 day unread", "never"],
  "Quiet hours": ["18:00 to 08:00", "19:00 to 07:00", "22:00 to 06:00", "off"],
  "Daily and weekly summaries": ["07:00 daily", "08:00 daily", "Mondays 08:00", "off"],
  "Login policies": ["8-hour session", "7-day session", "30-day session", "90-day session"],
  "Data retention rules": ["1 year", "3 years", "7 years", "10 years"],
  "Data retention": ["1 year", "3 years", "7 years", "10 years"],
  "Export data": ["full or per module", "full only", "admins only"],
  "Pulse accent colour": "text"
};

const ADMIN_GROUPS = [
  ["ORGANISATION", "repeat(3,1fr)"],
  ["CONTROL", "repeat(3,1fr)"],
  ["SYSTEMS", "repeat(3,1fr)"],
  ["GOVERNANCE", "repeat(3,1fr)"],
  ["EXPERIENCE", "repeat(3,1fr)"]
];

/* ---- activity feeds ---- */
/* Source keys: the old ones stay for any seed that still names them. */
const SRC_TINT = {Gmail:"#f07a9d", Pulse:"var(--accent)", Sage:"#6ad0f0", WhatsApp:"#5fe0a8",
  HubSpot:"#f0994b", Xero:"#8fa6ff", Agent:"var(--accent)",
  Vertical:"#8fa6ff", Outlook:"#6ad0f0", Teams:"#c8b4f0", Instagram:"#f07a9d", Web:"#f0c04b"};
const SRC_ABBR = {Gmail:"GM", Pulse:"PL", Sage:"SG", WhatsApp:"WA", HubSpot:"HS", Xero:"XR", Agent:"AI",
  Vertical:"VT", Outlook:"OL", Teams:"TM", Instagram:"IG", Web:"WB"};

const DATA_EVENTS = [
  ["New traveller created","Margaret Hayes was added from a Solo Travel web enquiry about Sicily.","Website","Hayes household","Web","completed"],
  ["Booking imported","BK-40817 for the Gleeson trip to Washington DC matched to the traveller record.","Vertical sync","Gleeson household","Vertical","completed"],
  ["Email received","The Murphys' first enquiry: Italy and a cruise in June, budget €7,500. Filed against the record.","michael.murphy@example.ie","Murphy household","Outlook","completed"],
  ["File uploaded","Murphy proposal, 9 pages, indexed for Helios.","Niamh Kelly","Murphy household","Pulse","completed"],
  ["38 payments imported","Vertical brought in 38 deposits and balances across 31 bookings.","Vertical sync","31 bookings","Vertical","completed"],
  ["Enquiry tagged","Instagram enquiry about Ksamil tagged to the Albania campaign.","Instagram","Albania campaign","Instagram","completed"],
  ["Form submitted","Honeymoon enquiry for the Maldives in May, two adults.","Website","Hogan household","Web","completed"],
  ["WhatsApp message received","Photo of the Kennedys' passports filed against their Rome booking.","Clodagh Ryan","Kennedy household","WhatsApp","completed"],
  ["Teams call logged","Twenty minutes with MSC on cabin grades, noted against the Murphy quote.","Conor Byrne","Murphy household","Teams","completed"]
];

const PEOPLE_EVENTS = [
  ["Méabh approved a refund","€185 goodwill on the Hennessy booking after the room change in Palma.","Méabh Kavanagh","Hennessy household","Pulse","completed"],
  ["Sinéad changed a booking","Gleeson return flight moved to the evening departure at their request.","Sinéad Lynch","Gleeson household","Pulse","completed"],
  ["Ciara assigned a task","Margin review for Solo Travel 2027 pricing handed to Róisín, due Friday.","Ciara Mooney","Solo Travel","Pulse","completed"],
  ["Accounts uploaded a report","November supplier payment run, six sheets.","Méabh Kavanagh","Freedom Travel","Pulse","completed"],
  ["Clodagh edited traveller details","Emergency contact added so the travel pack can go out.","Clodagh Ryan","Kennedy household","Pulse","completed"],
  ["Tomás finished a recce","Lipari hotel walked and photographed for the 2027 Sicily departures.","Tomás Kinsella","Solo Travel","Pulse","completed"],
  ["Margin approval raised","Murphy quote at 16.67%, under the 18% target, sent up for sign-off.","Niamh Kelly","Murphy household","Pulse","awaiting"],
  ["Group hold requested","12 extra places on the May Sicily date, waiting on the second approval.","Pádraig Healy","Solo Travel","Pulse","awaiting"]
];

const AI_EVENTS = [
  ["Ledger checked 212 balances","Three past due, €9,140 between them. All three paid their deposits on time.","Ledger","3 bookings","Agent","working"],
  ["Echo followed up a quote","Hogan honeymoon quote unanswered after 48 hours. A short nudge is drafted.","Echo","Hogan household","Outlook","working"],
  ["Atlas compared four suppliers","Hotel Artemide, Rome: €690 to €895 for the same 3 nights. Hotelbeds is cheapest.","Atlas","Murphy household","Agent","working"],
  ["Helios prepared a report","Weekly sales and margin one-pager written and filed.","Helios","Management","Agent","working"],
  ["Agent paused for approval","Balance reminder to the Tierneys drafted. It needs your yes before it sends.","Ledger","Tierney household","Agent","awaiting"],
  ["Verity held a travel pack","Gleeson transfer voucher names the wrong Wyndham. Pack held until it matches.","Verity","Gleeson household","Agent","completed"],
  ["Compass suggested a trip","Sarah Brennan: the Albanian Riviera or Puglia for September.","Compass","Brennan household","Agent","completed"],
  ["Muse built an audience","21 Albania enquirers with marketing consent, ready for the spring follow-up.","Muse","Albania campaign","Instagram","completed"]
];

const STREAM_DEFS = [
  {id:"data", title:"New data", sub:"Information entering Pulse", pool:DATA_EVENTS, every:3200,
   tint:"#6ad0f0", icon:"M4.5 7.5c0-1.7 3.4-3 7.5-3s7.5 1.3 7.5 3-3.4 3-7.5 3-7.5-1.3-7.5-3Z M4.5 7.5v9c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-9 M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"},
  {id:"people", title:"Employee activity", sub:"Decisions people made", pool:PEOPLE_EVENTS, every:6400,
   tint:"#f0c04b", icon:"M12 12.5a3.6 3.6 0 1 0 0-7.2 3.6 3.6 0 0 0 0 7.2Z M5 20.2c.9-3.1 3.6-4.9 7-4.9s6.1 1.8 7 4.9"},
  {id:"ai", title:"AI activity", sub:"Agents at work", pool:AI_EVENTS, every:4600,
   tint:"var(--accent)", icon:"M2 12h4l2.5-6 3.5 12 3-8 2 2h5"}
];

/* The side rail. Order is locked (PulseLogic puts it back): Home, Briefing, then the Dashboards
   group (Overview, one dashboard per ASPECT_DEFS area, then any added with Add dashboard), then
   the Workspace group (Agents, Approvals, Records, Work, Activity). Re-skin the labels, icons and
   the two group titles here. Records and Work nest their own tabs from REC_SECTIONS and WORK_SECTIONS. */
const NAV = [
  {label:"Home", icon:"helios", page:"Home"},
  {label:"Briefing", icon:"brief", page:"Brief"},
  {section:"Dashboards"},
  {label:"Overview", icon:"navDash", page:"Dashboard"},
  {section:"Workspace"},
  {label:"Agents", icon:"navAgents", page:"Agents"},
  {label:"Approvals", icon:"approvals", page:"Approvals"},
  {label:"Records", icon:"navRecords", page:"Records"},
  {label:"Work", icon:"navWork", page:"Work"},
  {label:"Activity", icon:"pulseLine", page:"Activity", live:true}
];

/* The signed-in owner: the rail card and the top bar read this. While they are
   Away, delegate takes their approvals. */
const OWNER = {name:"Ciara Mooney", initials:"CM", role:"Managing Director", org:"Freedom Travel", delegate:"Deirdre Walsh"};

/* The top-bar island and its Today card.
   needs: what only the owner can do, most important first. key = an ITEMS key, so acting
   here clears the inbox item (and the Approvals entry when approval is set). subject names
   the record in short, for the line that confirms what was done.
   raised = minutes ago. due = {in: minutes from now} or {day: days from today, at: "HH:MM"};
   with no deadline give stat instead, the one number that matters.
   act: done = handled with that label, ask = a question for Helios, open = a page.
   busy shows while a done action runs. critical items still reach the owner in Focus or Away.
   updates: for your information. They never badge the island.
   arrival: one live update the island shows once, delay seconds after the app opens. */
/* `by` on a need is the AGENT_DEFS id of the agent that raised it: its face shows on the item.
   stock = Atlas, ops = Verity, visits = Echo, credit = Ledger, counter = Compass, briefing = Briefing. */
const NOTIFY = {
  needs: [
    {key:"po", by:"stock", subject:"Murphy quote", title:"Approve the Murphy margin", meta:"€7,200 sell on €6,000 cost, 16.67%. Built by Niamh Kelly.",
     tone:"accent", raised:18, due:{in:102}, dueLabel:"Quote due",
     act:{label:"Approve", done:"Approved"}, approval:"a1", open:{page:"Approvals", label:"Open in Approvals"}},
    {key:"visit", by:"ops", subject:"Gleeson travel pack", title:"Fix the Gleeson transfer voucher", meta:"Capital Transfers named the wrong Wyndham. Orla is on documents today.",
     tone:"warn", raised:124, due:{day:1, at:"12:00"}, dueLabel:"Pack due",
     act:{label:"Assign Orla", done:"Orla assigned"}, open:{page:"Work", extra:{workSection:"tasks"}, label:"Open tasks"}},
    {key:"task", by:"briefing", subject:"Sicily May places", title:"Sicily in May: hold 12 more places?", meta:"4 places left and 9 solo enquiries waiting",
     tone:"warn", raised:560, due:{day:2, at:"17:00"}, dueLabel:"Hold ends",
     act:{label:"Prep me", ask:"Should we hold more places on the May Sicily departure?"}, open:{page:"Brief", label:"Open Briefing"}},
    {key:"auto", by:"credit", subject:"Balance reminders", title:"3 balance reminders need your yes", meta:"€9,140 between them. The oldest is 9 days past due.",
     tone:"warn", raised:138, stat:{n:"3", u:"waiting"},
     act:{label:"Show them", ask:"Which balances are overdue?"}, open:{page:"Activity", label:"Open Activity"}}
  ],
  updates: [
    {id:"u-mention", who:"Orla Quinn", person:"orla", text:"mentioned you on “Gleeson transfer voucher”", ago:52,
     open:{page:"Work", extra:{workSection:"tasks"}}},
    {id:"u-helios", who:"Helios", text:"noticed Albania enquiries from Instagram are converting well", ago:124,
     ask:"How is the Albania campaign doing?"},
    {id:"u-brief", who:"Briefing", text:"posted your morning brief.", at:"07:00",
     open:{page:"Brief"}}
  ],
  arrival: {id:"u-conor", who:"Conor Byrne", person:"conor", text:"MSC will hold a balcony cabin for the Murphys until Friday.",
    delay:40, open:{page:"Work", extra:{workSection:"tasks"}}}
};

/* Top-bar presence: who is working today. who = a CAL_PEOPLE key (calendarData.js),
   seen = minutes since they were last active in Pulse, where = where they are today.
   Each person's next commitment comes from the calendar seed. */
const TEAM_TODAY = [
  {who:"deirdre", role:"Operations Manager", where:"Dublin office", seen:2},
  {who:"niamh", role:"Senior Travel Consultant", where:"Dublin office", seen:11},
  {who:"orla", role:"Operations Coordinator", where:"Working from home", seen:34},
  {who:"aisling", role:"Travel Consultant", where:"Dublin office", seen:61},
  {who:"roisin", role:"Solo Travel Lead", where:"Dublin office", seen:188}
];

/* Real places for the maps, as [lat, lng]. Re-skin per client.
   places: the Dublin office and the destination regions (the regions are the Operations legend).
   sites: this week's travellers per region, [name, lat, lng, van]; van = a transfer is on the road there now. */
const GEO = {
  places: {
    "Dublin office": [53.3398, -6.2603],
    "Italy and Albania": [41.9028, 12.4964],
    "Spain and Portugal": [41.3874, 2.1686],
    "North America": [38.9072, -77.0369]
  },
  sites: {
    "Dublin office": [
      ["Dublin Airport", 53.4264, -6.2499, true],
      ["Shannon Airport", 52.7019, -8.9248],
      ["Cork Airport", 51.8413, -8.4911]
    ],
    "Italy and Albania": [
      ["Kennedy, Rome", 41.8897, 12.4700, true],
      ["Cassidy, Naples", 40.8518, 14.2681],
      ["O'Shea, Sorrento", 40.6263, 14.3758, true],
      ["Solo recce, Palermo", 38.1157, 13.3615],
      ["Solo recce, Lipari", 38.4675, 14.9540],
      ["Power, Ksamil", 39.7700, 19.9990, true]
    ],
    "Spain and Portugal": [
      ["Daly, Barcelona", 41.3851, 2.1734, true],
      ["Hennessy, Palma", 39.5696, 2.6502],
      ["Brady, Albufeira", 37.0891, -8.2479, true],
      ["Kearney, Lisbon", 38.7223, -9.1393],
      ["Solo group, Seville", 37.3891, -5.9845],
      ["Dolan, Málaga", 36.7213, -4.4214, true]
    ],
    "North America": [
      ["Gleeson, Hyattsville", 38.9559, -76.9455, true],
      ["Lennon, New York", 40.7580, -73.9855],
      ["Fahy, Boston", 42.3601, -71.0589, true],
      ["Reilly, Orlando", 28.5384, -81.3789],
      ["Moriarty, Philadelphia", 39.9526, -75.1652]
    ]
  }
};

/* Inbox items follow the real InboxItem shape: what happened, why it matters, what I can do. */
const ITEMS = {
  po:{kind:"Approval", importance:"high", icon:ICONS.approvals, age:"18m",
    title:"Murphy quote at 16.67% margin, €7,200",
    why:"Built by Niamh Kelly with Atlas. It sits under the 18% target margin, so it routed to you.",
    detail:"Rome, Naples, a 5-night MSC cruise to Barcelona and 3 nights there, 4 to 17 June 2027. Supplier cost €6,000, sell €7,200, €300 under the Murphys' budget. Approving writes the decision as you and fires core.approval.updated.",
    actionLabel:"Approve", secondaryLabel:"Request changes", group:"Approvals",
    fields:[{k:"Provider",v:"core.approvals"},{k:"Requested by",v:"Niamh Kelly"},{k:"Sell",v:"€7,200"},{k:"Record",v:"Q-2291"}],
    history:[{when:"Today 08:54",text:"Niamh Kelly raised the request"},{when:"Today 08:54",text:"Routed to Ciara Mooney, under target margin"}]},
  visit:{kind:"Task", importance:"high", icon:ICONS.visits, age:"2h",
    title:"Gleeson travel pack held: wrong hotel on the transfer voucher",
    why:"They fly to Washington DC in 4 days. The voucher names Wyndham Garden Washington North; the hotel booked is Wyndham Garden Washington DC Area, Hyattsville.",
    detail:"The voucher came from Capital Transfers. Verity matched it against the booking in Vertical and held the pack. Nobody owns the correction yet, and Orla Quinn is on documents today.",
    actionLabel:"Assign Orla", secondaryLabel:"Reassign", group:"Work",
    fields:[{k:"Provider",v:"documents.check"},{k:"Booking",v:"BK-40817"},{k:"Departs",v:"In 4 days"},{k:"Status",v:"held"}],
    history:[{when:"Yesterday 16:20",text:"Sinéad Lynch confirmed the hotel"},{when:"Today 07:40",text:"Verity held the travel pack"}]},
  auto:{kind:"Alert", importance:"normal", icon:ICONS.autos, age:"3h",
    title:"3 balance reminders need your yes",
    why:"Ledger drafted a reminder for each balance past its due date, €9,140 between them.",
    detail:"All three paid their deposits on time, so the drafts are friendly. Each step is recorded in automation_run_steps with its input and output.",
    actionLabel:"Send the three", secondaryLabel:"Edit first", group:"Automations",
    fields:[{k:"Automation",v:"Balance reminders"},{k:"Run",v:"09:00"},{k:"Drafted",v:"3"},{k:"Waiting on",v:"Your yes"}],
    history:[{when:"Today 09:00",text:"3 reminders drafted and parked"},{when:"Yesterday 09:00",text:"2 reminders sent and paid"}]},
  task:{kind:"Task", importance:"normal", icon:ICONS.work, age:"Thu",
    title:"Solo Travel Sicily, May: hold 12 more places",
    why:"The May departure of Sicily and the Aeolian Islands has 4 places left and 9 solo enquiries waiting.",
    detail:"Pádraig Healy has the hotels and flights ready to hold 12 more places until Friday. Holding them commits €3,600 in deposits; at €2,295 a place the 12 are worth €27,540 in sales. Tomás Kinsella can lead a group of 24.",
    actionLabel:"Open record", secondaryLabel:"Assign", group:"Work",
    fields:[{k:"Provider",v:"core.tasks"},{k:"Due",v:"Friday"},{k:"Assignee",v:"Ciara Mooney"},{k:"Priority",v:"normal"}],
    history:[{when:"Today 08:00",text:"Briefing raised it from the Solo Travel enquiries"},{when:"Yesterday 15:30",text:"Pádraig Healy asked for the hold"}]}
};
const ORDER = ["po","visit","auto","task"];

const ANSWERS = {
  credit:{tool:"core_search", effect:"read",
    text:"Three customer balances are past their due date, €9,140 between them. None is a worry yet: all three paid their deposits on time. The Tierney balance is the oldest at 9 days.",
    cols:["Booking","Balance","Late","Consultant"],
    rows:[["Tierney, Tenerife","€3,860","9d","E. Fitzgerald"],["Carroll, Lanzarote","€2,980","6d","E. Fitzgerald"],["Daly, Barcelona","€2,300","3d","S. Lynch"]],
    actions:[["Draft balance reminders",1],["Open the Tierney booking",0]]},
  jobs:{tool:"core_tasks_find", effect:"read",
    text:"Five quotes have gone 48 hours without an answer, €31,400 of holidays between them. Echo has a nudge drafted for each. Two are worth a call rather than an email: the Hogan honeymoon and Margaret Hayes on the Sicily departure.",
    cols:["Quote","Traveller","Waiting","Consultant"],
    rows:[["Maldives honeymoon","Hogan","3d","A. Doyle"],["Sicily and the Aeolian Islands","Margaret Hayes","2d","F. Moran"],["New York at Christmas","Lennon","2d","E. Fitzgerald"]],
    actions:[["Send the three nudges",1],["Open Work, Tasks",0]]},
  chase:{tool:"core_email_draft", effect:"write", confirm:true,
    confirmSummary:"Send one balance reminder to Brendan Tierney for €3,860 on the Tenerife booking, 9 days past due, with a link to pay by card.",
    text:"Drafted. This is a write tool, so I have not sent it. The proposal is stored with a hash of the exact arguments, and confirming replays those stored arguments rather than anything from your yes.",
    actions:[["Confirm and send",1],["Edit draft",0]]},
  sync:{tool:"core_operations_health", effect:"read",
    text:"Everything is connected and current. Vertical synced 3 minutes ago and this month's 164 bookings match line for line. Outlook, Teams and WhatsApp all synced in the last ten minutes.",
    actions:[["Open System health",1],["Show the sync log",0]]},
  visits:{tool:"departures_find", effect:"read",
    text:"Fourteen travel packs go out in the next seven days and Verity has checked all of them. Thirteen match the booking line for line. The Gleeson pack for Washington DC is held: the transfer voucher names the wrong Wyndham.",
    cols:["Traveller","Destination","Departs","Pack"],
    rows:[["Gleeson","Washington DC","In 4 days","held"],["Kennedy","Rome","In 2 days","ready"],["Brady","Albufeira","In 3 days","ready"]],
    actions:[["Give the voucher to Orla",1],["Open Departures",0]]},
  lease:{tool:"core_search", effect:"read",
    text:"Hold them. The May date has 4 places left and 9 solo enquiries waiting, 6 of them asking about May, Margaret Hayes among them. The April date filled in five weeks. Twelve more places at €2,295 is €27,540 of sales for €3,600 in deposits, and Tomás can lead a group of 24.",
    cols:["Sicily, May","Now"],
    rows:[["Places left","4"],["Solo enquiries waiting","9"],["Deposits to hold 12","€3,600"]],
    actions:[["Tell Pádraig to hold them",1],["Open the departure",0]]},
  brennan:{tool:"core_search", effect:"read",
    text:"Sarah Brennan books every September and picks small boutique hotels near the water. She loved the beachfront hotel in the Algarve in 2024 and usually spends €2,400 to €2,800. Compass suggests Ksamil on the Albanian Riviera or a masseria in Puglia: both new to her and both inside her usual spend.",
    cols:["Sarah Brennan","Since 2019"],
    rows:[["Holidays with us","6"],["Usual month","September"],["Typical spend","€2,400 to €2,800"]],
    actions:[["Draft a note for Aisling",1],["Open her record",0]]},
  margin:{tool:"core_search", effect:"read",
    text:"The Murphy holiday sells at €7,200 on €6,000 of supplier cost: €1,200 gross profit, 16.67%. That is under the 18% target, which is why it is with you, but it lands €300 under their €7,500 budget and Hotelbeds saved €205 on the Rome hotel alone. I would approve it.",
    cols:["Murphy holiday","4 to 17 June"],
    rows:[["Sell","€7,200"],["Supplier cost","€6,000"],["Gross profit","€1,200 (16.67%)"]],
    actions:[["Approve the margin",1],["Open the quote",0]]},
  campaign:{tool:"core_search", effect:"read",
    text:"The Albania campaign on Instagram has brought in 38 enquiries. 9 booked, €4,180 gross profit between them. 21 of the rest gave marketing consent, so Muse has them as an audience for a spring follow-up.",
    cols:["Albania campaign","So far"],
    rows:[["Enquiries","38"],["Booked","9"],["Gross profit","€4,180"]],
    actions:[["Build the follow-up audience",1],["Open Marketing",0]]},
  fallback:{tool:"core_search", effect:"read",
    text:"I can answer that from the records you have access to. Everything I reach goes through a registered tool with a declared permission. There is no SQL tool, and a record you may not see comes back as not found rather than forbidden.",
    actions:[["Show me what you can do",0]]}
};

// Turns a plain-English filter name into a full dashboard area: the "primitive
// vibe-coding" bit. No real backend, just a seeded generator so the same phrase
// always produces the same numbers, with direction and vocabulary nudged by
// keywords in the text (launch/growth trends up, complaint/issue trends down, a
// destination/cost/people/ops/customer word picks which metrics show).
function synthesizeCustomArea(name){
  const trimmed = (name || "").trim();
  if (!trimmed) return null;
  let seed = 0;
  for (let i = 0; i < trimmed.length; i++) seed = (seed * 31 + trimmed.charCodeAt(i)) >>> 0;
  const rnd = (n) => (((seed >>> (n % 24)) ^ (seed << ((n * 7) % 13))) >>> 0) % 997 / 997;
  const low = trimmed.toLowerCase();
  const has = (...words) => words.some(w => low.indexOf(w) > -1);
  const growth = has("expansion","growth","launch","scale","pilot","new","open","grow","demand","solo","cruise","honeymoon");
  const risk = has("risk","issue","delay","problem","complaint","fault","incident","churn","decline","cancel");
  const dir = risk ? -1 : (growth ? 1 : (rnd(2) > 0.45 ? 1 : -1));

  let vocab = "generic";
  if (has("albania","italy","sicily","spain","portugal","algarve","rome","barcelona","greece","croatia","america","new york","dubai","asia","region","destination"))
    vocab = "region";
  else if (has("cost","spend","budget","saving","margin","profit")) vocab = "cost";
  else if (has("staff","hiring","team","recruit","headcount","consultant")) vocab = "people";
  else if (has("supplier","bedbank","hotel","transfer","departure","ticket","voucher","document")) vocab = "ops";
  else if (has("customer","traveller","client","retention","repeat","solo","cruise","honeymoon","booking")) vocab = "customer";

  const V = {
    region:   {labels:["Enquiries","Bookings","Bookings value","Travellers"], unit:"EUR · 30 DAYS"},
    cost:     {labels:["Supplier cost","Cost per booking","Savings found","Margin kept"], unit:"EUR · 30 DAYS"},
    people:   {labels:["Headcount","Quotes per consultant","Time to quote","Retention"], unit:"PEOPLE"},
    ops:      {labels:["Departures","Lead time","Packs checked","Supplier changes"], unit:"DEPARTURES"},
    customer: {labels:["Travellers","Repeat rate","Lapsed","Feedback score"], unit:"TRAVELLERS"},
    generic:  {labels:["Volume","Rate","Cost","Coverage"], unit:"ACTIVITY · 30 DAYS"}
  }[vocab];

  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  let v0 = 40 + Math.floor(rnd(1) * 220);
  const chart = months.map((m, i) => {
    v0 = Math.max(8, Math.round(v0 * (1 + dir * (0.03 + rnd(i + 3) * 0.07))));
    return [m, v0, String(v0)];
  });
  const metrics = V.labels.map((label, i) => {
    const val = 20 + Math.floor(rnd(i + 5) * 400);
    const pct = 2 + Math.round(rnd(i + 9) * 18);
    const up = dir > 0 ? rnd(i + 12) > 0.25 : rnd(i + 12) > 0.7;
    const bars = [0,1,2,3,4,5,6,7,8].map(k => 0.3 + rnd(i * 3 + k) * 0.7);
    return [label, i === 1 ? pct + "%" : String(val), (up ? "+" : "−") + pct + (i === 1 ? "pt" : "%"), up ? "up" : "down", "vs last month", bars];
  });
  const capName = trimmed.replace(/\b\w/g, c => c.toUpperCase());
  const split = [
    [capName + ", Freedom Travel", String(Math.round(v0 * 0.5)), "48%", 1],
    ["Existing quotes", String(Math.round(v0 * 0.3)), "31%", 0],
    ["Everything else", String(Math.round(v0 * 0.2)), "21%", 0]
  ];
  const table = [1,2,3].map(w => [capName + ", week " + w, String(20 + Math.floor(rnd(20 + w) * 200)),
    (dir > 0 ? "+" : "−") + (3 + Math.floor(rnd(23 + w) * 14)) + "%", "Auto-tagged from records mentioning “" + low + "”"]);
  table.push(["Everything else", String(20 + Math.floor(rnd(30) * 200)), "0%", "Baseline"]);
  return {
    id: trimmed, label: capName, color: "var(--accent)", owner: "CUSTOM DASHBOARD",
    description: "Built from “" + trimmed + "” in plain words, out of the records Pulse already reads. Rename it to tighten it up.",
    kind: "columns", chartTitle: capName + " over time", chartUnit: V.unit,
    chart, splitTitle: "Where “" + low + "” shows up", split,
    tableCols: ["Item","Value","Change","Note"], table,
    metrics, legend: [capName, "Quotes", "Other"]
  };
}

function pickAnswer(q){
  const s = q.toLowerCase();
  if (/murphy|margin/.test(s)) return ANSWERS.margin;
  if (/sicily|aeolian|solo|places/.test(s)) return ANSWERS.lease;
  if (/depart|travel pack|voucher|gleeson|wyndham|document/.test(s)) return ANSWERS.visits;
  if (/albania|campaign|instagram|marketing|muse/.test(s)) return ANSWERS.campaign;
  if (/brennan|sarah|suggest|where next|recommend|compass/.test(s)) return ANSWERS.brennan;
  if (/chase|email|draft|send|remind/.test(s)) return ANSWERS.chase;
  if (/balance|deposit|overdue|owe|outstanding|payment|paid|tierney/.test(s)) return ANSWERS.credit;
  if (/task|late|slip|work|quote|follow/.test(s)) return ANSWERS.jobs;
  if (/sync|vertical|integration|connect|health|fail|broke/.test(s)) return ANSWERS.sync;
  return ANSWERS.fallback;
}

/* Suppliers and partners. The bedbanks, MSC and Trenitalia are fictional demo
   relationships: proposed connections, not live ones. */
const ORGS = [
  ["Tierney household","Customer","€3,860","9 days","watch"],
  ["Hotelbeds","Bedbank","€0","none","active"],
  ["MSC Cruises","Cruise line","€0","none","active"],
  ["Aer Lingus","Airline","€0","none","active"],
  ["WebBeds","Bedbank","€0","none","active"],
  ["RateHawk","Bedbank","€0","none","active"],
  ["Expedia TAAP","Bedbank","€0","none","active"],
  ["Trenitalia","Rail","€0","none","active"],
  ["Carroll household","Customer","€2,980","6 days","active"],
  ["Daly household","Customer","€2,300","3 days","active"]
];
const TEAMS = [
  ["Freedom Travel consultants","6 members","Niamh Kelly","core:quote:edit"],
  ["Solo Travel","4 members","Róisín Gallagher","core:booking:edit"],
  ["Operations","3 members","Deirdre Walsh","core:task:update"],
  ["Accounts","1 member","Méabh Kavanagh","core:approval:decide"],
  ["Marketing","1 member","Darragh Nolan","core:campaign:edit"],
  ["Management","1 member","Ciara Mooney","all core permissions"]
];
const LOCATIONS = [
  ["Dublin office","Dublin","9 staff","active"],
  ["Home working","Across Leinster","7 staff","active"]
];

/* Agent ids are kept from the template so every seed that names one still works:
   stock = Atlas, ops = Verity, visits = Echo, credit = Ledger, counter = Compass,
   briefing = the morning Briefing agent, close = the month-end group.
   Helios is the orchestrator; Muse (marketing) lives on the org chart only. */
const AGENT_DEFS = [
  {id:"close", name:"Month-end close", shape:"rim-capsule", tint:"#1b2430", state:"working", group:true,
   members:["credit","briefing","ops"], role:"Ledger, Briefing and Verity working the same close",
   when:"09:12", preview:"ledger: three balances still open.",
   thread:[
     {kind:"stamp", text:"Today 09:04"},
     {kind:"routine", text:"Ran routine", routine:"Month-end close"},
     {kind:"agent", from:"credit", text:"three customer balances are still open, €9,140 between them. all three paid their deposits on time, so it's slow paying rather than a problem."},
     {kind:"agent", from:"ops", text:"nothing on the supplier side is holding it up: every supplier invoice this month matches its booking in Vertical, line for line."},
     {kind:"agent", from:"briefing", text:"so the close is one decision, not three: whether to send the balance reminders."},
     {kind:"user", text:"send them, keep it friendly"},
     {kind:"agent", from:"credit", text:"drafted in that tone and parked. sending is a write tool, so they wait for your yes."},
     {kind:"agent", from:"briefing", text:"once they go, the month closes. i'll put the confirmation in tomorrow's brief."}
   ]},
  {id:"briefing", name:"Briefing", shape:"crown-pebble", tint:"#191c1f", state:"complete", role:"Reads both brands every morning and tells you the few things that matter",
   when:"08:02", preview:"three things moved overnight. two need you.",
   thread:[
     {kind:"stamp", text:"Today 08:00"},
     {kind:"routine", text:"Ran routine", routine:"Morning brief"},
     {kind:"agent", text:"morning brief:", lines:[
       {k:"Quotes", v:"Murphy holiday at 16.67% · waiting on your margin yes"},
       {k:"Departures", v:"14 packs this week · Gleeson pack held by Verity"},
       {k:"Solo Travel", v:"Sicily in May · 4 places left, 9 enquiries waiting"}]},
     {kind:"agent", text:"two things need you today: the Murphy margin, and a yes or no on holding 12 more Sicily places for May. Orla can take the Gleeson voucher."},
     {kind:"user", text:"put sicily on thursday"},
     {kind:"agent", text:"done. task created against the May departure, due Thursday, assigned to you. i'll remind you Wednesday afternoon."}
   ]},
  {id:"credit", name:"Ledger", shape:"executive-capsule", tint:"#2a2118", state:"waiting", role:"Deposits, balances and supplier deadlines, kept in step with Vertical",
   when:"Yesterday", preview:"three balances past due. reminders parked.",
   thread:[
     {kind:"stamp", text:"Yesterday 16:40"},
     {kind:"agent", text:"three customer balances are past their due date, €9,140 between them. i've drafted a reminder for each and parked them. sending is a write tool, so they wait for you."},
     {kind:"user", text:"which one is oldest"},
     {kind:"agent", text:"the Tierneys, €3,860 for Tenerife, 9 days past due. they paid the deposit on time and have travelled with us twice, so the draft is friendly rather than firm."}
   ]},
  {id:"visits", name:"Echo", shape:"low-dome", tint:"#2b1b1e", state:"working", role:"Follows up quotes left unanswered for 48 hours, travellers just home and their feedback",
   when:"Yesterday", preview:"five quotes past 48 hours. two worth a call.",
   thread:[
     {kind:"stamp", text:"Yesterday 08:30"},
     {kind:"agent", text:"five quotes have had no reply for 48 hours, €31,400 between them. two are worth a call rather than an email: the Hogan honeymoon and Margaret Hayes on the Sicily departure."},
     {kind:"user", text:"give the hogan one to aisling"},
     {kind:"agent", text:"done. it's on Aisling's list with the quote attached. the other nudges wait for your yes before they send."}
   ]},
  {id:"stock", name:"Atlas", shape:"control-cube", tint:"#16241f", state:"thinking", role:"Builds itineraries and puts supplier rates side by side",
   when:"Mon", preview:"hotel artemide: €690 to €895 for the same nights.",
   thread:[
     {kind:"stamp", text:"Monday 11:20"},
     {kind:"agent", text:"compared four suppliers for Hotel Artemide, Rome, 3 nights from 4 June: Hotelbeds €690, WebBeds €735, RateHawk €810, Expedia TAAP €895. a €205 spread on one hotel. Hotelbeds goes in the Murphy quote."},
     {kind:"agent", text:"the whole holiday costs €6,000: Rome, the train to Naples, the 5-night MSC cruise to Barcelona and 3 nights there. at €7,200 sell that's €1,200 gross profit and €300 under their budget."}
   ]},
  {id:"ops", name:"Verity", shape:"shield", tint:"#241b2e", state:"complete", role:"Checks every voucher, ticket and invoice against the booking before a travel pack goes out",
   when:"07:40", preview:"held the gleeson pack. wrong wyndham on the voucher.",
   thread:[
     {kind:"stamp", text:"Today 07:40"},
     {kind:"agent", text:"checked 14 travel packs leaving in the next 7 days. 13 match the booking line for line. the Gleeson pack for Washington DC is held: the Capital Transfers voucher says Wyndham Garden Washington North, but the hotel booked is Wyndham Garden Washington DC Area in Hyattsville, Maryland."},
     {kind:"user", text:"who has it"},
     {kind:"agent", text:"nobody yet. Orla is on documents today and is free this morning. they fly in 4 days, so there's time to get a corrected voucher and check it again."}
   ]},
  {id:"counter", name:"Compass", shape:"offset-pebble", tint:"#10282a", state:"working", role:"Remembers what each traveller liked and suggests where they go next",
   when:"Thu", preview:"sarah brennan: albanian riviera or puglia.",
   thread:[
     {kind:"stamp", text:"Thursday 15:10"},
     {kind:"agent", text:"Sarah Brennan has travelled with us every year since 2019, nearly always in September. she loved the small beachfront hotel in the Algarve in 2024, picks boutique over big resorts and usually spends €2,400 to €2,800."},
     {kind:"agent", text:"for this September i'd suggest Ksamil on the Albanian Riviera or a masseria in Puglia. both fit what she spends and neither is somewhere she's been. Aisling has the note."}
   ]}
];

const KPI_DEFS = {
  revenue:{label:"Bookings value", value:"€486,200", delta:"+7.4%", dir:"up", hint:"30 days", hero:true},
  cash:{label:"Customer payments", value:"€412,600", delta:"+3.8%", dir:"up", hint:"30 days"},
  overdue:{label:"Overdue balances", value:"€9,140", delta:"+€3,860", dir:"down", hint:"past due date"},
  margin:{label:"Gross margin", value:"16.9%", delta:"−0.4pt", dir:"down", hint:"target 18%"},
  jobs:{label:"Departures", value:"118", delta:"+9", dir:"up", hint:"30 days"},
  nps:{label:"Repeat customers", value:"61%", delta:"+3pt", dir:"up", hint:"booked with us before"},
  pipeline:{label:"Open quotes", value:"€318,400", delta:"+12%", dir:"up", hint:"quoted, not booked"},
  utilisation:{label:"Quote to booking", value:"38%", delta:"−2pt", dir:"down", hint:"conversion"}
};

/* One dashboard per area. The ids are the ones the Metrics area components switch on
   (sales, development, marketing, operations, finance, support); labels are travel. */
const ASPECT_DEFS = [
  {id:"sales", label:"Sales and enquiries", color:"var(--accent)", owner:"NIAMH KELLY", description:"Enquiries, quotes and bookings across Freedom Travel and Solo Travel.",
   kind:"columns", chartTitle:"Bookings value by month", chartUnit:"EUR",
   chart:[["Jan",742,"€742k"],["Feb",618,"€618k"],["Mar",566,"€566k"],["Apr",498,"€498k"],["May",472,"€472k"],["Jun",431,"€431k"],["Jul",446,"€446k"],["Aug",468,"€468k"],["Sep",512,"€512k"],["Oct",489,"€489k"],["Nov",455,"€455k"],["Dec",486,"€486k"]],
   splitTitle:"Where it came from",
   split:[["Bespoke and multi-centre","€204.2k","42%",1],["Cruise","€131.3k","27%",0],["Solo and escorted","€93.8k","19%",0],["Sun and city","€56.9k","12%",0]],
   tableCols:["Consultant","Bookings value","Change","Brand"],
   table:[["Niamh Kelly","€96,420","+11.8%","Freedom Travel"],["Conor Byrne","€88,150","+14.2%","Freedom Travel"],["Róisín Gallagher","€61,300","+6.4%","Solo Travel"],["Aisling Doyle","€54,880","−3.1%","Freedom Travel"]],
   metrics:[["Bookings value","€486,200","+7.4%","up","30 days",[.4,.55,.44,.62,.5,.7,.6,.78,1]],
     ["Bookings","164","+12","up","30 days",[.5,.6,.44,.7,.55,.75,.62,.8,.9]],
     ["Average booking","€2,965","+2.1%","up","vs last month",[.6,.58,.62,.6,.66,.64,.7,.68,.74]],
     ["Quote to booking","38%","−2pt","down","conversion",[.7,.66,.7,.6,.62,.55,.58,.5,.48]]]},
  {id:"development", label:"Suppliers", color:"#9fd6f0", owner:"DEIRDRE WALSH", description:"Supplier rates Atlas put side by side, and which supplier came in cheapest.",
   kind:"rows", rows:[["Hotelbeds","412 checks",412],["WebBeds","388 checks",388],["RateHawk","351 checks",351],["Expedia TAAP","296 checks",296],["MSC Cruises","84 checks",84]], chartTitle:"Rate checks by month", chartUnit:"CHECKS · 30 DAYS",
   chart:[["Jan",640,"640"],["Feb",702,"702"],["Mar",760,"760"],["Apr",812,"812"],["May",868,"868"],["Jun",934,"934"],["Jul",990,"990"],["Aug",1052,"1052"],["Sep",1138,"1138"],["Oct",1246,"1246"],["Nov",1384,"1384"],["Dec",1531,"1531"]],
   splitTitle:"Cheapest supplier",
   split:[["Hotelbeds","704","46%",1],["WebBeds","429","28%",0],["RateHawk","398","26%",0]],
   tableCols:["Connection","Since","Brings in","State"],
   table:[["Vertical","since 2016","bookings, travellers and accounts","always connected"],["Outlook and Teams","since 2021","mail, calls and meetings","connected"],["WhatsApp","since 2023","customer messages","connected"],["Bedbanks","proposed","Hotelbeds, WebBeds, RateHawk and Expedia TAAP side by side","available"]],
   metrics:[["Rate checks","1,531","+11%","up","30 days",[.2,.3,.4,.44,.5,.6,.66,.8,1]],
     ["Average spread","€148","+€12","up","per hotel stay",[.4,.44,.5,.5,.6,.6,.7,.8,.9]],
     ["Cost saved","€22,600","+9%","up","vs first rate found",[.5,.55,.6,.58,.66,.7,.72,.8,.86]],
     ["Searches saved","1,140","+8%","up","consultant searches",[.5,.56,.6,.66,.7,.76,.82,.88,.94]]]},
  {id:"marketing", label:"Marketing return", color:"#e6c78a", owner:"DARRAGH NOLAN", description:"Campaigns, enquiries and which channels turn into booked profit.",
   kind:"funnel", funnel:[["Enquiries","426","100%",426],["Quoted","268","63% of enquiries",268],["Booked","102","38% of quotes",102],["Repeat booking","31","30% of bookings",31]], chartTitle:"Enquiry to repeat booking", chartUnit:"CONVERSION",
   chart:[["Jan",512,"512"],["Feb",468,"468"],["Mar",402,"402"],["Apr",356,"356"],["May",338,"338"],["Jun",312,"312"],["Jul",298,"298"],["Aug",344,"344"],["Sep",372,"372"],["Oct",388,"388"],["Nov",401,"401"],["Dec",426,"426"]],
   splitTitle:"Where they came from",
   split:[["Repeat and referral","158","37%",1],["Instagram","112","26%",0],["Website and search","98","23%",0],["Walk-in and phone","58","14%",0]],
   tableCols:["Channel","Enquiries","Change","Cost each"],
   table:[["Repeat and referral","158","+9.1%","€0.00"],["Instagram","112","+41.8%","€14.20"],["Website and search","98","+6.4%","€22.80"],["Walk-in and phone","58","−4.2%","€0.00"]],
   metrics:[["Enquiries","426","+25","up","30 days",[.3,.4,.36,.5,.46,.6,.58,.7,.86]],
     ["New customers","58","+11","up","first booking",[.2,.3,.24,.4,.36,.5,.44,.6,.7]],
     ["Cost per enquiry","€9.80","−€1.40","up","blended",[.8,.76,.7,.66,.6,.56,.5,.46,.4]],
     ["Repeat rate","61%","+3pt","up","booked before",[.5,.54,.58,.56,.62,.64,.66,.7,.74]]]},
  {id:"operations", label:"Operations and departures", color:"#dcded6", owner:"DEIRDRE WALSH", description:"Departures, travel packs, tickets and who is checking what this week.",
   kind:"stacked", legend:["Italy and Albania","Spain and Portugal","North America"], stacked:[["Jan",[10,14,8]],["Feb",[12,16,7]],["Mar",[22,20,10]],["Apr",[30,26,12]],["May",[42,34,13]],["Jun",[50,42,15]],["Jul",[48,46,14]],["Aug",[46,48,13]],["Sep",[44,36,16]],["Oct",[32,28,15]],["Nov",[16,20,18]],["Dec",[18,26,30]]], chartTitle:"Departures by month", chartUnit:"DEPARTURES",
   chart:[["Jan",64,"64"],["Feb",72,"72"],["Mar",96,"96"],["Apr",128,"128"],["May",162,"162"],["Jun",194,"194"],["Jul",201,"201"],["Aug",196,"196"],["Sep",172,"172"],["Oct",141,"141"],["Nov",96,"96"],["Dec",118,"118"]],
   splitTitle:"By destination",
   split:[["North America","30","25%",1],["Spain and Portugal","26","22%",0],["Italy and Albania","18","15%",0],["Everywhere else","44","38%",0]],
   tableCols:["Coordinator","Packs checked","On time","Desk"],
   table:[["Orla Quinn","41","98%","Italy"],["Ciarán McCarthy","36","96%","Spain"],["Deirdre Walsh","22","100%","North"],["Unassigned","2","none","North"]],
   metrics:[["Departures","118","+9","up","30 days",[.5,.6,.5,.66,.6,.7,.66,.76,.84]],
     ["Documents to send","6","+2","down","due this week",[.3,.36,.3,.44,.4,.5,.56,.7,.85]],
     ["Tickets issued","212","+11%","up","30 days",[.4,.5,.6,.5,.66,.6,.72,.8,.9]],
     ["Packs on time","98%","+1pt","up","checked before departure",[.8,.82,.84,.83,.86,.88,.9,.92,.94]]]},
  {id:"finance", label:"Finance and margin", color:"#7fd8a4", owner:"MÉABH KAVANAGH", description:"Customer payments in, supplier payments out, balances due and margin by brand.",
   kind:"area", chartTitle:"Customer payments by month", chartUnit:"EUR",
   chart:[["Jan",588,"€588k"],["Feb",534,"€534k"],["Mar",512,"€512k"],["Apr",476,"€476k"],["May",498,"€498k"],["Jun",522,"€522k"],["Jul",456,"€456k"],["Aug",432,"€432k"],["Sep",448,"€448k"],["Oct",421,"€421k"],["Nov",398,"€398k"],["Dec",413,"€413k"]],
   splitTitle:"Balances by due date",
   split:[["Due later","€286.4k","88%",1],["Due this week","€29.6k","9%",0],["1 to 7 days late","€5.3k","2%",0],["8 days or more","€3.9k","1%",0]],
   tableCols:["Booking","Balance","Was due","Late"],
   table:[["Tierney, Tenerife","€3,860","8 Dec","9 days"],["Carroll, Lanzarote","€2,980","11 Dec","6 days"],["Daly, Barcelona","€2,300","14 Dec","3 days"]],
   metrics:[["Customer payments","€412,600","+3.8%","up","30 days",[.5,.56,.5,.62,.58,.68,.66,.74,.8]],
     ["Overdue balances","€9,140","+€3,860","down","past due date",[.3,.34,.4,.38,.46,.5,.6,.7,.84]],
     ["Gross margin","16.9%","−0.4pt","down","target 18%",[.7,.72,.7,.68,.68,.66,.64,.62,.6]],
     ["Supplier payments due","€318,200","+€12,400","up","next 14 days, on schedule",[.4,.44,.42,.5,.52,.6,.62,.7,.76]]]},
  {id:"support", label:"Customer care", color:"#e2705c", owner:"CLODAGH RYAN", description:"Traveller issues, call backs and what was sorted on the first contact.",
   kind:"dots", target:10, targetLabel:"Target: 10 complaints a month or fewer", chartTitle:"Complaints by month", chartUnit:"COUNT",
   chart:[["Jan",14,"14"],["Feb",12,"12"],["Mar",11,"11"],["Apr",13,"13"],["May",15,"15"],["Jun",17,"17"],["Jul",16,"16"],["Aug",14,"14"],["Sep",12,"12"],["Oct",9,"9"],["Nov",8,"8"],["Dec",6,"6"]],
   splitTitle:"By cause",
   split:[["Hotel not as expected","3","43%",1],["Flight or transfer change","2","29%",0],["Document query","2","28%",0]],
   tableCols:["Traveller","Cases","First-contact fix","Goodwill"],
   table:[["Kennedy, Rome","2","50%","€120"],["Hennessy, Palma","2","100%","€185"],["Brady, Albufeira","1","100%","€0"],["Reilly, Orlando","1","100%","€60"]],
   metrics:[["Open cases","7","−2","up","live",[.6,.58,.54,.5,.48,.44,.4,.38,.34]],
     ["First-contact fix","84%","+5pt","up","of cases",[.5,.54,.56,.6,.6,.66,.7,.74,.8]],
     ["Goodwill cost","€640","−€210","up","30 days",[.7,.66,.62,.6,.54,.5,.46,.44,.4]],
     ["Repeat issues","2","−1","up","same booking",[.5,.5,.46,.4,.4,.36,.3,.3,.26]]]}
];

/* Metrics: what each area's day-by-day activity grid counts, and about how many a
   day, keyed by ASPECT_DEFS id. A new area without an entry counts "records". */
const ASPECT_ACTIVITY = {
  sales:{grid:"Bookings made", unit:"bookings", week:"Bookings by weekday", rate:5.5},
  development:{grid:"Rate checks", unit:"checks", week:"Rate checks by weekday", rate:51},
  marketing:{grid:"Enquiries", unit:"enquiries", week:"Enquiries by weekday", rate:14},
  operations:{grid:"Travel packs checked", unit:"packs", week:"Packs by weekday", rate:3.3},
  finance:{grid:"Payments received", unit:"payments", week:"Payments by weekday", rate:12},
  support:{grid:"Cases handled", unit:"cases", week:"Cases by weekday", rate:0.9}
};

/* Add dashboard: one-tap ideas, named the way the owner talks. Each becomes a live dashboard
   built by synthesizeCustomArea. Re-skin per client. */
const DASHBOARD_IDEAS = ["Solo Travel departures", "Cruise bookings", "Albania demand", "Honeymoons", "Profit by brand"];

const FILTER_GROUPS = [
  {title:"AREA", items:["Sales and enquiries","Suppliers","Marketing","Operations and departures","Finance and margin","Customer care"]},
  {title:"SPINE", items:["Destination","Team","Traveller","Supplier","Brand"]},
  {title:"TIME", items:["This week","This month","This quarter","Year to date"]}
];

const OPS_DEFS = [
  {id:"o1", name:"Weekly sales and margin report", kind:"report", owner:"Helios", ownerKind:"agent", initials:"HE",
   trigger:"Mon, 08:00", triggerKind:"schedule", next:"4 days", last:"Sent to 3 people", status:"healthy", rate:98, on:true,
   what:"Pulls last week's enquiries, bookings and margin for both brands, writes the commentary and sends one page before Monday's meeting.",
   why:"Monday's meeting used to start with twenty minutes of people reading numbers off Vertical.",
   saved:"6 hours a month",
   steps:[["Trigger","Every Monday at 08:00"],["Find","Last week's numbers across all six areas"],["Check","Flag anything moving more than 10%"],["Draft","Write the one-page commentary"],["Send","Email Ciara, Deirdre and Méabh"],["Update","File the report against the week"]],
   runs:[["Mon 08:00","1m 08s","ok","3 recipients","€0.04"],["Mon 7 Dec 08:00","1m 02s","ok","3 recipients","€0.04"],["Mon 30 Nov 08:00","57s","ok","3 recipients","€0.03"]]},
  {id:"o2", name:"Balance reminders", kind:"automation", owner:"Ledger", ownerKind:"agent", initials:"LE",
   trigger:"Daily, 09:00", triggerKind:"schedule", next:"Tomorrow", last:"3 drafts waiting", status:"approval", rate:97, on:true,
   what:"Finds balances past their due date, leaves out anyone already talking to their consultant, drafts a friendly reminder and parks it for a yes.",
   why:"Balances were chased in bursts, so the ones closest to the supplier deadline got the least attention.",
   saved:"10 hours a month",
   steps:[["Trigger","Every day at 09:00"],["Find","Balances past their due date in Vertical"],["Check","Leave out anyone already in touch"],["Draft","Write a reminder with a card payment link"],["Approval","Ciara or Méabh reviews","gate"],["Send","Email the traveller"],["Update","Record the reminder in Pulse"]],
   runs:[["Today 09:00","38s","ok","3 drafted","€0.02"],["Yesterday 09:00","41s","ok","2 sent","€0.02"],["Tue 09:00","36s","ok","1 sent","€0.01"]]},
  {id:"o3", name:"Quote follow-up after 48 hours", kind:"automation", owner:"Echo", ownerKind:"agent", initials:"EC",
   trigger:"Quote unanswered for 48 hours", triggerKind:"event", next:"Event-based", last:"5 followed up today", status:"healthy", rate:99, on:true,
   what:"Spots a quote with no reply after 48 hours, drafts a short nudge in the consultant's voice and says when a call would land better.",
   why:"Quotes were going quiet because nobody had time to chase them.",
   saved:"14 hours a month",
   steps:[["Trigger","A quote has had no reply for 48 hours"],["Find","The consultant and the last message"],["Draft","Write a short nudge"],["Approval","Consultant reads it first","gate"],["Send","Email or WhatsApp the traveller"],["Update","Log the follow-up on the quote"]],
   runs:[["Today 10:20","6s","ok","1 quote","€0.01"],["Today 09:02","7s","ok","2 quotes","€0.01"],["Today 08:00","8s","ok","2 quotes","€0.01"]]},
  {id:"o4", name:"Final documents reminder", kind:"routine", owner:"Operations", ownerKind:"person", initials:"DW",
   trigger:"14 days before departure", triggerKind:"event", next:"14:20", last:"4 notified", status:"healthy", rate:100, on:true,
   what:"Two weeks before each departure it checks passports, ESTA or visa needs and emergency contacts, and tells the traveller what is still missing.",
   why:"Missing details were turning up the day before a flight.",
   saved:"5 hours a month",
   steps:[["Trigger","14 days before a departure"],["Find","The traveller and the booking"],["Check","Passport, ESTA or visa, emergency contact"],["Send","Tell the traveller and Operations"],["Update","Create a task for anything missing"]],
   runs:[["Today 14:20","4s","ok","4 notified","€0.01"],["Yesterday 14:20","3s","ok","2 notified","€0.01"],["Tue 14:20","4s","ok","3 notified","€0.01"]]},
  {id:"o5", name:"Morning brief", kind:"routine", owner:"Briefing", ownerKind:"agent", initials:"BR",
   trigger:"Weekdays, 07:00", triggerKind:"schedule", next:"Tomorrow", last:"Delivered 07:02", status:"healthy", rate:100, on:true,
   what:"Reads both brands overnight and tells you the few things that actually need you.",
   why:"You were opening Vertical, Outlook and three supplier portals before your first coffee.",
   saved:"9 hours a month",
   steps:[["Trigger","Every weekday at 07:00"],["Find","Overnight changes across quotes, departures and payments"],["Check","Drop anything already handled"],["Draft","Write the brief"],["Send","Post to Home and Teams"]],
   runs:[["Today 07:00","21s","ok","1 brief","€0.02"],["Yesterday 07:00","19s","ok","1 brief","€0.02"],["Tue 07:00","23s","ok","1 brief","€0.02"]]},
  {id:"o6", name:"Supplier rate check", kind:"task", owner:"Atlas", ownerKind:"agent", initials:"AT",
   trigger:"A quote is started", triggerKind:"event", next:"Event-based", last:"4 hotels compared", status:"healthy", rate:96, on:true,
   what:"Puts the same hotel side by side across suppliers before a quote goes out, so the consultant picks with the spread in front of them.",
   why:"One hotel could take six or seven separate searches, and the price gap was easy to miss.",
   saved:"22 hours a month",
   steps:[["Trigger","A consultant starts a quote"],["Find","The same hotel and dates at each supplier"],["Check","Room type and board basis match"],["Approval","Consultant picks the supplier","gate"],["Update","Add the rate to the itinerary"]],
   runs:[["Today 09:10","31s","ok","4 suppliers","€0.02"],["Mon 11:20","28s","ok","4 suppliers","€0.02"]]},
  {id:"o7", name:"Vertical reconciliation", kind:"automation", owner:"Ledger", ownerKind:"agent", initials:"LE",
   trigger:"Hourly", triggerKind:"schedule", next:"On the hour", last:"38 matched", status:"healthy", rate:100, on:true,
   what:"Matches every customer payment and supplier invoice against its booking in Vertical, and lists anything that does not line up.",
   why:"Re-keying between systems was the biggest source of mismatched bookings.",
   saved:"18 hours a month",
   steps:[["Trigger","Every hour"],["Find","Payments and invoices since the last run"],["Check","Read the booking from Vertical","external"],["Check","Match amounts and dates"],["Update","Mark them reconciled"]],
   runs:[["Today 09:00","6s","ok","38 matched","€0.03"],["Today 08:00","3s","ok","4 matched","€0.00"],["Yesterday 17:00","4s","ok","12 matched","€0.01"]]},
  {id:"o8", name:"Weekend duty handover", kind:"routine", owner:"Helios", ownerKind:"agent", initials:"HE",
   trigger:"Fri, 16:30", triggerKind:"schedule", next:"Fri 16:30", last:"Sent to 3 people", status:"healthy", rate:97, on:true,
   what:"Writes the weekend handover: who is travelling, who has the duty phone, and any traveller waiting on an answer.",
   why:"Weekend calls from travellers abroad were answered with no context.",
   saved:"4 hours a month",
   steps:[["Trigger","Every Friday at 16:30"],["Find","Who is away and anyone waiting on an answer"],["Draft","Write the handover note"],["Send","WhatsApp the duty rota"]],
   runs:[["Fri 16:30","17s","ok","3 recipients","€0.02"],["Fri 4 Dec 16:30","20s","ok","3 recipients","€0.02"]]},
  {id:"o9", name:"Supplier invoice check", kind:"task", owner:"Accounts", ownerKind:"person", initials:"MK",
   trigger:"A supplier invoice arrives", triggerKind:"event", next:"Event-based", last:"11 of 11 matched", status:"approval", rate:94, on:true,
   what:"Reads each supplier invoice, matches every line to the booking and holds any query until Méabh has read it.",
   why:"Invoice checking was manual and could take a morning a week.",
   saved:"8 hours a month",
   steps:[["Trigger","A supplier invoice arrives in Outlook"],["Find","The booking it belongs to"],["Check","Every line against the booking"],["Approval","Méabh signs off the payment run","gate"]],
   runs:[["Today 11:05","12s","ok","11 of 11","€0.01"],["Yesterday 15:40","11s","ok","7 of 7","€0.01"]]},
  {id:"o10", name:"Overnight backup check", kind:"automation", owner:"Helios", ownerKind:"agent", initials:"HE",
   trigger:"Daily, 03:00", triggerKind:"schedule", next:"Tonight", last:"All systems clean", status:"healthy", rate:100, on:true,
   what:"Confirms every nightly backup completed and the restore test passed, and raises an alert if not.",
   why:"A backup only counts if someone checks it every day.",
   saved:"2 hours a month",
   steps:[["Trigger","Every day at 03:00"],["Check","Every backup job completed"],["Check","Last restore test passed"],["Send","Alert only if a job needs a look"]],
   runs:[["Today 03:00","8s","ok","6 jobs","€0.00"],["Yesterday 03:00","9s","ok","6 jobs","€0.00"]]},
  {id:"o11", name:"Month-end close pack", kind:"report", owner:"Ledger", ownerKind:"agent", initials:"LE",
   trigger:"1st, 07:00", triggerKind:"schedule", next:"1 Jan 07:00", last:"Delivered 1 Dec", status:"healthy", rate:95, on:true,
   what:"Assembles the close pack: margin by brand, balances due, supplier payments and the variance commentary.",
   why:"Close took three days of copying between Vertical and spreadsheets.",
   saved:"16 hours a month",
   steps:[["Trigger","First of the month at 07:00"],["Find","Last month's bookings, payments and margin"],["Check","Reconcile against the bank"],["Draft","Write the variance commentary"],["Send","Email the pack to Ciara and Méabh"]],
   runs:[["1 Dec 07:00","3m 38s","ok","1 pack","€0.09"],["1 Nov 07:00","3m 46s","ok","1 pack","€0.09"]]}
];

const OPS_FILTERS = [
  ["all","All"], ["routine","Agent routines"], ["automation","Automations"],
  ["report","Scheduled reports"], ["task","Recurring tasks"], ["approval","Needs approval"]
];

const WORK_SECTIONS = [
  {id:"tasks", label:"Tasks", blurb:"Everything assigned to you or your team, in one permission-filtered list.",
   views:["All tasks","Due tasks","Review","Done"], filters:["Due date","Any status","Anyone","Any due date"]},
  {id:"canvas", label:"Canvas", blurb:"Pages, sheets, trackers and files in one place, filed by client and team.",
   views:[], filters:[]},
  {id:"signatures", label:"Signatures", blurb:"Send a PDF, place the fields, and watch it come back signed.",
   views:[], filters:[]},
  {id:"schedules", label:"Calendar", blurb:"Meetings, agent routines and time blocked for tasks, beside the list of what is next.",
   views:[], filters:[]}
];

const WORK_TASKS = [
  {id:"w1", title:"Chase the Tierney balance, €3,860", status:"In progress", priority:"High", who:"MK",
   due:"2d overdue", late:true, client:"Tierney household", day:"Today", mins:"25 mins", view:"Due tasks"},
  {id:"w2", title:"Correct the Gleeson transfer voucher", status:"In progress", priority:"High", who:"OQ",
   due:"Due today", late:false, client:"Gleeson household", day:"Today", mins:"40 mins", view:"Due tasks"},
  {id:"w3", title:"Approve the Murphy quote margin", status:"Review", priority:"Medium", who:"CM",
   due:"Due 12:00", late:false, client:"Murphy household", day:"Today", mins:"15 mins", view:"Review"},
  {id:"w4", title:"Call Sarah Brennan about September", status:"Not started", priority:"Medium", who:"AD",
   due:"No due date", late:false, client:"Brennan household", day:"Any day", mins:"30 mins", view:"All tasks"},
  {id:"w5", title:"Decide on 12 more Sicily places for May", status:"Not started", priority:"High", who:"CM",
   due:"Thursday", late:false, client:"Solo Travel", day:"Thu", mins:"30 mins", view:"All tasks"},
  {id:"w6", title:"Supplier payment run, December", status:"Done", priority:"Medium", who:"MK",
   due:"Filed Friday", late:false, client:"Freedom Travel", day:"Fri", mins:"2 hours", view:"Done", done:true}
];

const WORKFLOWS = [
  {name:"Balance reminders", state:"live", trigger:"schedule · daily 09:00",
   actions:[["notify.email","write"],["tasks.create","write"]], lastRun:"Today 09:00",
   result:"3 drafted · waiting on a yes", resultKind:"ok", runSummary:"14 ok",
   runs:["ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok"]},
  {name:"Margin approval under 18%", state:"live", trigger:"event · core.approval.created",
   actions:[["approvals.route","read"],["notify.inbox","write"]], lastRun:"Today 08:54",
   result:"ok", resultKind:"ok", runSummary:"14 ok",
   runs:["ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok"]},
  {name:"Travel pack check", state:"live", trigger:"event · booking.departure_due",
   actions:[["documents.check","read"],["notify.inbox","write"]], lastRun:"Today 07:40",
   result:"ok", resultKind:"ok", runSummary:"12 ok",
   runs:["idle","idle","ok","ok","ok","ok","ok","ok","idle","ok","ok","ok","ok","ok"]},
  {name:"Vertical reconciliation", state:"live", trigger:"schedule · hourly",
   actions:[["vertical.read","external"]], lastRun:"Today 09:00",
   result:"ok", resultKind:"ok", runSummary:"14 ok",
   runs:["ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok"]}
];

const SCHEDULES = [
  {id:"s1", name:"Morning brief", cadence:"Every weekday · 07:00", next:"Tomorrow 07:00", owner:"Briefing", on:true, day:1},
  {id:"s2", name:"Balance reminders", cadence:"Daily · 09:00", next:"Tomorrow 09:00", owner:"Ledger", on:true, day:1},
  {id:"s3", name:"Vertical reconciliation", cadence:"Hourly", next:"On the hour", owner:"Ledger", on:true, day:0},
  {id:"s4", name:"Travel pack check", cadence:"Daily · 07:30", next:"Tomorrow 07:30", owner:"Verity", on:true, day:3},
  {id:"s5", name:"Month-end close", cadence:"Last working day · 17:00", next:"Thu 31 Dec 17:00", owner:"Month-end close", on:true, day:4}
];

const WIDGET_DEFS = [["brief","Morning brief"],["inbox","Agents"],["work","My work"],["activity","Activity"],["kpi","Today's numbers"],["visits","Travel desk"]];
const WORK_WIDGETS = [
  {id:"queue", label:"My queue", value:"6", hint:"assigned to you", icon:"work", queue:"mine"},
  {id:"late", label:"Running late", value:"3", hint:"past their due date", icon:"health", queue:"overdue"},
  {id:"unassigned", label:"Unassigned", value:"1", hint:"nobody owns it yet", icon:"teams", queue:"unassigned"},
  {id:"week", label:"Next 7 days", value:"14", hint:"departures this week", icon:"visits", queue:"upcoming"}
];
const PERSONALITIES = ["Straight-talking","Warm","Formal","Dry"];
const ANSWER_STYLES = ["Short answers","Show the working","Ask before acting"];
/* Every context source and every registered tool the agent could be granted:
   the builder shows the whole catalogue, grouped, rather than a sample.
   "Organisations", "Tasks" and "Invoices" keep their names: PulseLogic seeds new agents with them. */
const CONTEXT_DEFS = [
  ["Organisations","records","Suppliers and partners: bedbanks, airlines, cruise lines"],
  ["People","records","Travellers, consultants and supplier contacts"],
  ["Files","records","Proposals, vouchers, invoices and brochures"],
  ["Tasks","work","Queues, owners, due dates"],
  ["Departures","work","Travel packs, tickets and transfers"],
  ["Approvals","work","What is waiting on a decision"],
  ["Invoices","money","Supplier invoices, matched to bookings"],
  ["Quotes","money","Sell, cost and margin"],
  ["Payments","money","Deposits and balances"],
  ["Activity log","system","Every event, agent and human"],
  ["Modules","system","What this client has installed"],
  ["Insights","system","Saved metrics and trends"]
];
const CONTEXT_SOURCES = CONTEXT_DEFS.map(c => c[0]);
const SKILL_DEFS = [
  ["Search records","read"],["Summarise activity","read"],["Read invoices","read"],
  ["Read departures","read"],["Check permissions","read"],
  ["Draft email","write"],["Create task","write"],["Update record","write"],
  ["Build itinerary","write"],["Raise approval","write"],
  ["Send email","external"],["Send WhatsApp","external"],["Read from Vertical","external"],["Post to Teams","external"]
];
/* The two questions the agent asks back once it knows the job. */
const TRAIN_PHASES = [
  ["Reading the whole ontology", "3,960 records"],
  ["Learning how this business words things", "person → traveller"],
  ["Researching the travel trade", "12 sources"],
  ["Writing its own system prompt", "1,240 tokens"]
];
const BRIEF_QUESTIONS = [
  {title:"What should it cover?", sub:"Pick as many as you like. We can refine it later.",
   options:[["Calendar","Meetings and what is coming up"],["Email","Unread and actionable inbox items"],
            ["Records","Travellers and bookings that moved since yesterday"],["Money","Payments, balances due and margin"],
            ["Something else","Tell me in the next message"]]},
  {title:"When should it land?", sub:"One is enough to start.",
   options:[["Every morning 07:30","Before the office opens"],["Weekdays 08:00","Monday to Friday only"],
            ["Only when something changes","Event-driven, no noise"],["On demand","When you ask for it"]]}
];
/* The words under a name, keyed to the same state the face lights with. */
const STATE_LABELS = {working:"working", thinking:"thinking", waiting:"waiting on you",
  complete:"up to date", attention:"needs you", idle:"idle"};

/* Every agent is a ball with two eyes (components/AgentFace.tsx); this picks its eyes.
   The ids are the ones agents already store, from when they named an outline. */
const FACE_SHAPES = [
  ["crown-pebble","Steady eyes"],["executive-capsule","Round eyes"],["shield","Keen eyes"],
  ["glass-visor","Visor"],["control-cube","Square eyes"],["low-dome","Smiling eyes"],
  ["offset-pebble","Soft eyes"],["rim-capsule","Narrow eyes"],["wide-eyed","Wide eyes"],
  ["precision-brow","Lidded eyes"],["tall-unit","Small eyes"],["soft-asymmetric","One eye"]
];
/* Agent colours. Each pair is [deep, name, shell]: the shell is the bright body
   every theme shows, the deep tone draws the eyes. The first value is the id an
   agent stores. The badge on the shoulder keeps the state, cut out from the body. */
const FACE_TINTS = [
  ["#191c1f","Lemon","#ffd35c"],["#1b2430","Sky","#5eaefc"],["#241b2e","Violet","#a98bff"],
  ["#2a2118","Tangerine","#ff9f5a"],["#16241f","Mint","#4fdaa0"],["#2b1b1e","Coral","#ff7b8f"],
  ["#10282a","Teal","#38cfd0"],["#1f2a10","Lime","#b5e655"]
];

/* ---- ontology graph: generation, Dijkstra traversal, canvas render ---- */
const CLUSTERS = [
  ["Travellers",    "#c8f04b", 0.00, 0.62, 46],
  ["Consultants",   "#6ad0f0", 0.90, 0.70, 52],
  ["Documents",     "#b06cf0", 1.75, 0.66, 58],
  ["Enquiries",     "#f0c04b", 2.55, 0.72, 44],
  ["Payments",      "#f0567f", 3.35, 0.60, 38],
  ["Bookings",      "#5fe0a8", 4.15, 0.70, 40],
  ["Destinations",  "#f0803a", 4.95, 0.64, 30],
  ["Suppliers",     "#5f7cf0", 5.65, 0.72, 34]
];

function mulberry(seed){
  return function(){
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

/* Hub-and-spoke clusters around a dense phyllotaxis core, in unit space
   (-1..1 on both axes) so the layout is resolution independent. */
const _hexCache = {};
function hexRGB(hex){
  if (_hexCache[hex]) return _hexCache[hex];
  const h = hex.replace("#", "");
  const v = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  _hexCache[hex] = v;
  return v;
}


function buildGraph(){
  const rnd = mulberry(20260902);
  const nodes = [], edges = [], adj = [];
  const add = (x, y, z, r, cluster, kind) => {
    nodes.push({x, y, z, r, cluster, kind}); adj.push([]); return nodes.length - 1;
  };
  const link = (a, b) => {
    const dx = nodes[a].x - nodes[b].x, dy = nodes[a].y - nodes[b].y, dz = nodes[a].z - nodes[b].z;
    const w = Math.sqrt(dx * dx + dy * dy + dz * dz) + 0.004;
    const id = edges.length;
    edges.push({a, b, w});
    adj[a].push([b, w, id]); adj[b].push([a, w, id]);
  };

  // the core is a filled sphere on a Fibonacci lattice, not a disc
  const CORE = 880, coreIds = [];
  for (let i = 0; i < CORE; i++){
    const t = (i + 0.5) / CORE;
    const phi = Math.acos(1 - 2 * t);
    const theta = i * 2.39996;
    const shell = 0.16 + 0.28 * Math.pow(rnd(), 0.5);
    const grade = rnd();
    coreIds.push(add(
      Math.sin(phi) * Math.cos(theta) * shell * 1.04,
      Math.cos(phi) * shell * 0.96,
      Math.sin(phi) * Math.sin(theta) * shell,
      grade < 0.06 ? 3.4 + rnd() * 1.4 : grade < 0.3 ? 2.1 + rnd() * 0.7 : 1.0 + rnd() * 0.8, 0, "core"));
  }
  // lattice neighbours plus a mesh of chords, so the sphere reads as a volume
  for (let i = 1; i < coreIds.length; i++){
    link(coreIds[i], coreIds[i - 1]);
    if (i >= 13) link(coreIds[i], coreIds[i - 13]);
    if (i >= 21 && i % 2 === 0) link(coreIds[i], coreIds[i - 21]);
    if (i >= 34 && i % 3 === 0) link(coreIds[i], coreIds[i - 34]);
    if (i >= 55 && i % 4 === 0) link(coreIds[i], coreIds[i - 55]);
    if (i >= 89 && i % 5 === 0) link(coreIds[i], coreIds[i - 89]);
    if (i % 6 === 0) link(coreIds[i], coreIds[Math.floor(rnd() * coreIds.length)]);
  }

  // a mid shell between the nucleus and the lobes: the layer that makes it
  // read as a network rather than a ball with satellites
  const MID = 560, midIds = [];
  for (let i = 0; i < MID; i++){
    const t = (i + 0.5) / MID;
    const phi = Math.acos(1 - 2 * t), theta = i * 2.39996 + 0.7;
    const d = 0.52 + 0.16 * Math.pow(rnd(), 0.6);
    const g2 = rnd();
    midIds.push(add(
      Math.sin(phi) * Math.cos(theta) * d * 1.02,
      Math.cos(phi) * d * 0.96,
      Math.sin(phi) * Math.sin(theta) * d,
      g2 < 0.05 ? 2.6 + rnd() * 1.0 : g2 < 0.3 ? 1.6 + rnd() * 0.6 : 0.8 + rnd() * 0.7, 0, "core"));
  }
  for (let i = 0; i < midIds.length; i++){
    if (i >= 1) link(midIds[i], midIds[i - 1]);
    if (i >= 17) link(midIds[i], midIds[i - 17]);
    if (i >= 29 && i % 2 === 0) link(midIds[i], midIds[i - 29]);
    // radial spokes tying the shell to the nucleus
    if (i % 2 === 0) link(midIds[i], coreIds[Math.floor(rnd() * coreIds.length)]);
    if (i % 9 === 0) link(midIds[i], coreIds[Math.floor(rnd() * coreIds.length)]);
  }

  // clusters ride a sphere: each hub gets its own latitude as well as longitude
  const hubs = [], clusterLeaves = [];
  const onSphere = (lon, lat, d0) => { const d = d0 * 1.22;
    return [Math.cos(lat) * Math.cos(lon) * d * 1.02, Math.sin(lat) * d * 0.96, Math.cos(lat) * Math.sin(lon) * d]; };
  CLUSTERS.forEach((c, ci) => {
    const [, , ang, dist, leaves] = c;
    const lat = (ci % 2 ? 1 : -1) * (0.26 + rnd() * 0.5);
    const wob = 1.06 + rnd() * 0.16;
    const hp = onSphere(ang, lat, dist * wob);
    const hub = add(hp[0], hp[1], hp[2], 5.4, ci, "hub");
    hubs.push(hub);
    const mine = [];
    clusterLeaves.push(mine);
    for (let k = 0; k < 3; k++) link(hub, coreIds[Math.floor(rnd() * coreIds.length)]);
    for (let k = 0; k < 5; k++) link(hub, midIds[Math.floor(rnd() * midIds.length)]);

    const subs = 5 + Math.floor(rnd() * 4);
    const subIds = [];
    for (let s = 0; s < subs; s++){
      const sa = ang + (rnd() - 0.5) * 0.52, sl = lat + (rnd() - 0.5) * 0.3;
      const sd = dist + 0.08 + rnd() * 0.18;
      const sp = onSphere(sa, sl, sd);
      const sub = add(sp[0], sp[1], sp[2], 3.2, ci, "sub");
      subIds.push(sub);
      link(sub, hub);
      if (s > 0 && rnd() < 0.7) link(sub, subIds[s - 1]);
      const fan = Math.floor((leaves * 7.4) / subs);
      const spread = 0.17 + rnd() * 0.2;
      let prev = -1;
      for (let l = 0; l < fan; l++){
        const la = sa + (rnd() - 0.5) * spread * 2 + (rnd() - 0.5) * 0.06;
        const ll = sl + (rnd() - 0.5) * spread * 1.1;
        const ld = sd + 0.03 + Math.pow(rnd(), 0.8) * 0.17;
        const lp = onSphere(la, ll, ld);
        const lg = rnd();
        const leaf = add(lp[0], lp[1], lp[2],
          lg < 0.08 ? 2.8 + rnd() * 1.2 : lg < 0.34 ? 1.8 + rnd() * 0.6 : 1.0 + rnd() * 0.7, ci, "leaf");
        link(leaf, sub);
        mine.push(leaf);
        if (rnd() < 0.14) link(leaf, hub);
        if (prev >= 0 && rnd() < 0.34) link(leaf, prev);
        if (rnd() < 0.16) link(leaf, midIds[Math.floor(rnd() * midIds.length)]);
        prev = leaf;
      }
    }
  });
  // far satellites hanging off the outer leaves
  CLUSTERS.forEach((c, ci) => {
    const [, , ang, dist] = c;
    for (let s = 0; s < 7; s++){
      const sa = ang + (rnd() - 0.5) * 1.5, sl = (rnd() - 0.5) * 1.3;
      const sd = dist + 0.42 + rnd() * 0.22;
      const ap = onSphere(sa, sl, sd);
      const anchor = add(ap[0], ap[1], ap[2], 2.4, ci, "sub");
      link(anchor, hubs[ci]);
      const n = 14 + Math.floor(rnd() * 18);
      for (let l = 0; l < n; l++){
        const la = sa + (rnd() - 0.5) * 0.9, ll = sl + (rnd() - 0.5) * 0.7;
        const ld = sd + 0.02 + Math.pow(rnd(), 0.8) * 0.18;
        const p = onSphere(la, ll, ld);
        const leaf = add(p[0], p[1], p[2], 0.8 + rnd() * 0.9, ci, "leaf");
        link(leaf, anchor);
        clusterLeaves[ci].push(leaf);
      }
    }
  });

  // two hub rings and long chords across the sphere
  hubs.forEach((h, i) => {
    link(h, hubs[(i + 1) % hubs.length]);
    link(h, hubs[(i + 2) % hubs.length]);
    if (i % 3 === 0) link(h, hubs[(i + 4) % hubs.length]);
  });
  // neighbouring clusters share records, so their leaves cross-link
  for (let ci = 0; ci < clusterLeaves.length; ci++){
    const a = clusterLeaves[ci], b = clusterLeaves[(ci + 1) % clusterLeaves.length];
    const n = 26 + Math.floor(rnd() * 16);
    for (let k = 0; k < n; k++){
      link(a[Math.floor(rnd() * a.length)], b[Math.floor(rnd() * b.length)]);
    }
    // and a good number reach right across to the far side
    for (let k = 0; k < 12; k++){
      const far = clusterLeaves[(ci + 3) % clusterLeaves.length];
      link(a[Math.floor(rnd() * a.length)], far[Math.floor(rnd() * far.length)]);
    }
    for (let k = 0; k < 8; k++){
      const far = clusterLeaves[(ci + 4) % clusterLeaves.length];
      link(a[Math.floor(rnd() * a.length)], far[Math.floor(rnd() * far.length)]);
    }
  }

  let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9, minZ = 1e9, maxZ = -1e9;
  for (const n of nodes){
    if (n.x < minX) minX = n.x; if (n.x > maxX) maxX = n.x;
    if (n.y < minY) minY = n.y; if (n.y > maxY) maxY = n.y;
    if (n.z < minZ) minZ = n.z; if (n.z > maxZ) maxZ = n.z;
  }
  const bounds = {minX, maxX, minY, maxY, cx:(minX + maxX) / 2, cy:(minY + maxY) / 2,
    cz:(minZ + maxZ) / 2, w:maxX - minX, h:maxY - minY, d:maxZ - minZ,
    radius: Math.max(maxX - minX, maxY - minY, maxZ - minZ) / 2,
    reach: nodes.reduce((m, n) => Math.max(m, Math.sqrt(n.x * n.x + n.y * n.y + n.z * n.z)), 0)};
  return {nodes, edges, adj, hubs, coreIds, bounds};
}

export {
  INK,
  BODY,
  DIM,
  FAINT,
  LIME,
  GREEN,
  AMBER,
  RED,
  NEUTRAL,
  MONO,
  ICONS,
  REC_SECTIONS,
  CONTACTS,
  FILE_TREE,
  ONTO_NODES,
  ONTO_EDGES,
  REC_TEMPLATES,
  REC_TEMPLATE_CATS,
  PEOPLE,
  ROLE_LEVELS,
  PERM_KEYS,
  GRANT_DEFS,
  ROLE_SCOPES,
  DEFAULT_PERMS,
  INTEGRATIONS,
  BG_DEFS,
  THEMES,
  ADMIN_ICONS,
  ADMIN_CARDS,
  ADMIN_GROUPS,
  ADMIN_CHOICES,
  SRC_TINT,
  SRC_ABBR,
  DATA_EVENTS,
  PEOPLE_EVENTS,
  AI_EVENTS,
  STREAM_DEFS,
  NAV,
  OWNER,
  NOTIFY,
  TEAM_TODAY,
  GEO,
  ITEMS,
  ORDER,
  ANSWERS,
  synthesizeCustomArea,
  pickAnswer,
  ORGS,
  TEAMS,
  LOCATIONS,
  AGENT_DEFS,
  KPI_DEFS,
  ASPECT_DEFS,
  ASPECT_ACTIVITY,
  FILTER_GROUPS,
  DASHBOARD_IDEAS,
  OPS_DEFS,
  OPS_FILTERS,
  WORK_SECTIONS,
  WORK_TASKS,
  WORKFLOWS,
  SCHEDULES,
  WIDGET_DEFS,
  WORK_WIDGETS,
  PERSONALITIES,
  ANSWER_STYLES,
  CONTEXT_DEFS,
  CONTEXT_SOURCES,
  SKILL_DEFS,
  TRAIN_PHASES,
  BRIEF_QUESTIONS,
  STATE_LABELS,
  FACE_SHAPES,
  FACE_TINTS,
  CLUSTERS,
  mulberry,
  _hexCache,
  hexRGB,
  buildGraph
};
