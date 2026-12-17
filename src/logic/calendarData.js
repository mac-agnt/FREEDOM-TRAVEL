/* Seed data for Work › Calendar. Re-skin per client like data.js.
   Days are relative, so the demo always opens on a full week:
   - series: repeat on ISO weekdays (1 = Monday ... 7 = Sunday)
   - events: day = days from this week's Monday (negative = earlier weeks)
   - tasks: due = days from today */

export const CAL_PEOPLE = {
  me:       {name:"Ciara Mooney", initials:"CM", tint:"var(--accent)"},
  deirdre:  {name:"Deirdre Walsh", initials:"DW", tint:"#9fd6f0"},
  niamh:    {name:"Niamh Kelly", initials:"NK", tint:"#c8b4f0"},
  orla:     {name:"Orla Quinn", initials:"OQ", tint:"#e6c78a"},
  conor:    {name:"Conor Byrne", initials:"CB", tint:"#a8e0c0"},
  aisling:  {name:"Aisling Doyle", initials:"AD", tint:"#f0c48a"},
  roisin:   {name:"Róisín Gallagher", initials:"RG", tint:"#e2a08c"},
  meabh:    {name:"Méabh Kavanagh", initials:"MK", tint:"#8fa6ff"},
  darragh:  {name:"Darragh Nolan", initials:"DN", tint:"#f07a9d"},
  eoin:     {name:"Eoin Fitzgerald", initials:"EF", tint:"#6ad0f0"},
  sinead:   {name:"Sinéad Lynch", initials:"SL", tint:"#5fe0a8"},
  padraig:  {name:"Pádraig Healy", initials:"PH", tint:"#d9b27a"},
  ciaran:   {name:"Ciarán McCarthy", initials:"CM", tint:"#b4c8f0"},
  clodagh:  {name:"Clodagh Ryan", initials:"CR", tint:"#f0b4c8"},
  fiona:    {name:"Fiona Moran", initials:"FM", tint:"#c0e08c"},
  tomas:    {name:"Tomás Kinsella", initials:"TK", tint:"#e0c0a8"},
  michael:  {name:"Michael Murphy", initials:"MM", tint:"#9fb4ff"},
  sarah:    {name:"Sarah Brennan", initials:"SB", tint:"#f0a0b4"},
  margaret: {name:"Margaret Hayes", initials:"MH", tint:"#b4e0d0"}
};

/* kind: meeting | call | routine (an agent runs it) | focus (time blocked for work) */
export const CAL_SERIES = [
  {id:"s-brief", title:"Morning brief", kind:"routine", days:[1,2,3,4,5], start:"07:00", end:"07:30",
   agent:"Helios", note:"Reads Vertical, Outlook, WhatsApp and the supplier inboxes overnight and posts what needs Ciara to Home."},
  {id:"s-docs", title:"Departure document check", kind:"routine", days:[1,2,3,4,5], start:"07:30", end:"08:00",
   agent:"Verity", note:"Checks every voucher, ticket and invoice for departures in the next 14 days against the booking in Vertical."},
  {id:"s-huddle", title:"Team huddle", kind:"meeting", days:[1,3,5], start:"09:15", end:"09:35",
   who:["me","deirdre","niamh","roisin"], place:"Teams"},
  {id:"s-followup", title:"Quote follow-ups", kind:"routine", days:[1,2,3,4,5], start:"10:00", end:"10:20",
   agent:"Echo", note:"Finds quotes with no reply after 48 hours and drafts a follow-up for the consultant who sent them."},
  {id:"s-payments", title:"Deposits and balances due", kind:"routine", days:[1,2,3,4,5], start:"11:00", end:"11:20",
   agent:"Ledger", note:"Lists balances due in the next 21 days and supplier deadlines, and matches yesterday's payments in Vertical."},
  {id:"s-supplier-tue", title:"Supplier calls", kind:"call", days:[2], start:"14:00", end:"16:00",
   who:["me","niamh","conor"], meet:true},
  {id:"s-supplier-thu", title:"Supplier calls", kind:"call", days:[4], start:"14:30", end:"16:00",
   who:["me","deirdre"], meet:true},
  {id:"s-marketing", title:"Marketing calendar", kind:"meeting", days:[3], start:"12:00", end:"12:45",
   who:["me","darragh","roisin"], place:"Teams"},
  {id:"s-social", title:"Campaign results", kind:"routine", days:[5], start:"09:00", end:"09:30",
   agent:"Muse", note:"Counts the week's enquiries and bookings by campaign and posts the gross profit each one brought in."},
  {id:"s-where", title:"Where next suggestions", kind:"routine", days:[2,4], start:"08:00", end:"08:30",
   agent:"Compass", note:"Picks repeat customers due a holiday and suggests where they might like next, from their past bookings."}
];

export const CAL_EVENTS = [
  {day:-4, title:"Hotelbeds account review", kind:"call", start:"11:00", end:"11:45", who:["me","niamh"], meet:true},
  {day:-3, title:"Solo Travel 2027 brochure sign-off", kind:"meeting", start:"14:00", end:"15:30", who:["me","roisin","darragh"], place:"Office"},
  {day:-1, title:"Albania campaign planning", kind:"focus", start:"10:00", end:"11:30", who:["me","darragh"]},
  {day:0, title:"Consultation, Michael and Elaine Murphy", kind:"meeting", start:"10:30", end:"11:30", who:["me","niamh","michael"], place:"Office"},
  {day:0, title:"MSC Cruises call", kind:"call", start:"15:00", end:"15:30", who:["conor","niamh"], meet:true},
  {day:1, title:"Consultation, Sarah Brennan", kind:"call", start:"12:30", end:"13:00", who:["aisling","sarah"], meet:true},
  {day:1, title:"Gleeson transfer voucher with supplier", kind:"call", start:"16:15", end:"16:30", who:["orla","sinead"], meet:true},
  {day:2, title:"Murphy proposal review", kind:"meeting", start:"10:00", end:"10:45", who:["me","niamh","meabh"], place:"Office"},
  {day:2, title:"Call Margaret Hayes about Sicily", kind:"call", start:"15:30", end:"15:50", who:["fiona","margaret"]},
  {day:3, title:"Gleeson departure check", kind:"meeting", start:"11:30", end:"12:00", who:["me","orla","sinead"], place:"Teams"},
  {day:3, title:"Solo Travel Sicily group briefing", kind:"meeting", start:"14:00", end:"15:00", who:["me","roisin","padraig","tomas"], place:"Teams"},
  {day:4, title:"Vertical month-end", kind:"focus", start:"14:00", end:"16:30", who:["me","meabh","deirdre"], place:"Office"},
  {day:4, title:"Christmas cover rota", kind:"call", start:"16:45", end:"17:15", who:["me","deirdre"], meet:true},
  {day:7, title:"Gleesons fly to Washington", kind:"focus", start:"09:00", end:"09:30", who:["orla","sinead"]},
  {day:8, title:"Murphy deposit due", kind:"focus", start:"10:00", end:"10:30", who:["niamh","meabh"]},
  {day:10, title:"January sale content review", kind:"meeting", start:"11:00", end:"12:00", who:["me","darragh","eoin"], place:"Office"},
  {day:11, title:"WebBeds rate review", kind:"call", start:"10:00", end:"10:45", who:["me","niamh","sinead"], meet:true}
];

/* All-day checklists on the given weekdays. The first one is already ticked on past days. */
export const CAL_CHECKLISTS = [
  {title:"Departures in the next 7 days", days:[1,3,5]},
  {title:"Balances due this week", days:[1,3,5]},
  {title:"Unanswered quotes over 48 hours", days:[1,3,5]}
];

/* Up next. leverage: 1 to 5, how much finishing it moves the business. mins: how long it takes. */
export const CAL_TASKS = [
  {title:"Get the corrected Gleeson transfer voucher", due:0, leverage:5, priority:"High", mins:20},
  {title:"Approve the Murphy proposal, €7,200", due:0, leverage:5, priority:"High", mins:30},
  {title:"Reply to Margaret Hayes about Sicily", due:0, leverage:4, priority:"High", mins:15},
  {title:"Send Sarah Brennan the Albania and Puglia ideas", due:1, leverage:4, priority:"Medium", mins:30},
  {title:"Chase three quotes with no reply", due:-1, leverage:4, priority:"High", mins:20},
  {title:"Sign off the Albania campaign follow-up audience", due:1, leverage:3, priority:"Medium", mins:20},
  {title:"Confirm Sicily May places with the supplier", due:2, leverage:4, priority:"Medium", mins:30},
  {title:"Vertical month-end reconciliation", due:2, leverage:4, priority:"Medium", mins:90},
  {title:"Review profit by brand for November", due:3, leverage:3, priority:"Medium", mins:45},
  {title:"Christmas opening hours on the website", due:-2, leverage:2, priority:"Low", mins:15},
  {title:"Agree the 2027 Hotelbeds terms", due:5, leverage:3, priority:"Medium", mins:45},
  {title:"Update the honeymoon enquiry form", due:8, leverage:2, priority:"Low", mins:30}
];
