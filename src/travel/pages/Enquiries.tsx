/* Enquiries: the sales pipeline for both brands. A Kanban of the eight stages
   (drag a card or use its menu) and a sortable table of the same records.
   A card opens the enquiry: requirements, the activity log, reminders, and
   the step into the Holiday Builder. Walk-ins are captured here too. */
import { useEffect, useMemo, useRef, useState, type CSSProperties, type DragEvent, type KeyboardEvent } from "react";
import { Avatar, Btn, Card, Chip, Drawer, Empty, Menu, PageHead, Seg, SearchField } from "../../components/ui";
import { A, ME, STAGES, STAGE_LABEL, get, go, inBrand, set, toast, upd, useTravel } from "../store";
import { BRANDS, CONSULTANTS, GROUPS, staffName } from "../catalog";
import { DESTS, destByName } from "../seed";
import { BrandTag, Field, Glyph, KV, Notice, StageChip } from "../kit";
import { addDays, cls, eur, eurK, fmtDate, fmtRange, monthOf, rel, todayISO } from "../util";
import type { BrandId, Enquiry, GroupDeparture, Source, Stage, Traveller } from "../types";
import "./sales.css";

type View = "pipeline" | "table";
type SortKey = "ref" | "traveller" | "destination" | "stage" | "consultant" | "value" | "next" | "created";

/** The consultant role's own user. */
const MY_ID = "niamh";
const SOURCES: Source[] = ["Email", "Phone", "Walk-in", "Website", "Instagram", "Facebook", "WhatsApp", "Referral", "Holiday show"];
const CLOSED: Stage[] = ["booked", "lost"];

const paxLine = (e: Enquiry) =>
  `${e.adults} adult${e.adults === 1 ? "" : "s"}` + (e.children ? `, ${e.children} child${e.children === 1 ? "" : "ren"}` : "");
const isLate = (e: Enquiry, today: string) => !!e.nextDue && e.nextDue < today && !CLOSED.includes(e.stage);

/** The Solo Travel departure an enquiry is about, if any. */
function groupFor(e: Enquiry): GroupDeparture | undefined {
  if (e.brand !== "solo") return undefined;
  if (e.groupDepartureId) return GROUPS.find((g) => g.id === e.groupDepartureId || g.dates.some((d) => d.id === e.groupDepartureId));
  if (e.id === "enq-hayes") return GROUPS.find((g) => g.id === "sicily");
  return undefined;
}

export default function Enquiries() {
  const s = useTravel();
  const f = inBrand(s);
  const today = todayISO();
  const [view, setView] = useState<View>("pipeline");
  const [mine, setMine] = useState(s.focus.filter === "mine");
  const [unassigned, setUnassigned] = useState(s.focus.filter === "unassigned");
  const [source, setSource] = useState<string>("all");
  const [consultant, setConsultant] = useState("all");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState<string | null>(s.focus.enquiryId || null);
  const [walkIn, setWalkIn] = useState(false);
  const [hi, setHi] = useState<string | null>(null);
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "created", dir: -1 });

  // Navigation hands this page a record or a filter once; take it and clear it.
  useEffect(() => {
    const fo = s.focus;
    if (!fo.enquiryId && !fo.filter) return;
    if (fo.enquiryId) setOpenId(fo.enquiryId);
    if (fo.filter === "mine") {
      setMine(true);
      setUnassigned(false);
    }
    if (fo.filter === "unassigned") {
      setUnassigned(true);
      setMine(false);
    }
    set((x) => ({ focus: { ...x.focus, enquiryId: undefined, filter: undefined } }));
  }, [s.focus]);

  // A freshly captured walk-in: scroll it into view and let the highlight fade.
  useEffect(() => {
    if (!hi) return;
    const raf = window.requestAnimationFrame(() => {
      const el = document.getElementById((view === "pipeline" ? "sl-card-" : "sl-row-") + hi);
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el?.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "nearest", inline: "center" });
    });
    const t = window.setTimeout(() => setHi(null), 5200);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(t);
    };
  }, [hi, view]);

  const tById = useMemo(() => new Map(s.travellers.map((t) => [t.id, t])), [s.travellers]);
  const all = s.enquiries.filter(f);
  const list = all.filter((e) => {
    if (mine && e.consultant !== MY_ID) return false;
    if (unassigned && e.consultant) return false;
    if (source !== "all" && e.source !== source) return false;
    if (consultant !== "all" && e.consultant !== consultant) return false;
    if (q) {
      const hay = `${e.destination} ${e.region} ${tById.get(e.travellerId)?.name || ""} ${e.ref}`.toLowerCase();
      if (!hay.includes(q.trim().toLowerCase())) return false;
    }
    return true;
  });

  const open = all.filter((e) => !CLOSED.includes(e.stage));
  const openValue = open.reduce((a, e) => a + e.value, 0);
  const nNew = all.filter((e) => e.stage === "new").length;
  const nUnassigned = open.filter((e) => !e.consultant).length;
  const nLate = all.filter((e) => isLate(e, today)).length;
  const nMine = all.filter((e) => e.consultant === MY_ID && !CLOSED.includes(e.stage)).length;
  const filtered = mine || unassigned || source !== "all" || consultant !== "all" || !!q;
  const clear = () => {
    setMine(false);
    setUnassigned(false);
    setSource("all");
    setConsultant("all");
    setQ("");
  };

  const created = (id: string) => {
    setWalkIn(false);
    clear();
    setView("pipeline");
    setHi(id);
  };

  return (
    <div className="ui-page is-wide">
      <PageHead
        title="Enquiries"
        sub={`${open.length} open worth ${eurK(openValue)}. ${nNew} new, ${nUnassigned} unassigned, ${nLate} ${nLate === 1 ? "next action" : "next actions"} overdue`}
        actions={
          <Btn variant="solid" onClick={() => setWalkIn(true)}>
            Walk-in
          </Btn>
        }
      >
        <Seg
          label="Enquiry view"
          value={view}
          onPick={(v) => setView(v as View)}
          items={[
            { id: "pipeline", label: "Pipeline" },
            { id: "table", label: "Table", count: String(list.length) },
          ]}
        />
        <span className="tv-head-note">
          {s.brand === "all" ? "Freedom Travel and Solo Travel" : BRANDS[s.brand].name}
        </span>
      </PageHead>

      <div className="tv-toolbar sl-filters">
        <Btn size="sm" on={mine} onClick={() => { setMine(!mine); setUnassigned(false); }}>
          Mine <span className="sl-count">{nMine}</span>
        </Btn>
        <Btn size="sm" on={unassigned} onClick={() => { setUnassigned(!unassigned); setMine(false); }}>
          Unassigned <span className="sl-count">{nUnassigned}</span>
        </Btn>
        <select className="tv-input sl-select" aria-label="Source" value={source} onChange={(e) => setSource(e.target.value)}>
          <option value="all">Every source</option>
          {SOURCES.map((x) => (
            <option key={x} value={x}>{x}</option>
          ))}
        </select>
        <select className="tv-input sl-select" aria-label="Consultant" value={consultant} onChange={(e) => setConsultant(e.target.value)}>
          <option value="all">Every consultant</option>
          {CONSULTANTS.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <div className="sl-search">
          <SearchField value={q} onChange={setQ} placeholder="Destination, traveller or ref" />
        </div>
        {filtered && (
          <Btn size="sm" variant="ghost" onClick={clear}>
            Clear filters
          </Btn>
        )}
        <div className="ui-spacer" />
        <span className="tv-dim sl-shown">{filtered ? `${list.length} of ${all.length} shown` : `${all.length} enquiries`}</span>
      </div>

      {view === "pipeline" ? (
        <Board list={list} tById={tById} today={today} hi={hi} onOpen={setOpenId} />
      ) : (
        <Table list={list} tById={tById} today={today} hi={hi} sort={sort} setSort={setSort} onOpen={setOpenId} />
      )}

      {openId && <EnquiryDrawer key={openId} id={openId} onClose={() => setOpenId(null)} />}
      {walkIn && <WalkIn onClose={() => setWalkIn(false)} onCreated={created} />}
    </div>
  );
}

/* ── pipeline ─────────────────────────────────────────────────────────── */
function Board({ list, tById, today, hi, onOpen }: { list: Enquiry[]; tById: Map<string, Traveller>; today: string; hi: string | null; onOpen: (id: string) => void }) {
  const [over, setOver] = useState<Stage | null>(null);
  const drop = (ev: DragEvent<HTMLElement>, stage: Stage) => {
    ev.preventDefault();
    setOver(null);
    const id = ev.dataTransfer.getData("text/plain");
    const e = get().enquiries.find((x) => x.id === id);
    if (!e || e.stage === stage) return;
    A.move(id, stage);
    toast(`${e.ref} moved to ${STAGE_LABEL[stage]}`);
  };
  return (
    <div className="sl-board" aria-label="Enquiry pipeline">
      {STAGES.map((st, ci) => {
        const items = list
          .filter((e) => e.stage === st)
          .sort((a, b) => Number(isLate(b, today)) - Number(isLate(a, today)) || (a.nextDue || "").localeCompare(b.nextDue || ""));
        const value = items.reduce((a, e) => a + e.value, 0);
        return (
          <section
            key={st}
            className={cls("sl-col", "is-" + st, over === st && "is-over")}
            style={{ "--i": ci } as CSSProperties}
            aria-label={`${STAGE_LABEL[st]}, ${items.length} enquiries`}
            onDragOver={(ev) => {
              ev.preventDefault();
              ev.dataTransfer.dropEffect = "move";
              if (over !== st) setOver(st);
            }}
            onDragLeave={(ev) => {
              if (!ev.currentTarget.contains(ev.relatedTarget as Node | null)) setOver(null);
            }}
            onDrop={(ev) => drop(ev, st)}
          >
            <header className="sl-col-head">
              <div>
                <b>{STAGE_LABEL[st]}</b>
                <span className="sl-count">{items.length}</span>
              </div>
              <span className="tv-money">{eurK(value)}</span>
            </header>
            <div className="sl-col-body">
              {items.map((e) => (
                <EnqCard key={e.id} e={e} t={tById.get(e.travellerId)} today={today} hi={hi === e.id} onOpen={() => onOpen(e.id)} />
              ))}
              {!items.length && <p className="sl-col-empty">Nothing at this stage</p>}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function EnqCard({ e, t, today, hi, onOpen }: { e: Enquiry; t?: Traveller; today: string; hi: boolean; onOpen: () => void }) {
  const late = isLate(e, today);
  const key = (ev: KeyboardEvent<HTMLDivElement>) => {
    if (ev.key === "Enter" || ev.key === " ") {
      ev.preventDefault();
      onOpen();
    }
  };
  return (
    <div
      id={"sl-card-" + e.id}
      role="button"
      tabIndex={0}
      draggable
      className={cls("sl-card", hi && "is-hi", late && "is-late")}
      onClick={onOpen}
      onKeyDown={key}
      onDragStart={(ev) => {
        ev.dataTransfer.setData("text/plain", e.id);
        ev.dataTransfer.effectAllowed = "move";
      }}
      aria-label={`${t?.name || "Traveller"}, ${e.destination}, ${STAGE_LABEL[e.stage]}`}
    >
      <div className="sl-card-top">
        <b>{t?.name || "New traveller"}</b>
        <BrandTag brand={e.brand} />
      </div>
      <div className="sl-card-dest">{e.destination}</div>
      <div className="sl-card-meta">
        {fmtRange(e.start, e.end)}, {paxLine(e)}
      </div>
      <div className="sl-card-meta">
        <span className="tv-money">{eur(e.budget)}</span> budget <span className="sl-src">{e.source}</span>
      </div>
      <div className="sl-card-foot">
        {e.consultant ? <Avatar name={staffName(e.consultant)} size={22} /> : <span className="sl-nobody" title="Unassigned" aria-label="Unassigned" />}
        {e.stage === "lost" ? (
          <span className="sl-next">{e.lostReason || "Lost"}</span>
        ) : e.stage === "booked" ? (
          <span className="sl-next">{e.bookingId ? "Booked, with operations" : "Booked"}</span>
        ) : (
          <span className={cls("sl-next", late && "is-late")}>
            {e.nextAction || "No next action set"}
            {e.nextDue && <small>{late ? `Overdue, due ${rel(e.nextDue, today)}` : `Due ${rel(e.nextDue, today)}`}</small>}
          </span>
        )}
      </div>
    </div>
  );
}

/* ── table ────────────────────────────────────────────────────────────── */
const COLS: { key: SortKey; label: string; end?: boolean }[] = [
  { key: "ref", label: "Ref" },
  { key: "traveller", label: "Traveller" },
  { key: "destination", label: "Destination" },
  { key: "stage", label: "Stage" },
  { key: "consultant", label: "Consultant" },
  { key: "value", label: "Value", end: true },
  { key: "next", label: "Next action" },
  { key: "created", label: "Created", end: true },
];

function Table({ list, tById, today, hi, sort, setSort, onOpen }: {
  list: Enquiry[];
  tById: Map<string, Traveller>;
  today: string;
  hi: string | null;
  sort: { key: SortKey; dir: 1 | -1 };
  setSort: (s: { key: SortKey; dir: 1 | -1 }) => void;
  onOpen: (id: string) => void;
}) {
  const val = (e: Enquiry): string | number => {
    switch (sort.key) {
      case "ref": return e.ref;
      case "traveller": return tById.get(e.travellerId)?.last || "";
      case "destination": return e.destination;
      case "stage": return STAGES.indexOf(e.stage);
      case "consultant": return e.consultant ? staffName(e.consultant) : "~";
      case "value": return e.value;
      case "next": return e.nextDue || "9999";
      case "created": return e.created;
    }
  };
  const rows = [...list].sort((a, b) => {
    const x = val(a), y = val(b);
    return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y))) * sort.dir;
  });
  const pick = (key: SortKey) => setSort({ key, dir: sort.key === key ? (sort.dir === 1 ? -1 : 1) : key === "value" || key === "created" ? -1 : 1 });
  if (!rows.length) return <Card><Empty title="No enquiries match" sub="Clear a filter or search for another destination." /></Card>;
  return (
    <Card pad={false}>
      <div className="ui-table" role="table" aria-label="Enquiries" style={{ "--cols": "88px minmax(150px,1.3fr) minmax(130px,1.1fr) 150px minmax(120px,1fr) 84px minmax(170px,1.4fr) 92px" } as CSSProperties}>
        <div className="ui-tr is-head" role="row">
          {COLS.map((c) => (
            <span key={c.key} role="columnheader" className={cls("ui-td", c.end && "is-end")} aria-sort={sort.key === c.key ? (sort.dir === 1 ? "ascending" : "descending") : "none"}>
              <button type="button" className={cls("sl-sort", sort.key === c.key && "is-on")} onClick={() => pick(c.key)}>
                {c.label}
                {sort.key === c.key && <Glyph d={sort.dir === 1 ? "M7 14l5-5 5 5" : "M7 10l5 5 5-5"} size={12} />}
              </button>
            </span>
          ))}
        </div>
        {rows.map((e, i) => {
          const t = tById.get(e.travellerId);
          const late = isLate(e, today);
          return (
            <div
              key={e.id}
              id={"sl-row-" + e.id}
              role="row"
              tabIndex={0}
              className={cls("ui-tr is-click", hi === e.id && "sl-row-hi")}
              style={{ "--i": Math.min(i, 20) } as CSSProperties}
              onClick={() => onOpen(e.id)}
              onKeyDown={(ev) => ev.key === "Enter" && onOpen(e.id)}
            >
              <span className="ui-td tv-dim" role="cell">{e.ref}</span>
              <span className="ui-td" role="cell">
                <span className="sl-cell-who"><b>{t?.name || "New traveller"}</b><BrandTag brand={e.brand} /></span>
              </span>
              <span className="ui-td" role="cell">{e.destination}</span>
              <span className="ui-td" role="cell"><StageChip stage={e.stage} /></span>
              <span className="ui-td" role="cell">
                {e.consultant ? (
                  <span className="sl-cell-who"><Avatar name={staffName(e.consultant)} size={22} />{staffName(e.consultant)}</span>
                ) : (
                  <span className="tv-faint">Unassigned</span>
                )}
              </span>
              <span className="ui-td is-end tv-money" role="cell">{eur(e.value)}</span>
              <span className={cls("ui-td", late && "sl-late")} role="cell" title={e.nextAction}>
                {CLOSED.includes(e.stage) ? <span className="tv-faint">{e.stage === "lost" ? e.lostReason || "Lost" : "Booked"}</span> : (
                  <>
                    {e.nextAction || "None set"}
                    {e.nextDue && <small className="sl-due">{rel(e.nextDue, today)}</small>}
                  </>
                )}
              </span>
              <span className="ui-td is-end tv-dim" role="cell">{fmtDate(e.created, false)}</span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

/* ── one enquiry ──────────────────────────────────────────────────────── */
function EnquiryDrawer({ id, onClose }: { id: string; onClose: () => void }) {
  const s = useTravel();
  const today = todayISO();
  const [call, setCall] = useState("");
  const [remAt, setRemAt] = useState(addDays(today, 2));
  const [remText, setRemText] = useState("");
  const e = s.enquiries.find((x) => x.id === id);
  if (!e) return null;
  const t = s.travellers.find((x) => x.id === e.travellerId);
  const hasIt = !!e.itineraryId && s.itineraries.some((i) => i.id === e.itineraryId);
  const quote = s.quotes.find((x) => x.id === e.quoteId);
  const booking = s.bookings.find((x) => x.id === e.bookingId);
  const campaign = s.campaigns.find((c) => c.id === e.campaignId);
  const group = groupFor(e);
  const late = isLate(e, today);
  const consultants = [...CONSULTANTS].sort((a, b) => Number(a.brand !== e.brand) - Number(b.brand !== e.brand));

  const logCall = () => {
    if (!call.trim()) return;
    A.logCall(e.id, call.trim());
    setCall("");
  };
  const remind = () => {
    if (!remText.trim() || !remAt) return;
    A.remind(e.id, remAt, remText.trim());
    setRemText("");
  };

  return (
    <Drawer
      open
      onClose={onClose}
      width={640}
      title={t?.name || e.ref}
      sub={`${e.ref}, ${e.destination}, ${e.source}${campaign ? ` via ${campaign.name}` : ""}`}
    >
      <div className="sl-dr">
        <div className="sl-dr-status">
          <StageChip stage={e.stage} />
          <BrandTag brand={e.brand} />
          <span className="sl-cell-who">
            {e.consultant ? <><Avatar name={staffName(e.consultant)} size={22} />{staffName(e.consultant)}</> : <span className="tv-faint">Unassigned</span>}
          </span>
          <span className="tv-money sl-dr-value">{eur(e.value)}</span>
        </div>

        <div className="sl-dr-acts">
          <Btn variant="primary" onClick={() => A.buildFromEnquiry(e.id)}>
            {hasIt ? "Open itinerary" : "Create itinerary"}
          </Btn>
          <Btn onClick={() => go("Travellers", { travellerId: e.travellerId })}>Open traveller</Btn>
          <Menu
            label="Assign a consultant"
            trigger={(o, toggle) => <Btn onClick={toggle} on={o}>Assign</Btn>}
            items={consultants.map((c) => ({ label: c.name + (c.id === e.consultant ? ", current" : ""), onSelect: () => A.assign(e.id, c.id) }))}
          />
          <Menu
            label="Move to another stage"
            align="end"
            trigger={(o, toggle) => <Btn onClick={toggle} on={o}>Move stage</Btn>}
            items={STAGES.filter((x) => x !== e.stage).map((st) => ({
              label: STAGE_LABEL[st],
              onSelect: () => {
                A.move(e.id, st);
                toast(`${e.ref} moved to ${STAGE_LABEL[st]}`);
              },
            }))}
          />
          {(quote || booking) && (
            <Menu
              label="Linked records"
              align="end"
              trigger={(o, toggle) => (
                <button type="button" className="tv-more" aria-label="Linked records" aria-expanded={o} onClick={toggle}>
                  <Glyph d="M5 12h.01M12 12h.01M19 12h.01" />
                </button>
              )}
              items={[
                ...(quote ? [{ label: `Open quote ${quote.ref}`, onSelect: () => go("Quotes", { quoteId: quote.id }) }] : []),
                ...(booking ? [{ label: `Open booking ${booking.ref}`, onSelect: () => go("Bookings", { bookingId: booking.id }) }] : []),
              ]}
            />
          )}
        </div>

        {!CLOSED.includes(e.stage) && e.nextAction && (
          <Notice tone={late ? "warn" : "info"} title={e.nextAction}>
            {late ? `Overdue: it was due ${fmtDate(e.nextDue)}.` : `Due ${rel(e.nextDue, today)}, ${fmtDate(e.nextDue)}.`}
          </Notice>
        )}
        {e.stage === "lost" && <Notice tone="info" title="Lost">{e.lostReason || "No reason recorded."}</Notice>}

        {group && <GroupDates e={e} g={group} />}

        <h4 className="tv-h4">Requirements</h4>
        <KV
          items={[
            ["Trip", e.type === e.region ? e.type : `${e.type}, ${e.region}`],
            ["Destination", e.destination],
            ["Dates", fmtRange(e.start, e.end)],
            ["Flexibility", e.flexibility],
            ["Travellers", paxLine(e)],
            ["Flying from", e.airport],
            ["Budget", eur(e.budget)],
            ["Accommodation", e.accommodation],
            ["Requests", e.requests],
            ["Created", `${fmtDate(e.created)} from ${e.source}`],
          ]}
        />

        <h4 className="tv-h4">Log a call</h4>
        <div className="sl-inline">
          <textarea
            className="tv-input sl-area"
            rows={2}
            value={call}
            placeholder={`What did ${t?.first || "the customer"} say?`}
            aria-label="Call notes"
            onChange={(ev) => setCall(ev.target.value)}
          />
          <Btn onClick={logCall} disabled={!call.trim()}>Log call</Btn>
        </div>

        <h4 className="tv-h4">Reminders</h4>
        {e.reminders.length > 0 && (
          <ul className="sl-rem">
            {e.reminders.map((r, i) => (
              <li key={i} className={cls(r.at < today && "is-late")}>
                <b>{fmtDate(r.at)}</b>
                <span>{r.text}</span>
              </li>
            ))}
          </ul>
        )}
        <div className="sl-inline sl-rem-form">
          <input type="date" className="tv-input" aria-label="Reminder date" value={remAt} min={today} onChange={(ev) => setRemAt(ev.target.value)} />
          <input className="tv-input sl-grow" aria-label="Reminder" placeholder="Call back with two hotel options" value={remText} onChange={(ev) => setRemText(ev.target.value)} onKeyDown={(ev) => ev.key === "Enter" && remind()} />
          <Btn onClick={remind} disabled={!remText.trim()}>Set reminder</Btn>
        </div>

        <h4 className="tv-h4">Activity</h4>
        <ol className="sl-log">
          {e.log.map((l, i) => (
            <li key={i}>
              <span className="sl-log-when">{fmtDate(l.at.slice(0, 10), false)}{l.at.length > 10 ? `, ${l.at.slice(11, 16)}` : ""}</span>
              <span><b>{l.by}</b> {l.text}</span>
            </li>
          ))}
          {!e.log.length && <li className="tv-faint">Nothing logged yet.</li>}
        </ol>
      </div>
    </Drawer>
  );
}

/* Solo Travel: the departure's dates and the places left on each. */
function GroupDates({ e, g }: { e: Enquiry; g: GroupDeparture }) {
  const s = useTravel();
  const heldHere = g.dates.find((d) => d.id === e.groupDepartureId);
  return (
    <div className="sl-group">
      <div className="sl-group-head">
        <b>{g.name}</b>
        <span className="tv-dim">{g.nights} nights, escorted from Dublin. {g.dates.every((d) => !d.singleSupp) ? "No single supplement on any date." : ""}</span>
      </div>
      <ul className="sl-dates">
        {g.dates.map((d) => {
          const booked = s.groupBooked?.[d.id] ?? d.booked;
          const left = Math.max(0, d.capacity - booked);
          const held = heldHere?.id === d.id;
          const match = e.start === d.start;
          return (
            <li key={d.id} className={cls(left === 0 && "is-full", held && "is-held", match && !held && "is-match")}>
              <div className="sl-date-main">
                <b>{fmtRange(d.start, d.end)}</b>
                <small>
                  {eur(d.price)} per person, {d.singleSupp ? `single supplement ${eur(d.singleSupp)}` : "no single supplement"}, led by {d.leader}
                </small>
              </div>
              <span className={cls("sl-left", left > 0 && left <= 3 && "is-low")}>{left === 0 ? "Full" : `${left} of ${d.capacity} left`}</span>
              {held ? (
                <Chip tone="ok">Place held</Chip>
              ) : (
                <Btn size="sm" variant={match && left > 0 && !heldHere ? "primary" : "secondary"} disabled={left === 0 || !!heldHere} onClick={() => A.assignPlace(e.id, d.id)}>
                  {left === 0 ? "Full" : "Assign place"}
                </Btn>
              )}
            </li>
          );
        })}
      </ul>
      {heldHere && <p className="tv-faint sl-group-note">A place is held on {fmtDate(heldHere.start)}. The itinerary is ready in the Holiday Builder.</p>}
    </div>
  );
}

/* ── walk-in capture ──────────────────────────────────────────────────── */
function WalkIn({ onClose, onCreated }: { onClose: () => void; onCreated: (id: string) => void }) {
  const s = useTravel();
  const today = todayISO();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [brand, setBrand] = useState<BrandId>(s.brand === "solo" ? "solo" : "freedom");
  const [dest, setDest] = useState("Algarve");
  const [start, setStart] = useState(addDays(today, 60));
  const [end, setEnd] = useState(addDays(today, 67));
  const [adults, setAdults] = useState(2);
  const [budget, setBudget] = useState(2500);
  const [requests, setRequests] = useState("");
  const [consultant, setConsultant] = useState(s.role === "consultant" ? MY_ID : s.brand === "solo" ? "fiona" : "clodagh");
  const [tried, setTried] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  useEffect(() => nameRef.current?.focus(), []);

  const match = name.trim().length > 3 ? s.travellers.find((t) => t.name.toLowerCase() === name.trim().toLowerCase()) : undefined;
  const badDates = end <= start;
  const dests = DESTS.filter((d) => (brand === "solo" ? d.region === "Escorted" || d.region === "Cruise" || d.region === "City break" : d.type !== "Escorted"));
  useEffect(() => {
    if (!dests.some((d) => d.dest === dest)) setDest(dests[0]?.dest || "Algarve");
  }, [brand]); // eslint-disable-line react-hooks/exhaustive-deps

  const save = () => {
    setTried(true);
    if (!name.trim() || badDates || adults < 1) {
      toast(!name.trim() ? "Add the customer's name first" : badDates ? "The return date must be after the start" : "Add at least one adult", "warn");
      return;
    }
    const d = destByName(dest);
    const id = A.createEnquiry(
      {
        travellerId: match?.id || "", brand, source: "Walk-in", consultant, stage: "new", type: d.type, destination: d.dest, region: d.region,
        flexibility: "Dates as given at the desk", adults, children: 0, airport: match?.airports[0] || "Dublin", start, end, budget,
        accommodation: match?.hotelStyle || "To discuss", requests: requests.trim(), nextAction: "Call back with options", nextDue: addDays(today, 1), value: budget,
      },
      match ? undefined : name.trim(),
    );
    const tid = get().enquiries.find((x) => x.id === id)?.travellerId;
    const note = { date: today, channel: "Walk-in" as const, by: ME(), text: `Called in about ${d.dest}, ${fmtRange(start, end)}.${requests.trim() ? " " + requests.trim() : ""}` };
    if (tid && !match) {
      // A new customer starts with a clean profile: nothing borrowed, no marketing consent until asked.
      set((x) => ({
        travellers: upd(x.travellers, tid, {
          phone: phone.trim(), interests: [], airports: ["Dublin"], airlines: [], months: [monthOf(start)], budget: [Math.round(budget * 0.85), budget] as [number, number],
          hotelStyle: "To discuss", board: "To discuss", room: adults > 1 ? "Double" : "Single", cabin: "Economy", dietary: undefined, access: undefined,
          consent: { email: false, sms: false, whatsapp: false }, solo: brand === "solo", comms: [note],
        }),
      }));
    } else if (tid) {
      set((x) => ({ travellers: upd(x.travellers, tid, (t) => ({ comms: [note, ...t.comms] })) }));
    }
    onCreated(id);
  };

  return (
    <Drawer
      open
      onClose={onClose}
      width={560}
      title="Walk-in enquiry"
      sub="Capture it at the desk. It lands in New enquiry with a call-back for tomorrow."
    >
      <form
        className="tv-form"
        onSubmit={(ev) => {
          ev.preventDefault();
          save();
        }}
      >
        <div className="tv-form-2">
          <Field label="Customer name" hint={match ? `Matches ${match.name}, ${match.town}. The enquiry joins their record.` : "A new traveller record is created."}>
            <input ref={nameRef} value={name} onChange={(ev) => setName(ev.target.value)} aria-invalid={tried && !name.trim()} placeholder="First and last name" />
          </Field>
          <Field label="Phone">
            <input type="tel" value={phone} onChange={(ev) => setPhone(ev.target.value)} placeholder="+353 87 000 0000" />
          </Field>
        </div>
        <div className="tv-form-2">
          <Field label="Brand">
            <select value={brand} onChange={(ev) => setBrand(ev.target.value as BrandId)}>
              <option value="freedom">{BRANDS.freedom.name}</option>
              <option value="solo">{BRANDS.solo.name}</option>
            </select>
          </Field>
          <Field label="Destination">
            <select value={dest} onChange={(ev) => setDest(ev.target.value)}>
              {dests.map((d) => (
                <option key={d.dest} value={d.dest}>{d.dest}</option>
              ))}
            </select>
          </Field>
        </div>
        <div className="tv-form-2">
          <Field label="From">
            <input type="date" value={start} min={today} onChange={(ev) => setStart(ev.target.value)} />
          </Field>
          <Field label="To" hint={badDates ? "Must be after the start date" : undefined}>
            <input type="date" value={end} min={start} onChange={(ev) => setEnd(ev.target.value)} aria-invalid={badDates} />
          </Field>
        </div>
        <div className="tv-form-2">
          <Field label="Adults">
            <input type="number" min={1} max={12} value={adults} onChange={(ev) => setAdults(Math.max(0, Number(ev.target.value) || 0))} />
          </Field>
          <Field label="Budget (EUR, total)">
            <input type="number" min={0} step={100} value={budget} onChange={(ev) => setBudget(Math.max(0, Number(ev.target.value) || 0))} />
          </Field>
        </div>
        <div className="tv-form-2">
          <Field label="Source">
            <input value="Walk-in" readOnly />
          </Field>
          <Field label="Consultant">
            <select value={consultant} onChange={(ev) => setConsultant(ev.target.value)}>
              {CONSULTANTS.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="Requests">
          <textarea value={requests} onChange={(ev) => setRequests(ev.target.value)} placeholder="Sea view, quiet room, gluten free, a day trip to Sintra" />
        </Field>
        <div className="tv-row">
          <Btn type="submit" variant="primary">Create enquiry</Btn>
          <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
        </div>
      </form>
    </Drawer>
  );
}
