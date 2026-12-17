/* Seed data for Home › Brief, the owner's morning brief. Re-skin per client like data.js.
   The shape is fixed (CLAUDE.md, "Brief"): change the words, never the sections.

   Text tokens keep the demo reading as this morning, whatever day it is opened:
     {today}   this weekday, e.g. "Tuesday"
     {in:N}    the weekday N days from today, e.g. {in:2} on a Tuesday is "Thursday"
     {owner}   the owner's first name (the Home greeting name)
   Sources are keys of BRIEF_SOURCES. Every line names one. */

/* Every tool the brief read this morning and when it last synced. A source may carry `failed`,
   the reason it did not come through; the demo has none, so the rail reads "Every tool came through". */
export const BRIEF_SOURCES = {
  outlook:   {name:"Outlook", abbr:"OL", tint:"#6ab4f0", synced:"06:59"},
  vertical:  {name:"Vertical", abbr:"VT", tint:"#8fa6ff", synced:"06:58"},
  whatsapp:  {name:"WhatsApp", abbr:"WA", tint:"#5fe0a8", synced:"06:52"},
  teams:     {name:"Teams", abbr:"TM", tint:"#a9a4f0", synced:"06:55"},
  phone:     {name:"Phone line", abbr:"PH", tint:"#e6c78a", synced:"06:30"},
  website:   {name:"Website enquiries", abbr:"WE", tint:"#9fd6f0", synced:"06:57"},
  instagram: {name:"Instagram", abbr:"IG", tint:"#f07a9d", synced:"06:45"},
  bedbanks:  {name:"Bedbanks", abbr:"BB", tint:"#f0994b", synced:"06:40"},
  google:    {name:"Google reviews", abbr:"GO", tint:"#9fb4ff", synced:"06:40"},
  calendar:  {name:"Calendar", abbr:"CA", tint:"#c8b4f0", synced:"07:00"},
  pulse:     {name:"Pulse", abbr:"PL", tint:"var(--accent)", synced:"07:00"}
};

export const BRIEF = {
  compiledAt: "07:00",
  readMins: 6,
  /* calm | watch | act: the chip beside the date */
  status: "watch",
  headline: "Two things need you before lunch: the Gleeson transfer voucher and the Murphy proposal.",

  /* Needs you: at most three, the decisions only the owner can make.
     kind: decision | deadline | overdue | risk.
     Actions: done = mark handled with that label, ask = put the question to Helios on Home,
     open = an Approvals id whose work viewer opens.
     sync ties an item to the rest of Pulse: inbox = an ITEMS key, approval = an Approvals id.
     joined: one fact per tool about the same record. Make one item do this: it is the line that sells. */
  needs: [
    {id:"gleeson", kind:"risk", title:"Gleeson, Washington: the transfer voucher names the wrong hotel",
     joined:[["vertical","Booked at Wyndham Garden Washington DC Area, Hyattsville, Maryland"],
             ["outlook","Supplier voucher says Wyndham Garden Washington North"],
             ["pulse","Verity held the travel pack until it is fixed"],
             ["whatsapp","Mary Gleeson asked when the pack will arrive"]],
     why:"Patrick and Mary fly {in:4}. A driver sent to the wrong address on arrival night is the call nobody wants.",
     primary:{label:"Send correction", done:"Correction sent"}, secondary:{label:"Ask", ask:"What is wrong with the Gleeson booking?"},
     sync:{inbox:"visit"}},
    {id:"murphy", kind:"decision", title:"Approve the Murphy proposal, €7,200",
     why:"Italy and an MSC cruise, 4 to 17 June 2027. €6,000 cost, €1,200 profit, €300 under their budget. Niamh wants it out today.",
     sources:["pulse","vertical","bedbanks"],
     primary:{label:"Approve", done:"Approved"}, secondary:{label:"View proposal", open:"a1"},
     sync:{inbox:"po", approval:"a1"}},
    {id:"sicily", kind:"deadline", title:"Sicily and the Aeolian Islands: hold the last May places",
     why:"Four places left on the May departure and the supplier releases unsold rooms {in:2}. Margaret Hayes is asking about it.",
     sources:["pulse","outlook"],
     primary:{label:"Prep me", ask:"Should we hold the last Sicily places?"}, secondary:{label:"Not today", done:"Moved to {in:1}"},
     sync:{inbox:"task"}}
  ],

  /* Everything else that happened, one area each, always in this order:
     inbox | messages | money | customers | operations. Reword titles and summaries; keep the ids.
     summary: the gist in one or two sentences. numbers: optional, what moved off its normal
     (tone up = good, down = bad; spark = recent shape, oldest first, 0 to 1).
     items: what happened, explained. Each has who (a person, company or system), at (when),
     tag [label, tone], title, text (what happened), note (why it matters, or what Pulse did),
     source, and at most one action. person = a key in calendarData.js CAL_PEOPLE for the avatar,
     otherwise initials + tint, otherwise the source's own badge.
     tone: ok | warn | bad | accent | neutral */
  areas: [
    {id:"inbox", title:"Inbox", tab:"Inbox", sources:["outlook"],
     summary:"71 emails since 6pm. Six are worth your time and two need a reply today. Pulse filed the rest.",
     footer:"65 others filed: 28 supplier updates and fare notices, 22 newsletters and 15 internal threads.",
     items:[
       {id:"e-transfer", who:"Capital Transfers", org:"Washington ground supplier", initials:"CT", tint:"#e2a08c", at:"21:40", tag:["Needs reply","warn"],
        title:"Gleeson transfer voucher attached",
        text:"Sent the arrival transfer voucher for Patrick and Mary Gleeson. It names Wyndham Garden Washington North, not the Hyattsville hotel on the booking.",
        note:"This is the Gleeson item at the top. Verity matched it against Vertical and held the travel pack.",
        action:{label:"Draft reply", done:"Reply drafted"}, source:"outlook"},
       {id:"e-murphy", who:"Michael Murphy", org:"Castleknock", person:"michael", at:"20:12", tag:["Needs reply","warn"],
        title:"Any news on Italy?",
        text:"Asks whether the June plan is ready. Elaine wants to book the cruise before Christmas if the price is right.",
        note:"The proposal is ready at €7,200 and waiting on your yes at the top.",
        action:{label:"Draft reply", done:"Reply drafted"}, source:"outlook"},
       {id:"e-sicily", who:"Sicily ground handler", org:"Solo Travel supplier", initials:"SG", tint:"#a8e0c0", at:"19:05", tag:["Decide","warn"],
        title:"May release date for unsold rooms",
        text:"Reminds us the hotel releases any unsold rooms on the May departure on {in:2}. Four places are left.",
        note:"That is the Sicily decision at the top. Róisín would hold all four.",
        action:{label:"Ask Pulse", ask:"Should we hold the last Sicily places?"}, source:"outlook"},
       {id:"e-msc", who:"MSC Cruises", org:"Trade desk", initials:"MS", tint:"#9fd6f0", at:"18:30", tag:["FYI","neutral"],
        title:"June Naples to Barcelona sailing",
        text:"Confirms the balcony cabin Conor asked about is still on option until {in:3}.",
        note:"That is the cruise in the Murphy proposal.",
        action:{label:"View proposal", open:"a1"}, source:"outlook"},
       {id:"e-hotelbeds", who:"Hotelbeds", org:"Account team", initials:"HB", tint:"#f0c48a", at:"17:50", tag:["FYI","neutral"],
        title:"2027 terms to review",
        text:"Sent the draft 2027 commission terms. They want a call before the end of the month.", source:"outlook"},
       {id:"e-revenue", who:"Revenue", org:"revenue.ie", initials:"RV", tint:"#c8b4f0", at:"06:12", tag:["FYI","neutral"],
        title:"VAT return received",
        text:"The return Méabh filed on Friday is processed. Nothing more to pay.", source:"outlook"}
     ]},

    {id:"messages", title:"Messages and calls", tab:"Messages", sources:["whatsapp","phone","teams"],
     summary:"A voicemail, three WhatsApps and one Teams thread since you left. Margaret Hayes wants a call about Sicily.",
     items:[
       {id:"c-hayes", who:"Margaret Hayes", org:"Galway", person:"margaret", at:"18:42", tag:["Voicemail","accent"],
        title:"Voicemail, 41 seconds",
        text:"“Hello, it's Margaret Hayes in Galway. I saw the Sicily trip on your website. Is it true there's no single supplement? I'd love to go in May.”",
        note:"Fiona has the call booked for {in:2}. The May departure is the one with four places left.",
        action:{label:"Call back", done:"Called back"}, source:"phone"},
       {id:"c-gleeson", who:"Mary Gleeson", org:"Clontarf", initials:"MG", tint:"#e2a08c", at:"20:31", tag:["Needs reply","warn"],
        title:"When does our travel pack come",
        text:"Asks when the pack will arrive and whether someone meets them at the airport in Washington.",
        note:"The pack is held for the voucher fix. Sinéad has a reply drafted for once it is sorted.",
        action:{label:"Draft reply", done:"Reply drafted"}, source:"whatsapp"},
       {id:"c-niamh", who:"Niamh Kelly", org:"Bespoke team", person:"niamh", at:"21:14", tag:["FYI","neutral"],
        title:"Murphy plan is with you",
        text:"Rome, Naples, the MSC cruise and Barcelona came together in under an hour with Atlas. She has priced it at €7,200 and wants to send it today.",
        note:"Last time a trip like this took her most of a day.", source:"teams"},
       {id:"c-darragh", who:"Darragh Nolan", org:"Marketing", person:"darragh", at:"06:51", tag:["FYI","neutral"],
        title:"Albania post is still going",
        text:"The Albania reel passed 38,000 views overnight. He wants to put a second post out on {in:1}.",
        source:"whatsapp"}
     ]},

    {id:"money", title:"Money", tab:"Money", sources:["vertical"],
     summary:"€9,840 came in overnight across five bookings. Two balances fall due this week and one supplier deadline is close.",
     numbers:[
       {label:"Payments received", value:"€214k", delta:"+6%", tone:"up", note:"on a normal December", source:"vertical",
        spark:[.5,.56,.5,.62,.58,.68,.66,.74,.8]},
       {label:"Balances due, 21 days", value:"€38.6k", delta:"+€5.7k", tone:"down", note:"Murphy balance joins in June", source:"vertical",
        spark:[.3,.34,.4,.38,.46,.5,.6,.7,.84]}
     ],
     items:[
       {id:"m-oconnor", who:"O'Connor honeymoon", at:"23:10", tag:["Paid","ok"],
        title:"Balance paid, €4,980",
        text:"Matched to the booking in Vertical and cleared. Aisling's Maldives couple are fully paid.", source:"vertical"},
       {id:"m-deposits", who:"Four deposits", at:"06:30", tag:["Paid","ok"],
        title:"Deposits in, €4,860",
        text:"Three sun holidays and one city break. All matched to their bookings.", source:"vertical"},
       {id:"m-supplier", who:"Sicily ground handler", at:"{in:2}", tag:["Supplier deadline","warn"],
        title:"Sicily May deposit, €2,400",
        text:"Due to the supplier on {in:2} if we keep the four places. Ledger has the payment ready to approve.",
        action:{label:"What's due", ask:"Which supplier payments are due this week?"}, source:"vertical"},
       {id:"m-vertical", who:"Vertical", at:"02:14", tag:["Reconciled","ok"],
        title:"Yesterday's payments reconciled",
        text:"Every payment taken yesterday is matched to its booking in Vertical, line for line.",
        note:"Ledger ran the match at 02:14. Nothing queued.", source:"vertical"}
     ]},

    {id:"customers", title:"Customers and sales", tab:"Customers", sources:["website","instagram","pulse"],
     summary:"Best December for enquiries in three years, most of it Albania. One proposal is ready, one quote won and two have gone quiet.",
     numbers:[
       {label:"Enquiries", value:"162", delta:"Best December", tone:"up", note:"41 from the Albania post", source:"website",
        spark:[.3,.4,.36,.5,.46,.6,.58,.7,.86]},
       {label:"Quotes converted", value:"34%", delta:"-2pt", tone:"down", note:"longer trips take longer to decide", source:"pulse",
        spark:[.7,.66,.7,.6,.62,.55,.58,.5,.48]}
     ],
     items:[
       {id:"s-albania", who:"Albania campaign", at:"Overnight", tag:["Enquiries","accent"],
        title:"Nine more Albania enquiries",
        text:"From “Albania: the Riviera before everyone else” on Instagram. Six bookings so far, €3,940 gross profit.",
        note:"Muse has the ones who haven't booked and gave marketing consent ready as a follow-up audience.",
        action:{label:"See audience", ask:"Who enquired about Albania and hasn't booked?"}, source:"instagram"},
       {id:"s-brennan", who:"Sarah Brennan", at:"Ranelagh", tag:["Where next","accent"],
        title:"Due her September holiday",
        text:"Customer since 2019. Loved a small beachfront hotel in the Algarve in 2024 and usually spends €2,400 to €2,800.",
        note:"Compass suggests the Albanian Riviera or Puglia. Aisling has a call with her {in:1}.",
        action:{label:"Draft ideas", done:"Ideas drafted"}, source:"pulse"},
       {id:"s-kenny", who:"Kenny family", at:"Ends {in:2}", tag:["Expiring","warn"],
        title:"Lanzarote quote, €3,860",
        text:"Two follow-ups and no reply. The quote and the flight price lapse on {in:2}.",
        note:"A short note from Eoin lands better than a third reminder.",
        action:{label:"Send nudge", done:"Nudge sent"}, source:"pulse"},
       {id:"s-won", who:"Fahy party of six", at:"21:41", tag:["Booked","ok"],
        title:"Lake Garda in July, €9,120",
        text:"Accepted Eoin's quote by email and paid the deposit. Booked in Vertical.", source:"pulse"},
       {id:"s-review", who:"Úna D.", at:"20:47", tag:["5 stars","ok"],
        title:"New Google review",
        text:"“Conor sorted our cruise and the hotel in Barcelona after it. Every detail was right. We'll be back.”",
        action:{label:"Reply", done:"Reply posted"}, source:"google"}
     ]},

    {id:"operations", title:"Bookings and operations", tab:"Operations", sources:["pulse","calendar"],
     summary:"23 departures in the next 14 days. Verity checked every document overnight and found one problem: the Gleeson voucher.",
     numbers:[
       {label:"Departures, 14 days", value:"23", delta:"+5", tone:"up", note:"Christmas and New Year", source:"pulse",
        spark:[.3,.36,.3,.44,.4,.5,.56,.7,.85]},
       {label:"Documents checked", value:"118", delta:"1 to fix", tone:"up", note:"vouchers, tickets and invoices", source:"pulse",
        spark:[.5,.6,.5,.66,.6,.7,.66,.76,.84]}
     ],
     items:[
       {id:"o-gleeson", who:"Gleeson, Washington", at:"{in:4}", tag:["Held","warn"],
        title:"Travel pack held for one voucher",
        text:"Flights, hotel and insurance all match. Only the arrival transfer is wrong.",
        note:"Orla will send the pack the moment the corrected voucher lands.",
        action:{label:"Confirm", done:"Confirmed"}, sync:{inbox:"visit"}, source:"pulse"},
       {id:"o-murphy", who:"Atlas", at:"21:02", tag:["Priced","ok"],
        title:"Rome hotel compared across four bedbanks",
        text:"Hotel Artemide, Via Nazionale: Hotelbeds €690, WebBeds €735, RateHawk €810, Expedia TAAP €895.",
        note:"€205 between the cheapest and the dearest. The proposal uses Hotelbeds.", source:"bedbanks"},
       {id:"o-sicily", who:"Solo Travel", at:"{in:3} 14:00", tag:["Booked","ok"],
        title:"Sicily group briefing is set",
        text:"Róisín, Pádraig and Tomás run through the May departure with you. Twelve of sixteen places are sold.",
        source:"calendar"},
       {id:"o-tickets", who:"Ticketing", at:"Yesterday", tag:["Issued","ok"],
        title:"Fourteen e-tickets issued",
        text:"Ciarán issued every ticket due before the Christmas break. Each one matches its booking.",
        source:"pulse"}
     ]}
  ],

  /* who = a person key in calendarData.js (CAL_PEOPLE). state: in | free | out | stretched */
  team: {
    summary: "13 of 16 in. Four working from home.",
    people: [
      {who:"deirdre", state:"stretched", note:"Covering Christmas rotas and the Gleeson fix."},
      {who:"orla", state:"in", note:"Holding the Gleeson pack for the new voucher."},
      {who:"niamh", state:"in", note:"Murphy proposal ready to send."},
      {who:"roisin", state:"free", note:"Free {in:1} afternoon for Sicily."}
    ]
  },

  /* Agents overnight: id = an agent in AGENT_DEFS (data.js), mins = work it saved */
  agents: [
    {id:"ops", did:"Checked 118 vouchers, tickets and invoices against Vertical. Held the Gleeson pack for one wrong voucher.", mins:60},
    {id:"stock", did:"Compared the Murphys' Rome hotel across four bedbanks and built the full itinerary.", mins:180},
    {id:"credit", did:"Matched yesterday's payments in Vertical and lined up the Sicily supplier deposit.", mins:25},
    {id:"visits", did:"Drafted follow-ups on three quotes with no reply after 48 hours. None sent.", mins:20}
  ],

  clear: ["backups", "supplier payments", "VAT", "bonding cover", "every connection"],

  /* The voice note. Written for the ear: numbers the way people say them.
     target = a needs id, an area id, or headline | coming | agents | clear.
     {coming} is spoken from the calendar. Lines for needs already handled are skipped. */
  voice: {
    lang: ["en-IE", "en-GB", "en-AU", "en-US"],
    rate: 1,
    script: [
      {target:"headline", text:"Good morning {owner}. Here's your brief for {today}. Two things need you before lunch: the Gleeson transfer voucher, and the Murphy proposal."},
      {target:"gleeson", text:"First, the Gleesons. They fly to Washington {in:4}. The supplier's transfer voucher names Wyndham Garden Washington North, but they're booked at the Wyndham Garden in Hyattsville. Verity caught it and held the travel pack. A correction is drafted and waiting on you."},
      {target:"murphy", text:"Second, the Murphys. Italy and a cruise in June. Seven thousand two hundred euro, six thousand cost, so twelve hundred profit, and three hundred under their budget. Niamh wants to send it today."},
      {target:"sicily", text:"Then Sicily. There are four places left on the May departure, and the hotel releases unsold rooms {in:2}. Margaret Hayes in Galway is asking about it."},
      {target:"inbox", text:"Your inbox. Seventy-one emails overnight, and six are worth your time. The wrong Gleeson voucher, Michael Murphy asking about Italy, and the Sicily release date. MSC is holding the Murphys' cabin. The rest is filed."},
      {target:"messages", text:"On messages. Margaret Hayes left a voicemail about Sicily with no single supplement. Mary Gleeson wants to know when the pack is coming. And Darragh says the Albania post passed thirty-eight thousand views."},
      {target:"money", text:"On money. Nine thousand eight hundred came in overnight across five bookings. Payments are up six percent on a normal December. The Sicily deposit to the supplier is due {in:2} if we keep the places."},
      {target:"customers", text:"On customers. Best December for enquiries in three years, mostly Albania. Six Albania bookings so far, close to four thousand in profit. Sarah Brennan is due her September holiday, and Compass suggests Albania or Puglia."},
      {target:"operations", text:"On bookings. Twenty-three departures in the next two weeks. Every document was checked overnight, and the Gleeson voucher was the only one wrong."},
      {target:"coming", text:"{coming}"},
      {target:"agents", text:"While you slept, the agents put in about four and a half hours of work. A full Italy itinerary priced across four bedbanks, a hundred and eighteen documents checked, payments matched, and three follow-ups drafted."},
      {target:"clear", text:"Everything else checked out: backups, supplier payments, VAT, bonding and every connection. That's you sorted, {owner}."}
    ]
  }
};
