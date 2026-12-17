/* Seed data for Work › Canvas (pages, sheets, trackers, pipelines and files).
   Re-skin per client like data.js: names, folders, people and contents. */

/* People who own or edit things. "me" is whoever is signed in. */
export const CANVAS_PEOPLE = {
  me:       {name:"Ciara Mooney", short:"Me", initials:"CM", tint:"var(--accent)"},
  deirdre:  {name:"Deirdre Walsh", short:"Deirdre Walsh", initials:"DW", tint:"#9fd6f0"},
  niamh:    {name:"Niamh Kelly", short:"Niamh Kelly", initials:"NK", tint:"#c8b4f0"},
  roisin:   {name:"Róisín Gallagher", short:"Róisín Gallagher", initials:"RG", tint:"#e2a08c"},
  darragh:  {name:"Darragh Nolan", short:"Darragh Nolan", initials:"DN", tint:"#f07a9d"},
  meabh:    {name:"Méabh Kavanagh", short:"Méabh Kavanagh", initials:"MK", tint:"#8fa6ff"},
  orla:     {name:"Orla Quinn", short:"Orla Quinn", initials:"OQ", tint:"#e6c78a"},
  uploaded: {name:"Uploaded", short:"Uploaded", initials:"", tint:""},
  signed:   {name:"Signatures", short:"Signatures", initials:"", tint:""}
};

export const CANVAS_FOLDERS = [
  {id:"clients", name:"Customers", parent:null},
  {id:"murphy", name:"Murphy, Italy and cruise", parent:"clients"},
  {id:"gleeson", name:"Gleeson, Washington", parent:"clients"},
  {id:"brennan", name:"Sarah Brennan", parent:"clients"},
  {id:"os", name:"Company OS", parent:null},
  {id:"sales", name:"Sales", parent:"os"},
  {id:"accounts", name:"Accounts and finance", parent:"os"},
  {id:"hr", name:"People and HR", parent:"os"},
  {id:"brands", name:"Brands", parent:null},
  {id:"solo", name:"Solo Travel", parent:"brands"},
  {id:"marketing", name:"Marketing", parent:"brands"},
  {id:"suppliers", name:"Suppliers", parent:null},
  {id:"proposals", name:"Proposals", parent:null},
  {id:"signed", name:"Signed documents", parent:null},
  {id:"templates", name:"Templates", parent:null}
];

/* kind: page | sheet | tracker | pipeline | pdf | image | file
   access: me (only me) | people (n people) | company | public (link) | records
   ago: minutes since the last activity. live: who has it open right now. */
export const CANVAS_DOCS = [
  {id:"d-murphy-notes", title:"Murphy itinerary notes", kind:"page", folder:"murphy", owner:"niamh", access:"people", people:3, ago:52, shared:true, live:["niamh"]},
  {id:"d-solo-2027", title:"Solo Travel 2027 departures", kind:"tracker", folder:"solo", owner:"roisin", access:"people", people:4, ago:130, shared:true, live:["roisin"]},
  {id:"d-gleeson", title:"Gleeson departure checklist", kind:"page", folder:"gleeson", owner:"orla", access:"people", people:3, ago:95, shared:true},
  {id:"d-pipeline", title:"Enquiry pipeline", kind:"pipeline", folder:"sales", owner:"me", access:"company", ago:60 * 20, starred:true},
  {id:"d-monthend", title:"Vertical month-end checklist", kind:"tracker", folder:"accounts", owner:"meabh", access:"company", ago:60 * 26, shared:true, starred:true},
  {id:"d-prop-murphy", title:"Murphy proposal, Italy and Mediterranean cruise", kind:"page", folder:"proposals", owner:"niamh", access:"people", people:2, ago:60 * 14},
  {id:"d-rates", title:"Supplier rate comparison", kind:"sheet", folder:"suppliers", owner:"niamh", access:"company", ago:60 * 9, starred:true, live:["niamh"]},
  {id:"d-albania", title:"Albania campaign results", kind:"sheet", folder:"marketing", owner:"darragh", access:"company", ago:60 * 24 * 2, shared:true},
  {id:"d-brennan", title:"Sarah Brennan, where next", kind:"page", folder:"brennan", owner:"me", access:"people", people:2, ago:60 * 24 * 2},
  {id:"d-playbook", title:"Quote follow-up playbook", kind:"page", folder:"sales", owner:"deirdre", access:"company", ago:60 * 24 * 5, shared:true},
  {id:"d-brand-profit", title:"Gross profit by brand 2026", kind:"sheet", folder:"accounts", owner:"meabh", access:"people", people:2, ago:60 * 24 * 6, shared:true},
  {id:"f-hotelbeds", title:"Hotelbeds 2027 commission terms.pdf", kind:"pdf", folder:"suppliers", owner:"uploaded", access:"records", ago:60 * 24 * 7, size:"640 KB", pages:4,
   body:["Draft commission terms for 2027 from the Hotelbeds account team, covering net rates, the payment window and cancellation rules.",
     "Payment to Hotelbeds falls due 14 days before arrival for most properties, which matches how Ledger tracks supplier deadlines today.",
     "They want a call before the end of the month to agree the terms."]},
  {id:"d-sicily", title:"Sicily and the Aeolian Islands, tour notes", kind:"page", folder:"solo", owner:"roisin", access:"company", ago:60 * 24 * 8, shared:true},
  {id:"d-onboarding", title:"New consultant onboarding", kind:"page", folder:"hr", owner:"deirdre", access:"company", ago:60 * 24 * 13, shared:true},
  {id:"f-gleeson-voucher", title:"Gleeson transfer voucher, as received.pdf", kind:"pdf", folder:"gleeson", owner:"uploaded", access:"records", ago:60 * 14, size:"212 KB", pages:1,
   body:["Arrival transfer from Washington Dulles for Patrick and Mary Gleeson, two adults, two cases.",
     "Drop-off shown as Wyndham Garden Washington North. The booking in Vertical is Wyndham Garden Washington DC Area, Hyattsville, Maryland.",
     "Verity held the travel pack on this one. The corrected voucher has been requested from the supplier."]},
  {id:"f-murphy-enquiry", title:"Murphy enquiry email.pdf", kind:"pdf", folder:"murphy", owner:"uploaded", access:"records", ago:60 * 24 * 4, size:"96 KB", pages:1,
   body:["Michael and Elaine Murphy from Castleknock, two adults, looking for an Italian trip with a Mediterranean cruise in June 2027, flying from Dublin.",
     "Budget around €7,500. They would like Rome and somewhere by the sea, and have never cruised before."]},
  {id:"f-bonding", title:"Bonding and licence certificates 2026.pdf", kind:"pdf", folder:"suppliers", owner:"uploaded", access:"records", ago:60 * 24 * 55, size:"2.4 MB", pages:6,
   body:["Current licence and bonding certificates for Freedom Travel and Solo Travel. Both renew in October.",
     "Copies are sent with every booking confirmation as required."]},
  {id:"f-signed-oconnor", title:"O'Connor honeymoon booking conditions (signed).pdf", kind:"pdf", folder:"signed", owner:"signed", access:"records", ago:60 * 24 * 9, size:"184 KB", pages:3,
   body:["Booking conditions for the O'Connor honeymoon in the Maldives, accepted by Aoibhinn O'Connor and countersigned by Ciara Mooney."]},
  {id:"f-signed-tomas", title:"Tomás Kinsella tour leader agreement 2027 (signed).pdf", kind:"pdf", folder:"signed", owner:"signed", access:"records", ago:60 * 24 * 16, size:"204 KB", pages:2,
   body:["Tour leader agreement for the 2027 Solo Travel season, including the Sicily and Aeolian Islands departures. Signed by Tomás Kinsella and Ciara Mooney."]},
  {id:"f-signed-capital", title:"Capital Transfers supplier agreement (signed).pdf", kind:"pdf", folder:"signed", owner:"signed", access:"records", ago:60 * 24 * 29, size:"151 KB", pages:2,
   body:["Ground transfer agreement for Washington DC arrivals and departures. Signed by Dana Whitfield and Ciara Mooney."]},
  {id:"d-tpl-proposal", title:"Holiday proposal template", kind:"page", folder:"templates", owner:"me", access:"company", ago:60 * 24 * 34},
  {id:"d-tpl-consult", title:"Consultation form", kind:"page", folder:"templates", owner:"niamh", access:"company", ago:60 * 24 * 41, shared:true},
  {id:"d-tpl-costing", title:"Trip costing sheet", kind:"sheet", folder:"templates", owner:"me", access:"company", ago:60 * 24 * 48},
  {id:"b-rates-26", title:"Supplier rates 2026", kind:"sheet", folder:"suppliers", owner:"niamh", access:"company", ago:60 * 24 * 9, binned:true},
  {id:"b-xmas", title:"Christmas opening hours, draft", kind:"page", folder:"", owner:"deirdre", access:"company", ago:60 * 24 * 3, binned:true, shared:true}
];

/* Page contents. Each block: [type, text, checked]. Types: h1 h2 h3 p bullet number todo quote callout divider */
export const CANVAS_PAGES = {
  "d-murphy-notes": [
    ["callout","Budget €7,500 for two. Priced at €7,200: €6,000 cost, €1,200 gross profit, €300 under budget."],
    ["h2","The trip, 4 to 17 June 2027"],
    ["number","Fly Dublin to Rome. Three nights at Hotel Artemide, Via Nazionale."],
    ["number","High-speed train to Naples. Two nights in Naples."],
    ["number","Five-night MSC cruise from Naples to Barcelona, balcony cabin."],
    ["number","Three nights in Barcelona, then fly home."],
    ["h2","What they told us"],
    ["bullet","First cruise for both. Elaine wants a balcony."],
    ["bullet","Michael prefers walking to taxis, so central hotels."],
    ["h2","To do"],
    ["todo","Rome hotel priced on four bedbanks. Hotelbeds €690 is the one to use.", true],
    ["todo","Cabin on option with MSC until the end of next week", true],
    ["todo","Proposal approved by Ciara", false],
    ["todo","Take the €1,500 deposit, balance of €5,700 later", false],
    ["quote","We have never cruised, so we'd like it to be easy. Elaine, on the phone."]
  ],
  "d-gleeson": [
    ["callout","Flying in four days. Travel pack held by Verity: the arrival transfer voucher names the wrong hotel."],
    ["h2","What is booked"],
    ["p","Patrick and Mary Gleeson, Clontarf. Washington DC. Hotel: Wyndham Garden Washington DC Area, Hyattsville, Maryland."],
    ["h2","What is wrong"],
    ["p","The supplier's transfer voucher says Wyndham Garden Washington North. Wrong property, wrong address."],
    ["h2","Before the pack goes"],
    ["todo","Flights and seats match the booking", true],
    ["todo","Hotel voucher matches the booking", true],
    ["todo","Insurance certificate in the pack", true],
    ["todo","Corrected transfer voucher from the supplier", false],
    ["todo","Send the pack and tell Mary on WhatsApp", false]
  ],
  "d-prop-murphy": [
    ["h2","Your holiday"],
    ["p","Thirteen nights for two, 4 to 17 June 2027: Rome, Naples, a five-night MSC cruise to Barcelona, and home from Barcelona."],
    ["bullet","Flights from Dublin and home from Barcelona"],
    ["bullet","Three nights at Hotel Artemide in Rome, two in Naples, three in Barcelona"],
    ["bullet","High-speed train from Rome to Naples"],
    ["bullet","Balcony cabin on the MSC cruise, full board"],
    ["h2","Price"],
    ["p","€7,200 for two. A deposit of €1,500 secures it, with the balance of €5,700 due before you travel."],
    ["h2","Next step"],
    ["p","Say yes and Niamh holds the cabin and the hotels the same day."]
  ],
  "d-brennan": [
    ["callout","Customer since 2019. Travels in September. Usually spends €2,400 to €2,800."],
    ["h2","What she liked"],
    ["p","A small beachfront hotel in the Algarve in September 2024. Boutique, quiet, walk to the sea."],
    ["h2","Ideas from Compass"],
    ["bullet","The Albanian Riviera: a boutique hotel in Ksamil, near Sarandë"],
    ["bullet","Puglia: a small masseria near the coast"],
    ["todo","Aisling to call her with both", false]
  ],
  "d-playbook": [
    ["p","How we follow up on a quote, in order. Echo drafts the first two and stops at the third for a person."],
    ["h2","The steps"],
    ["number","48 hours with no reply: a short note from the consultant, with the quote attached."],
    ["number","Five days: a second note with one useful detail, like a price that might move."],
    ["number","Ten days: a phone call from the consultant, logged in Vertical."],
    ["number","Quote lapses: a last note offering to look again."],
    ["divider"],
    ["p","Last reviewed by Deirdre Walsh, November 2026."]
  ],
  "d-sicily": [
    ["p","Escorted by Tomás Kinsella. No single supplement on any date."],
    ["h2","The route"],
    ["bullet","Palermo, Cefalù and Taormina"],
    ["bullet","Lipari and Salina in the Aeolian Islands"],
    ["h2","What people ask"],
    ["bullet","Every room is a single room, at no extra cost"],
    ["bullet","Walking is moderate. Steps on the islands."]
  ],
  "d-onboarding": [
    ["p","What a new consultant needs in their first week, in the order they need it."],
    ["h2","Day one"],
    ["todo","Vertical login and the bedbank accounts", false],
    ["todo","Outlook, Teams and the shared WhatsApp", false],
    ["todo","Sit with Niamh on two consultations", false],
    ["h2","By Friday"],
    ["todo","First quote, checked by a senior consultant", false],
    ["todo","Read the follow-up playbook", false]
  ],
  "d-tpl-proposal": [
    ["h2","Your holiday"],
    ["p","Where, when and who is travelling."],
    ["h2","Day by day"],
    ["p","Each stop with the hotel, the transfer and anything included."],
    ["h2","Price"],
    ["p","The total, the deposit and when the balance is due."],
    ["h2","Booking conditions"],
    ["p","Prices are checked again before booking. The deposit secures the holiday."]
  ],
  "d-tpl-consult": [
    ["p","Fill this in during the consultation. It goes straight into Vertical."],
    ["h2","Travellers"],
    ["bullet","Names, ages and anyone with access needs"],
    ["bullet","Dates and how flexible they are"],
    ["h2","What they want"],
    ["bullet","Budget"],
    ["bullet","Places, pace and the kind of hotel they like"],
    ["h2","Past trips"],
    ["p","What they loved and what they would change."]
  ],
  "b-xmas": [
    ["p","Office closes at 1pm on 24 Dec and reopens on 29 Dec. The out-of-hours line is covered throughout."]
  ],
  "t-meeting": [
    ["p","Date, time and who was there."],
    ["h2","Decisions"],
    ["bullet",""],
    ["h2","Actions"],
    ["todo","", false]
  ]
};

/* Sheets. rows: first row first; strings starting with = are formulas.
   fmt: per-column number format (eur | pct). bold: 1-based rows drawn bold. */
export const CANVAS_SHEETS = {
  "d-rates": [
    {name:"Rome hotel", widths:{A:210, E:190}, fmt:{B:"eur", C:"eur", D:"eur"}, bold:[1, 7],
     rows:[
       ["Bedbank","3 nights","Per night","Gap to cheapest","Notes"],
       ["Hotelbeds","690","=B2/3","=B2-B2","Used in the proposal"],
       ["WebBeds","735","=B3/3","=B3-B2",""],
       ["RateHawk","810","=B4/3","=B4-B2",""],
       ["Expedia TAAP","895","=B5/3","=B5-B2",""],
       [],
       ["Spread","","","=B5-B2","Hotel Artemide, Via Nazionale"]
     ]},
    {name:"Murphy costing", widths:{A:220}, fmt:{B:"eur"}, bold:[1, 9, 10, 11],
     rows:[
       ["Part","Cost"],
       ["Flights, Dublin to Rome and Barcelona to Dublin","1080"],
       ["Rome, 3 nights","690"],
       ["Train, Rome to Naples","140"],
       ["Naples, 2 nights","420"],
       ["MSC cruise, 5 nights, balcony","2410"],
       ["Barcelona, 3 nights","1020"],
       ["Transfers","240"],
       ["Total cost","=SUM(B2:B8)"],
       ["Sell","7200"],
       ["Gross profit","=B10-B9"]
     ]}
  ],
  "d-albania": [
    {name:"Results", widths:{A:220}, fmt:{D:"eur"}, bold:[1, 7],
     rows:[
       ["Source","Enquiries","Bookings","Gross profit"],
       ["Instagram post","26","4","2680"],
       ["Instagram reel","9","1","610"],
       ["Stories and messages","6","1","650"],
       [],
       [],
       ["Total","=SUM(B2:B4)","=SUM(C2:C4)","=SUM(D2:D4)"]
     ]}
  ],
  "d-brand-profit": [
    {name:"2026", widths:{A:150}, fmt:{B:"eur", C:"eur", D:"eur"}, bold:[1, 14],
     rows:[
       ["Month","Freedom Travel","Solo Travel","Total"],
       ["Jan","48200","9100","=B2+C2"],
       ["Feb","51900","10400","=B3+C3"],
       ["Mar","56300","12800","=B4+C4"],
       ["Apr","44800","11600","=B5+C5"],
       ["May","39700","13900","=B6+C6"],
       ["Jun","35100","9800","=B7+C7"],
       ["Jul","31600","6200","=B8+C8"],
       ["Aug","34900","7400","=B9+C9"],
       ["Sep","42300","10900","=B10+C10"],
       ["Oct","47800","12100","=B11+C11"],
       ["Nov","52600","11300","=B12+C12"],
       [],
       ["Year to date","=SUM(B2:B12)","=SUM(C2:C12)","=SUM(D2:D12)"]
     ]}
  ],
  "d-tpl-costing": [
    {name:"Costing", widths:{A:210}, fmt:{B:"eur", D:"eur"}, bold:[1, 8, 9, 10],
     rows:[
       ["Part","Unit cost","Qty","Total"],
       ["Flights","0","2","=B2*C2"],
       ["Hotels","0","1","=B3*C3"],
       ["Transfers","0","1","=B4*C4"],
       ["Excursions","0","1","=B5*C5"],
       ["Cruise","0","1","=B6*C6"],
       [],
       ["Total cost","","","=SUM(D2:D6)"],
       ["Sell","","","0"],
       ["Gross profit","","","=D9-D8"]
     ]}
  ],
  "b-rates-26": [
    {name:"2026", widths:{A:220}, fmt:{B:"eur"}, bold:[1],
     rows:[["Hotel","Per night"],["Hotel Artemide, Rome","215"],["Hotel in Naples","195"]]}
  ]
};

/* Trackers and pipelines. who: a key of CANVAS_PEOPLE. value: euro, pipelines only. */
export const CANVAS_BOARDS = {
  "d-solo-2027": {view:"board",
    columns:[{id:"todo", name:"Selling"},{id:"doing", name:"Few places left"},{id:"done", name:"Full"}],
    cards:[
      {id:"c1", title:"Sicily and the Aeolian Islands, May", col:"doing", who:"roisin", due:"4 left", tag:"High"},
      {id:"c2", title:"Sicily and the Aeolian Islands, September", col:"todo", who:"roisin", due:"9 left", tag:"Medium"},
      {id:"c3", title:"Sicily and the Aeolian Islands, October", col:"todo", who:"roisin", due:"13 left", tag:"Low"},
      {id:"c4", title:"Albania and Montenegro, June", col:"todo", who:"me", due:"11 left", tag:"Medium"},
      {id:"c5", title:"Andalucía walking, April", col:"doing", who:"roisin", due:"2 left", tag:"High"},
      {id:"c6", title:"Lake Como and Verona, March", col:"done", who:"roisin", due:"Full", tag:"Low"},
      {id:"c7", title:"Madeira, February", col:"done", who:"roisin", due:"Full", tag:"Low"}
    ]},
  "d-monthend": {view:"table",
    columns:[{id:"todo", name:"Not started"},{id:"doing", name:"In progress"},{id:"done", name:"Done"}],
    cards:[
      {id:"m1", title:"Customer payments matched in Vertical", col:"done", who:"meabh", due:"18 Dec", tag:"High"},
      {id:"m2", title:"Supplier invoices matched to bookings", col:"doing", who:"meabh", due:"18 Dec", tag:"High"},
      {id:"m3", title:"Supplier payments due in January", col:"doing", who:"meabh", due:"19 Dec", tag:"Medium"},
      {id:"m4", title:"Gross profit by brand", col:"todo", who:"meabh", due:"21 Dec", tag:"Medium"},
      {id:"m5", title:"Management pack to Ciara", col:"todo", who:"deirdre", due:"22 Dec", tag:"Medium"}
    ]},
  "d-pipeline": {view:"board",
    columns:[{id:"new", name:"New enquiry"},{id:"quoted", name:"Quoted"},{id:"talks", name:"Deciding"},{id:"won", name:"Booked"}],
    cards:[
      {id:"p1", title:"Albania, Ksamil, two adults", col:"new", who:"me", due:"Call Fri", value:2900},
      {id:"p2", title:"Margaret Hayes, Sicily solo", col:"new", who:"roisin", due:"Call booked", value:2350},
      {id:"p3", title:"Kenny family, Lanzarote", col:"quoted", who:"me", due:"Lapses soon", value:3860},
      {id:"p4", title:"Sarah Brennan, September", col:"quoted", who:"me", due:"Ideas this week", value:2600},
      {id:"p5", title:"Michael and Elaine Murphy, Italy and cruise", col:"talks", who:"niamh", due:"Proposal ready", value:7200},
      {id:"p6", title:"Fahy party of six, Lake Garda", col:"won", who:"me", due:"Deposit paid", value:9120}
    ]}
};

/* The template gallery. from: a seeded doc whose contents the template copies. */
export const CANVAS_TEMPLATES = [
  {id:"t-page", kind:"page", title:"Blank page", sub:"Write anything. Type / for blocks", blank:true},
  {id:"t-sheet", kind:"sheet", title:"Blank sheet", sub:"Formulas, totals, tabs", blank:true},
  {id:"t-tracker", kind:"tracker", title:"Blank tracker", sub:"Table and board views", blank:true},
  {id:"t-pipeline", kind:"pipeline", title:"Blank pipeline", sub:"Stages you drag cards through", blank:true},
  {id:"t-meeting", kind:"page", title:"Meeting notes", sub:"Who was there, decisions, actions", from:"t-meeting"},
  {id:"t-proposal", kind:"page", title:"Holiday proposal", sub:"The trip, day by day, price, conditions", from:"d-tpl-proposal"},
  {id:"t-consult", kind:"page", title:"Consultation", sub:"Travellers, budget, past trips", from:"d-tpl-consult"},
  {id:"t-costing", kind:"sheet", title:"Trip costing", sub:"Each part, total cost and profit", from:"d-tpl-costing"},
  {id:"t-rates", kind:"sheet", title:"Rate comparison", sub:"The same room across bedbanks", from:"d-rates"},
  {id:"t-checklist", kind:"tracker", title:"Month-end checklist", sub:"Owners, due dates, status", from:"d-monthend"},
  {id:"t-sales", kind:"pipeline", title:"Enquiry pipeline", sub:"Enquiry to booked, with values", from:"d-pipeline"},
  {id:"t-onboard", kind:"page", title:"Staff onboarding", sub:"The first week, step by step", from:"d-onboarding"}
];
