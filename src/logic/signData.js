/* Signatures (Work › Signatures): seed data for the e-sign tab.
   Re-skin per client like data.js: people, documents and wording all live here.
   Times are minutes before the page loads, so the demo always reads as recent. */

const D = 1440, H = 60;

/* Who is signed in. Envelopes with this email show "Your turn to sign". */
export const SIGN_ME = { name: "Ciara Mooney", email: "ciara@freedomtravel.ie" };

/* One colour per signer, in the order they are added. Muted enough to read on dark and light. */
export const SIGN_COLORS = ["#5b8def", "#d98a3a", "#a07ad6", "#2fa39a"];

/* Shown in the audit trail next to each signer's IP. */
export const SIGN_WHERE = "Dublin, IE";

/* Closing clauses every seeded document shares. */
export const SIGN_COMMON_CLAUSES = [
  ["Notices", "Notices under this agreement are given in writing to the addresses above, or by email to the named contacts, and take effect on the next working day."],
  ["Entire agreement", "This document is the whole agreement between the parties on its subject. It replaces any earlier understanding, written or spoken."],
  ["Governing law", "This agreement is governed by the laws of Ireland. The parties submit to the jurisdiction of the Irish courts."]
];

/* Documents render as real pages. `sides` label the two signature columns; `org`/`addr` set the letterhead. */
export const SIGN_DOCS = {
  "booking-conditions": {
    title: "Booking Conditions, Italy and Mediterranean Cruise", ref: "FT-BK-2027-0412",
    intro: "These conditions are agreed between Freedom Travel Ltd (“Freedom Travel”) and Michael and Elaine Murphy of Castleknock, Dublin 15 (“the Client”) for the holiday described below. Signing confirms the Client has read them.",
    sides: ["For Freedom Travel Ltd", "For the Client"],
    clauses: [
      ["The holiday", "Two adults, 4 to 17 June 2027, from Dublin: three nights in Rome, the high-speed train to Naples, two nights in Naples, a five-night MSC cruise from Naples to Barcelona, three nights in Barcelona and the flight home."],
      ["Price", "€7,200 in total for two. Prices are checked again with each supplier on the day of booking, and Freedom Travel will tell the Client before going ahead if anything has changed."],
      ["Payment", "A deposit of €1,500 secures the holiday. The balance of €5,700 is due 10 weeks before departure. Freedom Travel will send a reminder 21 days and 7 days before."],
      ["Changes and cancellation", "Changes after booking may carry supplier charges, which are passed on at cost. Cancellation charges rise as departure gets closer and are set out in the schedule attached."],
      ["Protection", "This is a package holiday. Freedom Travel is licensed and bonded, and the Client's money is protected as the law requires."]
    ]
  },
  "garda": {
    title: "Booking Conditions, Lake Garda", ref: "FT-BK-2027-0398",
    intro: "These conditions are agreed between Freedom Travel Ltd (“Freedom Travel”) and Gerard Fahy of Lucan, Co. Dublin, for a party of six (“the Client”). Signing confirms the Client has read them.",
    sides: ["For Freedom Travel Ltd", "For the Client"],
    clauses: [
      ["The holiday", "Six adults, ten nights at Lake Garda in July 2027, with flights from Dublin to Verona and private transfers."],
      ["Price", "€9,120 in total for six. Prices were checked with each supplier on the day of booking."],
      ["Payment", "The deposit of €1,800 has been received. The balance of €7,320 is due 10 weeks before departure, with reminders 21 days and 7 days before."],
      ["Changes and cancellation", "Changes after booking may carry supplier charges, which are passed on at cost. Cancellation charges rise as departure gets closer and are set out in the schedule attached."],
      ["Protection", "This is a package holiday. Freedom Travel is licensed and bonded, and the Client's money is protected as the law requires."]
    ]
  },
  "ground-handler": {
    title: "Ground Services Agreement 2027", ref: "AGS-FT-2027-08", org: "AEOLIAN GROUND SERVICES", addr: "Via Roma, Palermo",
    intro: "This agreement is made between Aeolian Ground Services Srl of Palermo (“the Supplier”) and Solo Travel, a trading name of Freedom Travel Ltd (“Solo Travel”), for the escorted departures of Sicily and the Aeolian Islands in 2027.",
    sides: ["For Aeolian Ground Services Srl", "For Freedom Travel Ltd"],
    clauses: [
      ["Departures", "Three departures in May, September and October 2027, each for up to sixteen guests and one Solo Travel tour leader."],
      ["Rooms", "Every guest has a single room at the twin share rate, so no guest pays a single supplement."],
      ["Release", "Unsold rooms are released 150 days before each departure unless Solo Travel confirms them in writing and pays the deposit."],
      ["Payment", "A deposit of €600 per confirmed room, with the balance 45 days before departure."],
      ["Services", "Hotels, the ferry to Lipari and Salina, all coach transfers and the local guides named in Schedule 1."]
    ]
  },
  "tour-leader": {
    title: "Tour Leader Agreement 2027", ref: "ST-TL-2027-03",
    intro: "This agreement is made between Freedom Travel Ltd, trading as Solo Travel (“Solo Travel”), and Tomás Kinsella (“the Tour Leader”) for the 2027 season.",
    sides: ["For Freedom Travel Ltd", "Tour Leader"],
    clauses: [
      ["Departures", "Sicily and the Aeolian Islands in May, September and October 2027, and any other departure agreed in writing."],
      ["Fee", "€165 a day while escorting, with flights, rooms and meals paid by Solo Travel."],
      ["Duties", "Looking after the group from Dublin Airport and back, a daily briefing, and a short report to Pádraig Healy at the end of each departure."],
      ["Out of hours", "The Freedom Travel out-of-hours line is the Tour Leader's first call for anything a guest needs."]
    ]
  },
  "variation": {
    title: "Contract Variation, Groups and Escorted Tours Coordinator", ref: "FT-HR-2026-014",
    intro: "This letter varies the contract of employment between Freedom Travel Ltd (“the Company”) and Pádraig Healy (“the Employee”). All other terms stay the same.",
    sides: ["For Freedom Travel Ltd", "Employee"],
    clauses: [
      ["Role", "Groups and Escorted Tours Coordinator for Solo Travel, effective 1 January 2027."],
      ["Hours", "Thirty-seven and a half hours a week. Two days a week may be worked from home."],
      ["Travel", "Up to two familiarisation trips a year, agreed with Róisín Gallagher in advance."]
    ]
  },
  "transfers": {
    title: "Ground Transfer Agreement", ref: "CT-FT-0219", org: "CAPITAL TRANSFERS", addr: "Arlington, Virginia",
    intro: "This agreement is made between Capital Transfers LLC (“the Supplier”) and Freedom Travel Ltd (“Freedom Travel”) for airport transfers in the Washington DC area.",
    sides: ["For Capital Transfers LLC", "For Freedom Travel Ltd"],
    clauses: [
      ["Service", "Private arrival and departure transfers between Dulles, Reagan National and BWI airports and hotels in the Washington DC area."],
      ["Vouchers", "A voucher is sent for each booking within two working days. The voucher must show the hotel name and address exactly as booked."],
      ["Corrections", "Any error on a voucher is corrected within one working day of Freedom Travel pointing it out."],
      ["Payment", "Net rates in Schedule 1, paid monthly in arrears."]
    ]
  },
  "honeymoon": {
    title: "Booking Conditions, Maldives Honeymoon", ref: "FT-BK-2026-0388",
    intro: "These conditions are agreed between Freedom Travel Ltd and Aoibhinn and Rory O'Connor (“the Client”) for their honeymoon.",
    sides: ["For Freedom Travel Ltd", "For the Client"],
    clauses: [
      ["The holiday", "Two adults, ten nights in the Maldives with two nights in Dubai on the way, from Dublin."],
      ["Payment", "Deposit paid on booking. The balance was due 10 weeks before departure and has been received in full."],
      ["Protection", "This is a package holiday. Freedom Travel is licensed and bonded, and the Client's money is protected as the law requires."]
    ]
  },
  "solo-booking": {
    title: "Solo Travel Booking Form", ref: "ST-BF-2027",
    intro: "Booking form for an escorted Solo Travel holiday. Signing confirms the guest has read the booking conditions and the walking grade for the trip.",
    sides: ["For Solo Travel", "Guest"],
    clauses: [
      ["Departure", "Sicily and the Aeolian Islands, May 2027, escorted by Tomás Kinsella."],
      ["Room", "A single room throughout, with no single supplement."],
      ["Payment", "A deposit of €350 secures the place. The balance is due 10 weeks before departure."],
      ["Walking", "Moderate walking with steps on the islands. Please tell us about anything that would make this hard."]
    ]
  },
  "proposal-accept": {
    title: "Holiday Proposal Acceptance", ref: "FT-PA",
    intro: "Signing below accepts the holiday proposal from Freedom Travel Ltd and asks Freedom Travel to book it at the price shown.",
    sides: ["For Freedom Travel Ltd", "Accepted for the Client"],
    clauses: [
      ["Price", "The total price in the proposal, checked again with each supplier on the day of booking."],
      ["Deposit", "The deposit shown in the proposal secures the holiday."]
    ]
  },
  "nda": {
    title: "Mutual Non-Disclosure Agreement", ref: "FT-NDA-2026-006",
    intro: "This agreement is made between Freedom Travel Ltd and Kerry Coach Tours Ltd ahead of talks about a joint escorted programme for 2028.",
    sides: ["For Freedom Travel Ltd", "For Kerry Coach Tours Ltd"],
    clauses: [
      ["Confidential information", "Supplier rates, customer numbers and anything marked confidential that either party shares during the talks."],
      ["Use", "Confidential information is used only to plan the joint programme, and shared only with staff who need it."],
      ["Duration", "These obligations last for two years from signing, whether or not the programme goes ahead."]
    ]
  }
};

/* What "From Canvas" offers. `doc` points at SIGN_DOCS. */
export const SIGN_CANVAS_PICKS = [
  { name: "Holiday proposal acceptance.pdf", where: "Templates", meta: "1 page", doc: "proposal-accept" },
  { name: "Solo Travel booking form.pdf", where: "Brands / Solo Travel", meta: "2 pages", doc: "solo-booking" },
  { name: "Sicily ground services 2027.pdf", where: "Suppliers", meta: "2 pages", doc: "ground-handler" },
  { name: "Kerry Coach Tours NDA.pdf", where: "Suppliers", meta: "2 pages", doc: "nda" }
];

/* Envelopes in the Sent list, newest work first. `party` is the signature column (0 left, 1 right). */
export const SIGN_ENVELOPES = [
  { id: "env-casey", title: "Fahy party of six, Lake Garda booking conditions", doc: "garda", status: "waiting", sentAgo: 3 * H + 20,
    message: "Hi Gerard, here are the booking conditions for Lake Garda. Sign where marked and Eoin will send the tickets in due course. Ciara",
    signers: [
      { name: "Ciara Mooney", email: "ciara@freedomtravel.ie", party: 0, me: true, state: "signed", signedAgo: 3 * H + 16 },
      { name: "Gerard Fahy", email: "gerard.fahy@gmail.com", party: 1, state: "viewed", viewedAgo: 2 * H }
    ] },
  { id: "env-sicily", title: "Sicily ground services 2027", doc: "ground-handler", status: "waiting", sentAgo: D + 5 * H,
    message: "Ciara, the 2027 agreement with the single room clause as discussed. Signed on our side. Giulia",
    signers: [
      { name: "Giulia Ferrante", email: "giulia@aeoliangs.it", party: 0, state: "signed", viewedAgo: D + 2 * H, signedAgo: 20 * H },
      { name: "Ciara Mooney", email: "ciara@freedomtravel.ie", party: 1, me: true, state: "waiting" }
    ] },
  { id: "env-murphy", title: "Murphy booking conditions, Italy and cruise", doc: "booking-conditions", status: "draft", editedAgo: 14 * H,
    message: "Hi Michael and Elaine, here are the booking conditions for June. Sign where marked and Niamh will take the €1,500 deposit and book everything the same day. Ciara",
    signers: [
      { name: "Ciara Mooney", email: "ciara@freedomtravel.ie", party: 0, me: true, state: "waiting" },
      { name: "Michael Murphy", email: "michael.murphy@eircom.net", party: 1, state: "waiting" }
    ] },
  { id: "env-hayes", title: "Margaret Hayes, Sicily booking form", doc: "solo-booking", status: "draft", editedAgo: 5 * H, signers: [] },
  { id: "env-nda", title: "Kerry Coach Tours NDA", doc: "nda", status: "draft", editedAgo: 2 * D + 4 * H,
    message: "Seán, the NDA before we talk about 2028. Róisín countersigns for us. Ciara",
    signers: [
      { name: "Seán Ó Súilleabháin", email: "sean@kerrycoachtours.ie", party: 1, state: "waiting" },
      { name: "Róisín Gallagher", email: "roisin@solotravel.ie", party: 0, state: "waiting" }
    ] },
  { id: "env-tomas", title: "Tomás Kinsella tour leader agreement 2027", doc: "tour-leader", status: "signed", sentAgo: 18 * D,
    message: "Tomás, your 2027 agreement with the three Sicily dates. Ciara",
    signers: [
      { name: "Ciara Mooney", email: "ciara@freedomtravel.ie", party: 0, me: true, state: "signed", signedAgo: 18 * D - 10 },
      { name: "Tomás Kinsella", email: "tomas@solotravel.ie", party: 1, state: "signed", viewedAgo: 17 * D + 6 * H, signedAgo: 16 * D }
    ] },
  { id: "env-oconnor", title: "O'Connor honeymoon booking conditions", doc: "honeymoon", status: "signed", sentAgo: 10 * D,
    message: "Aoibhinn, the booking conditions for the Maldives. Aisling has everything else in hand. Ciara",
    signers: [
      { name: "Aoibhinn O'Connor", email: "aoibhinn.oconnor@gmail.com", party: 1, state: "signed", viewedAgo: 10 * D - 50, signedAgo: 9 * D + 3 * H },
      { name: "Ciara Mooney", email: "ciara@freedomtravel.ie", party: 0, me: true, state: "signed", signedAgo: 9 * D }
    ] },
  { id: "env-padraig", title: "Pádraig Healy contract variation", doc: "variation", status: "signed", sentAgo: 22 * D,
    message: "Pádraig, your updated contract for the groups role from January. Ciara",
    signers: [
      { name: "Ciara Mooney", email: "ciara@freedomtravel.ie", party: 0, me: true, state: "signed", signedAgo: 22 * D - 10 },
      { name: "Pádraig Healy", email: "padraig@solotravel.ie", party: 1, state: "signed", viewedAgo: 21 * D + 6 * H, signedAgo: 21 * D }
    ] },
  { id: "env-capital", title: "Capital Transfers supplier agreement", doc: "transfers", status: "signed", sentAgo: 30 * D,
    message: "Dana, the transfer agreement for Washington with the voucher clause we discussed. Ciara",
    signers: [
      { name: "Dana Whitfield", email: "dana@capitaltransfers.com", party: 0, state: "signed", viewedAgo: 30 * D - 40, signedAgo: 29 * D + H },
      { name: "Ciara Mooney", email: "ciara@freedomtravel.ie", party: 1, me: true, state: "signed", signedAgo: 29 * D }
    ] }
];
