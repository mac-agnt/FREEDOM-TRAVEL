/* System: the automations the agents run, and the connections the workspace
   reads from. Everything runs inside the demo: automations prepare drafts and
   tasks, connections are simulated with fictional data. Nothing reaches a
   customer or a supplier. */
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Btn, Card, Chip, Drawer, Menu, PageHead, type Tone } from "../../components/ui";
import AgentFace from "../../components/AgentFace";
import BrandLogo from "../../components/BrandLogo";
import { markOf } from "../../components/brandMarks";
import { AgentSteps } from "../../components/agent";
import { A, audit, get, go, inBrand, toast, useTravel, type TState } from "../store";
import { CRUISES, PROPERTIES, staffName } from "../catalog";
import { Glyph, Notice } from "../kit";
import { cls, eur, fmtDate, rel, todayISO } from "../util";
import type { Automation } from "../types";
import "./growth.css";

/* ── agent looks ───────────────────────────────────────────────────────── */
/** The travel agents' faces, matched to AGENT_DEFS (logic/data.js) and the org chart. */
export const LOOK: Record<string, { shape: string; tint: string }> = {
  Helios: { shape: "wide-eyed", tint: "#1f2a10" },
  Atlas: { shape: "control-cube", tint: "#16241f" },
  Verity: { shape: "shield", tint: "#241b2e" },
  Echo: { shape: "low-dome", tint: "#2b1b1e" },
  Ledger: { shape: "executive-capsule", tint: "#2a2118" },
  Compass: { shape: "offset-pebble", tint: "#10282a" },
  Muse: { shape: "glass-visor", tint: "#1b2430" },
  "Business Analyst": { shape: "precision-brow", tint: "#191c1f" },
};

export function Face({ name, state = "idle", size = 28, hero }: { name: string; state?: string; size?: number; hero?: boolean }) {
  const l = LOOK[name] || LOOK.Helios;
  return <AgentFace shape={l.shape} tint={l.tint} state={state} size={size} look={hero ? "hero" : "flat"} greet={false} />;
}

const DOTS = "M5 12h.01M12 12h.01M19 12h.01";

/* ══ Automations ═════════════════════════════════════════════════════════ */

const STEPS: Record<string, string[]> = {
  "au-assign": ["Reading new enquiries", "Matching destination to specialism", "Checking each consultant's workload", "Posting the assignments in Teams"],
  "au-followup": ["Finding quotes with no reply", "Reading each proposal and its notes", "Drafting a personal follow-up", "Parking drafts for the consultant"],
  "au-balance": ["Reading balances due in Vertical", "Checking what has been paid", "Drafting reminders with the amount", "Parking reminders for Méabh"],
  "au-invoice": ["Reading the accounts inbox", "Matching invoices to bookings", "Comparing amounts line by line", "Flagging any difference"],
  "au-docs": ["Finding departures in the window", "Reading vouchers and tickets", "Comparing every field with the booking", "Holding any pack that differs"],
  "au-pack": ["Finding bookings whose documents passed", "Assembling the branded pack", "Adding the itinerary and contacts", "Holding packs for release"],
  "au-feedback": ["Finding customers home this week", "Choosing the right questions", "Queuing the feedback form", "Noting it on each record"],
  "au-repeat": ["Reading each customer's usual month", "Checking who is due a holiday", "Matching a where-next idea", "Telling their consultant"],
};

const WHERE: Record<string, { label: string; page: string; focus?: Record<string, string> }> = {
  "au-assign": { label: "Open new enquiries", page: "Enquiries" },
  "au-followup": { label: "Open quotes to follow up", page: "Quotes", focus: { filter: "followup" } },
  "au-balance": { label: "Open balances due", page: "Payments", focus: { filter: "due" } },
  "au-invoice": { label: "Open payments", page: "Payments" },
  "au-docs": { label: "Open document checking", page: "Documents" },
  "au-pack": { label: "Open departures", page: "Departures" },
  "au-feedback": { label: "Open travellers", page: "Travellers" },
  "au-repeat": { label: "Open travellers", page: "Travellers" },
};

export function Automations() {
  const s = useTravel();
  const on = s.automations.filter((a) => a.on).length;
  const runs = s.automations.reduce((n, a) => n + a.runs, 0);
  return (
    <div className="ui-page">
      <PageHead title="Automations" sub={`${on} of ${s.automations.length} running · ${runs.toLocaleString("en-IE")} runs so far · each one prepares work for a person to approve`} />
      <Notice tone="info" title="Automations run inside this demo only">
        They prepare drafts and tasks; nothing is sent to customers or suppliers.
      </Notice>
      <div className="gr-autos">
        {s.automations.map((a, i) => (
          <AutoRow key={a.id} a={a} i={i} />
        ))}
      </div>
    </div>
  );
}

function AutoRow({ a, i }: { a: Automation; i: number }) {
  const [at, setAt] = useState(-1);
  const [result, setResult] = useState("");
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const steps = STEPS[a.id] || ["Reading the records", "Doing the work", "Writing it down"];
  const running = at >= 0;
  const run = () => {
    if (!a.on) return toast("Turn it on first", "warn");
    if (running) return;
    setResult("");
    setAt(0);
    const gap = 1200 / steps.length;
    steps.forEach((_, k) => timers.current.push(window.setTimeout(() => setAt(k), k * gap)));
    timers.current.push(
      window.setTimeout(() => {
        A.runAuto(a.id);
        const last = get().audit[0]?.text || "";
        setResult(last.startsWith(a.name + ": ") ? last.slice(a.name.length + 2) : last);
        setAt(-1);
      }, 1200 + 120),
    );
  };
  const where = WHERE[a.id];
  const state = running ? "working" : a.on ? "waiting" : "idle";
  return (
    <Card className={cls("gr-auto", !a.on && "is-off")} style={{ "--i": i } as CSSProperties}>
      <div className="gr-auto-grid">
        <div className="gr-auto-who">
          <Face name={a.agent} state={state} size={36} />
          <small>{a.agent}</small>
        </div>
        <div className="gr-auto-main">
          <div className="gr-auto-top">
            <h3>{a.name}</h3>
            <Chip tone={a.on ? "ok" : "neutral"} dot>{a.on ? "On" : "Off"}</Chip>
          </div>
          <p className="gr-auto-rule">
            <span>When</span> {a.trigger.charAt(0).toLowerCase() + a.trigger.slice(1)}
            <span>then</span> {a.action.charAt(0).toLowerCase() + a.action.slice(1)}
          </p>
          <div className="gr-auto-meta">
            <label className="gr-select">
              <span className="tv-dim">Setting</span>
              <select value={a.setting} onChange={(e) => A.setAuto(a.id, e.target.value)} aria-label={`Setting for ${a.name}`}>
                {a.options.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </label>
            <span className="tv-dim">{a.runs.toLocaleString("en-IE")} runs</span>
            <span className="tv-dim">{a.last ? "Last run " + rel(a.last, todayISO()) : "Not run yet"}</span>
          </div>
          {running && <AgentSteps steps={steps} at={at} className="gr-auto-steps" />}
          {!running && result && (
            <div className="gr-auto-result" role="status">
              <Face name={a.agent} state="complete" size={20} />
              <span>{result}</span>
              {where && (
                <button type="button" className="tv-link" onClick={() => go(where.page, where.focus || {})}>
                  {where.label}
                </button>
              )}
            </div>
          )}
        </div>
        <div className="gr-auto-end">
          <button type="button" role="switch" aria-checked={a.on} aria-label={`${a.name} ${a.on ? "on" : "off"}`} className={cls("gr-switch", a.on && "is-on")} onClick={() => { A.toggleAuto(a.id); toast(`${a.name} turned ${a.on ? "off" : "on"}`); }}>
            <i />
          </button>
          <Btn size="sm" variant="primary" onClick={run} disabled={running}>
            {running ? "Running" : "Run now"}
          </Btn>
          {where && (
            <Menu
              label={"More for " + a.name}
              align="end"
              trigger={(o, toggle) => (
                <button type="button" className="tv-more" aria-label={"More for " + a.name} aria-expanded={o} onClick={toggle}>
                  <Glyph d={DOTS} />
                </button>
              )}
              items={[{ label: where.label, onSelect: () => go(where.page, where.focus || {}) }]}
            />
          )}
        </div>
      </div>
    </Card>
  );
}

/* ══ Integrations ════════════════════════════════════════════════════════ */

type Status = "demo" | "proposed";
type Conn = {
  id: string;
  name: string;
  tool?: string; // BrandLogo id when a mark is on file
  kind: string;
  holds: string;
  direction: string;
  status: Status;
  last: string;
  map: [string, string, "in" | "out" | "both"][];
  match?: string; // supplier name on booking items
};

const KINDS = ["System of record", "Communication", "Cruise content", "Airlines", "Bedbanks", "Cruise lines", "Rail and transfers"];

const CONNS: Conn[] = [
  {
    id: "vertical", name: "Vertical", tool: "vertical", kind: "System of record", status: "demo", last: "08:14",
    holds: "Bookings, customer accounts, supplier payments and the ledger. It stays the system of record.",
    direction: "Read and write (illustrated): Pulse reads and posts bookings in this demo",
    map: [["Booking reference", "Booking ref and Vertical ref", "both"], ["Passengers", "Booking passengers", "both"], ["Supplier references", "Booking items, one per supplier", "both"], ["Customer payments", "Payments: deposits and balances", "in"], ["Supplier payments", "Payments: supplier", "in"], ["Customer account", "Traveller record", "in"], ["Consultant", "Booking consultant", "in"]],
  },
  {
    id: "outlook", name: "Outlook", tool: "outlook", kind: "Communication", status: "demo", last: "08:02",
    holds: "Shared and consultant inboxes, where most enquiries and supplier documents arrive.",
    direction: "Read (illustrated): enquiries and attachments come in",
    map: [["Sender and signature", "Traveller name, email and phone", "in"], ["Subject and body", "Enquiry requirements and log", "in"], ["Attachments", "Documents for Verity to check", "in"], ["Thread", "Enquiry log", "in"]],
  },
  {
    id: "teams", name: "Microsoft Teams", tool: "teams", kind: "Communication", status: "demo", last: "07:55",
    holds: "Team channels where assignments and handovers are posted.",
    direction: "Write (illustrated): assignment notes go out",
    map: [["Channel post", "Assignment and handover notes", "out"], ["Mention", "Task owner", "out"]],
  },
  {
    id: "whatsapp", name: "WhatsApp Business", tool: "whatsapp", kind: "Communication", status: "demo", last: "Yesterday 18:20",
    holds: "Customer conversations, usually close to departure.",
    direction: "Read (illustrated): messages are saved to the traveller",
    map: [["Message", "Traveller communications", "in"], ["Phone number", "Traveller phone", "in"], ["Opt-in", "WhatsApp consent", "in"]],
  },
  {
    id: "widgety", name: "Widgety", tool: "widgety", kind: "Cruise content", status: "proposed", last: "",
    holds: "Ship, deck and itinerary content, kept separate from price and availability.",
    direction: "Read (proposed): content only",
    map: [["Ship and deck plans", "Cruise content", "in"], ["Itinerary and ports", "Cruise ports", "in"], ["Images", "Proposal photos", "in"]],
  },
  {
    id: "aerlingus", name: "Aer Lingus", kind: "Airlines", status: "demo", last: "07:40", match: "Aer Lingus",
    holds: "Fares, schedules and e-tickets used on itineraries.",
    direction: "Read (illustrated): fares and tickets, booked through the portal",
    map: [["Flight number and times", "Flight component", "in"], ["PNR", "Booking item reference", "in"], ["E-ticket", "Documents: e-ticket", "in"]],
  },
  {
    id: "ryanair", name: "Ryanair", kind: "Airlines", status: "demo", last: "Yesterday 16:05", match: "Ryanair",
    holds: "Short-haul fares and booking confirmations.",
    direction: "Read (illustrated): confirmations, booked through the website",
    map: [["Flight number and times", "Flight component", "in"], ["Booking reference", "Booking item reference", "in"]],
  },
  {
    id: "emirates", name: "Emirates", kind: "Airlines", status: "demo", last: "Mon 11:30", match: "Emirates",
    holds: "Long-haul fares for worldwide and honeymoon itineraries.",
    direction: "Read (illustrated): fares and tickets, booked through the portal",
    map: [["Flight number and times", "Flight component", "in"], ["PNR", "Booking item reference", "in"], ["E-ticket", "Documents: e-ticket", "in"]],
  },
  ...(["Hotelbeds", "WebBeds", "RateHawk", "Expedia TAAP"] as const).map((n): Conn => ({
    id: n.toLowerCase().replace(/\s+/g, ""), name: n, tool: n === "Expedia TAAP" ? "expediataap" : n.toLowerCase(), kind: "Bedbanks", status: "proposed", last: "", match: n,
    holds: "Accommodation rates, room types, board and cancellation terms.",
    direction: "Read (proposed): rates to compare; booking stays a person's decision",
    map: [["Property and room", "Offer: property and room", "in"], ["Board and cancellation", "Offer: board and terms", "in"], ["Net rate", "Offer: net", "in"], ["Booking reference", "Booking item reference", "in"], ["Voucher", "Documents: hotel voucher", "in"]],
  })),
  {
    id: "msc", name: "MSC Cruises", tool: "msccruises", kind: "Cruise lines", status: "proposed", last: "", match: "MSC Cruises",
    holds: "Sailings, cabin grades and prices per person.",
    direction: "Read (proposed): sailings and cabins",
    map: [["Sailing", "Cruise", "in"], ["Cabin grade and price", "Cruise cabins", "in"], ["Booking number", "Booking item reference", "in"]],
  },
  {
    id: "royalcaribbean", name: "Royal Caribbean", kind: "Cruise lines", status: "proposed", last: "", match: "Royal Caribbean",
    holds: "Sailings, cabin grades and prices per person.",
    direction: "Read (proposed): sailings and cabins",
    map: [["Sailing", "Cruise", "in"], ["Cabin grade and price", "Cruise cabins", "in"], ["Booking number", "Booking item reference", "in"]],
  },
  {
    id: "celebrity", name: "Celebrity Cruises", kind: "Cruise lines", status: "proposed", last: "", match: "Celebrity",
    holds: "Sailings, cabin grades and prices per person.",
    direction: "Read (proposed): sailings and cabins",
    map: [["Sailing", "Cruise", "in"], ["Cabin grade and price", "Cruise cabins", "in"], ["Booking number", "Booking item reference", "in"]],
  },
  {
    id: "trenitalia", name: "Trenitalia", kind: "Rail and transfers", status: "proposed", last: "", match: "Trenitalia",
    holds: "Italian rail timetables and fares, Frecciarossa included.",
    direction: "Read (proposed): times and fares",
    map: [["Train and times", "Rail component", "in"], ["Class and fare", "Rail component cost", "in"], ["PNR", "Booking item reference", "in"]],
  },
  {
    id: "hoppa", name: "Hoppa", kind: "Rail and transfers", status: "proposed", last: "", match: "Hoppa",
    holds: "Airport and port transfers with vouchers.",
    direction: "Read (proposed): transfer prices and vouchers",
    map: [["Pick-up and drop-off", "Transfer component", "in"], ["Vehicle", "Transfer detail", "in"], ["Voucher", "Documents: transfer voucher", "in"]],
  },
];

const STATUS_LABEL: Record<Status, string> = { demo: "Demo connection", proposed: "Proposed" };
const STATUS_TONE: Record<Status, Tone> = { demo: "info", proposed: "neutral" };

function Logo({ c, size = 36 }: { c: Conn; size?: number }) {
  const m = c.tool ? markOf(c.tool) : undefined;
  if (m)
    return (
      <span className="gr-logo" style={{ width: size, height: size, background: m.tile }}>
        <BrandLogo tool={c.tool as string} size={size} />
      </span>
    );
  return (
    <span className="gr-logo is-word" style={{ width: size, height: size }} aria-hidden="true">
      {c.name.split(" ")[0]}
    </span>
  );
}

const SYNC_STEPS = ["Opening the demo connection", "Reading sample records", "Matching them to Pulse records", "Writing the sync log"];

export function Integrations() {
  const s = useTravel();
  const [last, setLast] = useState<Record<string, string>>({});
  const [syncing, setSyncing] = useState<Record<string, number>>({});
  const [open, setOpen] = useState<Conn | null>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const demo = CONNS.filter((c) => c.status === "demo").length;
  const sync = (c: Conn) => {
    if (syncing[c.id] !== undefined) return;
    SYNC_STEPS.forEach((_, k) => timers.current.push(window.setTimeout(() => setSyncing((x) => ({ ...x, [c.id]: k })), k * 300)));
    timers.current.push(
      window.setTimeout(() => {
        const t = new Date().toTimeString().slice(0, 5);
        setSyncing((x) => {
          const n = { ...x };
          delete n[c.id];
          return n;
        });
        setLast((x) => ({ ...x, [c.id]: "Today " + t }));
        audit(`Simulated sync with ${c.name}: ${samples(c, s).rows.length} sample records matched`, c.id, "Helios");
        toast(`${c.name} synced. This is simulated with fictional data; nothing left the demo.`);
      }, SYNC_STEPS.length * 300 + 200),
    );
  };

  return (
    <div className="ui-page">
      <PageHead title="Integrations" sub={`${CONNS.length} connections · ${demo} demo connections · ${CONNS.length - demo} proposed · Vertical stays the system of record`} />
      <Notice tone="warn" title="Connections here are simulated with fictional data">
        No live pricing, availability, two-way sync or automatic booking is claimed; each would need the supplier's agreement and API access.
      </Notice>
      {KINDS.map((k) => {
        const list = CONNS.filter((c) => c.kind === k);
        if (!list.length) return null;
        return (
          <section key={k} className="gr-kind">
            <h2 className="gr-kind-h">
              {k}
              <span>{list.length}</span>
            </h2>
            <Card pad={false}>
              {list.map((c) => {
                const at = syncing[c.id];
                const lastText = last[c.id] || (c.last ? (/^\d/.test(c.last) ? "Today " + c.last : c.last) : "");
                return (
                  <div key={c.id} className="gr-conn">
                    <button type="button" className="gr-conn-main" onClick={() => setOpen(c)}>
                      <Logo c={c} />
                      <span className="gr-conn-text">
                        <b>{c.name}</b>
                        <small>{c.holds}</small>
                      </span>
                    </button>
                    <span className="gr-conn-dir">{c.direction}</span>
                    <span className="gr-conn-state">
                      <Chip tone={STATUS_TONE[c.status]} dot>{STATUS_LABEL[c.status]}</Chip>
                      <span className="gr-conn-sub">{at !== undefined ? <AgentSteps steps={SYNC_STEPS} at={at} solo /> : c.status === "demo" ? `Last activity ${lastText}` : "Not connected, on the roadmap"}</span>
                    </span>
                    <span className="gr-conn-act">
                      {c.status === "demo" ? (
                        <Btn size="sm" variant="primary" onClick={() => sync(c)} disabled={at !== undefined}>
                          {at !== undefined ? "Syncing" : "Sync now"}
                        </Btn>
                      ) : (
                        <Btn size="sm" onClick={() => setOpen(c)}>See the plan</Btn>
                      )}
                    </span>
                  </div>
                );
              })}
            </Card>
          </section>
        );
      })}
      <ConnDrawer c={open} s={s} onClose={() => setOpen(null)} lastText={open ? last[open.id] || open.last : ""} onSync={() => open && sync(open)} />
    </div>
  );
}

/* Sample records a connection holds, read from the demo's own data. */
function samples(c: Conn, s: TState): { cols: string[]; rows: string[][] } {
  const f = inBrand(s);
  const bookings = s.bookings.filter(f);
  if (c.id === "vertical")
    return {
      cols: ["Vertical ref", "Booking", "Passengers", "Supplier refs", "Paid in"],
      rows: bookings.slice(0, 6).map((b) => [
        b.verticalRef,
        `${b.ref}, ${b.dest}`,
        b.paxNames.join(", "),
        b.items.map((x) => x.ref).slice(0, 2).join(", "),
        eur(s.payments.filter((p) => p.bookingId === b.id && (p.kind === "deposit" || p.kind === "balance") && p.paid).reduce((n, p) => n + p.amount, 0)),
      ]),
    };
  if (c.id === "outlook")
    return {
      cols: ["Enquiry", "From", "About", "Arrived"],
      rows: s.enquiries.filter(f).filter((e) => e.source === "Email").slice(0, 6).map((e) => [e.ref, s.travellers.find((t) => t.id === e.travellerId)?.name || "", e.destination, fmtDate(e.created)]),
    };
  if (c.id === "teams")
    return { cols: ["Posted by", "Note", "When"], rows: s.audit.slice(0, 6).map((a) => [a.by, a.text, a.at.replace("T", " ")]) };
  if (c.id === "whatsapp") {
    const rows = s.travellers.filter(f).flatMap((t) => t.comms.filter((m) => m.channel === "WhatsApp").map((m) => [t.name, m.text, fmtDate(m.date)]));
    const enq = s.enquiries.filter(f).filter((e) => e.source === "WhatsApp").map((e) => [s.travellers.find((t) => t.id === e.travellerId)?.name || "", `Enquiry ${e.ref}: ${e.destination}`, fmtDate(e.created)]);
    return { cols: ["Traveller", "Message", "Date"], rows: [...rows, ...enq].slice(0, 6) };
  }
  if (c.id === "widgety") return { cols: ["Ship", "Sailing", "Nights"], rows: CRUISES.slice(0, 6).map((x) => [x.ship, x.name, String(x.nights)]) };
  if (c.kind === "Bedbanks") {
    const offers = PROPERTIES.flatMap((p) => p.offers.filter((o) => o.supplier === c.name).map((o) => [p.name, `${o.room}, ${o.board.toLowerCase()}`, o.cancel, eur(o.net)]));
    return { cols: ["Property", "Room and board", "Cancellation", "Net (demo)"], rows: offers.slice(0, 6) };
  }
  if (c.id === "trenitalia") {
    const rows = s.itineraries.flatMap((it) => it.components.filter((x) => x.kind === "rail").map((x) => [x.title, it.name, fmtDate(x.start)]));
    return { cols: ["Train", "Itinerary", "Date"], rows: rows.slice(0, 6) };
  }
  const items = bookings.flatMap((b) => b.items.filter((x) => c.match && x.supplier.includes(c.match)).map((x) => [x.ref, x.title, b.ref, fmtDate(x.date)]));
  const comps = s.itineraries.flatMap((it) => it.components.filter((x) => c.match && x.supplier.includes(c.match)).map((x) => [x.ref || "To confirm", x.title, it.name, fmtDate(x.start)]));
  return { cols: ["Reference", "Item", "Booking or itinerary", "Date"], rows: [...items, ...comps].slice(0, 6) };
}

function ConnDrawer({ c, s, onClose, lastText, onSync }: { c: Conn | null; s: TState; onClose: () => void; lastText: string; onSync: () => void }) {
  if (!c) return null;
  const sm = samples(c, s);
  return (
    <Drawer
      open={!!c}
      onClose={onClose}
      title={c.name}
      sub={`${c.kind} · ${STATUS_LABEL[c.status]}`}
      width={640}
      actions={c.status === "demo" ? <Btn variant="primary" onClick={onSync}>Sync now</Btn> : undefined}
    >
      <div className="gr-conn-hero">
        <Logo c={c} size={52} />
        <div>
          <p className="gr-prose">{c.holds}</p>
          <div className="tv-row">
            <Chip tone={STATUS_TONE[c.status]} dot>{STATUS_LABEL[c.status]}</Chip>
            <span className="tv-dim">{c.direction}</span>
          </div>
        </div>
      </div>
      {c.status === "demo" ? (
        <Notice tone="info" title={lastText ? `Last activity ${/^\d/.test(lastText) ? "today at " + lastText : lastText.toLowerCase()}` : "Simulated"}>
          {c.id === "vertical"
            ? "Vertical stays the system of record. In this demo Pulse reads bookings from it and posts new bookings back as drafts, with fictional data."
            : "This connection is simulated with fictional data so the workflow can be shown. Nothing is read from or written to the real service."}
        </Notice>
      ) : (
        <Notice tone="warn" title="Proposed, not connected">
          Shown as roadmap. It would need {c.name}'s agreement and API access before anything is read; booking would stay a person's decision.
        </Notice>
      )}
      <h4 className="tv-h4">Field mapping</h4>
      <div className="gr-map" role="table" aria-label={`${c.name} field mapping`}>
        <div className="gr-map-row is-head" role="row">
          <span role="columnheader">In {c.name}</span>
          <span role="columnheader" />
          <span role="columnheader">In Pulse</span>
        </div>
        {c.map.map(([a, b, d]) => (
          <div key={a} className="gr-map-row" role="row">
            <span role="cell">{a}</span>
            <span role="cell" className="gr-map-dir" aria-label={d === "both" ? "both ways" : d === "in" ? "into Pulse" : "out of Pulse"}>
              {d === "both" ? "⇄" : d === "in" ? "→" : "←"}
            </span>
            <span role="cell">{b}</span>
          </div>
        ))}
      </div>
      <h4 className="tv-h4">Sample records{c.status === "proposed" ? " it would hold" : ""}</h4>
      {sm.rows.length ? (
        <div className="gr-sample" style={{ "--cols": `repeat(${sm.cols.length}, minmax(0,1fr))` } as CSSProperties}>
          <div className="gr-sample-row is-head">
            {sm.cols.map((x) => (
              <span key={x}>{x}</span>
            ))}
          </div>
          {sm.rows.map((r, k) => (
            <div key={k} className="gr-sample-row">
              {r.map((x, j) => (
                <span key={j} title={x}>{x}</span>
              ))}
            </div>
          ))}
        </div>
      ) : (
        <p className="tv-dim">No sample records for this connection in the current brand view.</p>
      )}
      {c.id === "vertical" && (
        <p className="tv-faint gr-foot">Owner {staffName("meabh")} for payments, {staffName("deirdre")} for bookings. Fictional demonstration data.</p>
      )}
    </Drawer>
  );
}
