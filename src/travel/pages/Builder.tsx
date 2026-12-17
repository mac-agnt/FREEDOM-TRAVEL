/* Holiday Builder: the flagship. Brief and component library on the left, the
   editable day-by-day itinerary with its real route map in the centre, pricing,
   margin, validation and the quote on the right. Every figure is derived from
   the itinerary's line items. */
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { Btn, Card, Chip, Drawer, Empty, Menu, PageHead, Seg } from "../../components/ui";
import LiveMap, { type MapPlace, type MapSite } from "../../components/LiveMap";
import { AgentSteps } from "../../components/agent";
import AgentFace from "../../components/AgentFace";
import { A, go, useTravel } from "../store";
import { KIND_LABEL, nightsOf, sortComponents, totals, validate, type Issue } from "../calc";
import { CITY_AT, EXCURSIONS, FLIGHTS, PROPERTIES, RAIL, TRANSFERS, CRUISES, staffName } from "../catalog";
import { Glyph, KIND_ICON, Field, Notice, BrandTag, Photo } from "../kit";
import { addDays, cls, eur, fmtDate, fmtDay, fmtRange, pct } from "../util";
import type { Component, Itinerary, Kind } from "../types";

const LIB: { kind: Kind; label: string }[] = [
  { kind: "flight", label: "Flight" },
  { kind: "hotel", label: "Accommodation" },
  { kind: "rail", label: "Rail" },
  { kind: "transfer", label: "Transfer" },
  { kind: "cruise", label: "Cruise" },
  { kind: "car", label: "Car hire" },
  { kind: "excursion", label: "Excursion" },
  { kind: "insurance", label: "Insurance" },
  { kind: "custom", label: "Custom" },
];

const ATLAS_STEPS = ["Reading the Murphy brief and preferences", "Searching Aer Lingus and Ryanair, Dublin to Rome", "Comparing Rome hotels across 4 bedbanks", "Checking Frecciarossa times to Naples", "Matching MSC sailings from Naples", "Pricing Barcelona and transfers", "Checking nights, connections and passports"];

export default function Builder() {
  const s = useTravel();
  const itId = s.focus.itineraryId && s.itineraries.some((i) => i.id === s.focus.itineraryId) ? s.focus.itineraryId : s.activeItinerary;
  const it = s.itineraries.find((i) => i.id === itId) || s.itineraries[0];
  const traveller = s.travellers.find((t) => t.id === it?.travellerId);
  const enquiry = s.enquiries.find((e) => e.id === it?.enquiryId);
  const [view, setView] = useState<"build" | "compare">(s.focus.compare ? "compare" : "build");
  const [edit, setEdit] = useState<Component | null>(null);
  const [replace, setReplace] = useState<Component | null>(null);
  const [adding, setAdding] = useState<Kind | null>(null);
  const [mapOn, setMapOn] = useState(true);
  const [flash, setFlash] = useState<string | null>(null);

  // Atlas: show its steps while it lays the trip out.
  const [atlasAt, setAtlasAt] = useState(-1);
  useEffect(() => {
    if (!s.atlasRun) return;
    setAtlasAt(0);
    const timers = ATLAS_STEPS.map((_, i) => window.setTimeout(() => setAtlasAt(i), i * 360));
    timers.push(window.setTimeout(() => setAtlasAt(-1), ATLAS_STEPS.length * 360 + 900));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [s.atlasRun]);

  if (!it) return <div className="ui-page"><Empty title="No itinerary open" sub="Start one from an enquiry." action={<Btn variant="primary" onClick={() => go("Enquiries")}>Open Enquiries</Btn>} /></div>;

  const t = totals(it);
  const issues = validate(it, traveller);
  const comps = sortComponents(it.components);
  const quote = s.quotes.find((q) => q.itineraryId === it.id);
  const booking = s.bookings.find((b) => b.itineraryId === it.id);
  const others = s.itineraries.filter((i) => i.id !== it.id);
  const siblings = s.itineraries.filter((i) => i.travellerId === it.travellerId && i.id !== it.id);

  const open = (id: string) => {
    A.editIt(id, () => ({}));
    go("Builder", { itineraryId: id });
  };
  const onReplaced = (id: string) => {
    setFlash(id);
    window.setTimeout(() => setFlash(null), 1600);
  };
  const genQuote = () => {
    const qid = A.generateQuote(it.id);
    A.openProposal({ quoteId: qid });
  };

  return (
    <div className="ui-page is-wide tv-builder">
      <PageHead
        title={it.name}
        sub={
          <>
            {traveller?.name} · {it.pax} {it.pax === 1 ? "adult" : "adults"} · {fmtRange(it.start, it.end)} · {t.nights} nights · version {it.version}
            {it.variantOf && " · alternative"}
          </>
        }
        actions={
          <>
            <Menu
              label="Open another itinerary"
              align="end"
              trigger={(o, toggle) => (
                <Btn onClick={toggle} on={o}>
                  Itineraries
                </Btn>
              )}
              items={others.slice(0, 8).map((o) => ({ label: o.name + " · " + (s.travellers.find((x) => x.id === o.travellerId)?.name || ""), onSelect: () => open(o.id) }))}
            />
            <Btn onClick={() => A.save(it.id)}>Save</Btn>
            <Btn onClick={() => A.openProposal({ itineraryId: it.id })}>Preview proposal</Btn>
            <Btn variant="solid" onClick={genQuote}>
              Generate quote
            </Btn>
          </>
        }
      >
        <Seg label="Builder view" value={view} onPick={(v) => setView(v as "build" | "compare")} items={[{ id: "build", label: "Build" }, { id: "compare", label: "Compare options", count: siblings.length ? String(siblings.length + 1) : undefined }]} />
        <BrandTag brand={it.brand} />
        <span className="tv-head-note">Consultant {staffName(it.consultant)}</span>
        {quote && <span className="tv-head-note">Quote {quote.ref} v{quote.version}</span>}
        {booking && <span className="tv-head-note">Booked as {booking.ref}</span>}
        <div className="ui-spacer" />
        {it.travellerId === "tr-murphy" && (
          <Btn size="sm" onClick={() => A.atlasBuild(it.id)} icon={<AgentFace shape="crown-pebble" state="working" tint="#1b2430" size="16" />}>
            Rebuild with Atlas
          </Btn>
        )}
      </PageHead>

      {view === "compare" ? (
        <Compare it={it} options={siblings} onOpen={open} onMake={() => { const id = A.alternative(it.id); if (id) setView("compare"); }} />
      ) : (
        <div className="tv-b3">
          {/* LEFT: brief and library */}
          <aside className="tv-b-left">
            <Card title="Customer brief" meta={enquiry ? `${enquiry.ref} · ${enquiry.source}` : "From the traveller record"} actions={enquiry && <Btn size="sm" variant="ghost" onClick={() => go("Enquiries", { enquiryId: enquiry.id })}>Enquiry</Btn>}>
              <button type="button" className="tv-who-btn" onClick={() => traveller && go("Travellers", { travellerId: traveller.id })}>
                <b>{traveller?.name}</b>
                <small>{traveller?.town} · customer since {traveller?.since}</small>
              </button>
              <ul className="tv-brief">
                <li><span>Budget</span><b>{eur(it.budget)}</b></li>
                <li><span>Travellers</span><b>{it.paxNames.join(", ")}</b></li>
                <li><span>From</span><b>{it.airport}</b></li>
                <li><span>Dates</span><b>{fmtRange(it.start, it.end)}</b></li>
                {enquiry?.accommodation && <li><span>Hotels</span><b>{enquiry.accommodation}</b></li>}
                {enquiry?.requests && <li><span>Requests</span><b>{enquiry.requests}</b></li>}
                {traveller?.dietary && <li><span>Dietary</span><b>{traveller.dietary}</b></li>}
                {traveller?.access && <li><span>Access</span><b>{traveller.access}</b></li>}
                {traveller && <li><span>Likes</span><b>{traveller.interests.slice(0, 3).join(", ")}</b></li>}
              </ul>
            </Card>
            <Card title="Add to the trip" meta="Search suppliers by component">
              <div className="tv-lib">
                {LIB.map((l) => (
                  <button key={l.kind} type="button" className="tv-lib-btn" onClick={() => setAdding(l.kind)}>
                    <Glyph d={KIND_ICON[l.kind]} />
                    {l.label}
                  </button>
                ))}
              </div>
              <Btn size="sm" variant="ghost" onClick={() => go("Suppliers", { tab: "hotels" })}>
                Open Supplier Search
              </Btn>
            </Card>
          </aside>

          {/* CENTRE: route and timeline */}
          <section className="tv-b-centre">
            {atlasAt >= 0 && (
              <div className="tv-atlas" role="status">
                <AgentFace shape="crown-pebble" state="working" tint="#1b2430" size="34" look="hero" />
                <div>
                  <b>Atlas is building the trip</b>
                  <AgentSteps steps={ATLAS_STEPS} at={atlasAt} solo />
                </div>
              </div>
            )}
            <Card
              pad={false}
              title="Route"
              meta={routeLine(comps, it.airport)}
              actions={<Btn size="sm" variant="ghost" onClick={() => setMapOn(!mapOn)}>{mapOn ? "Hide map" : "Show map"}</Btn>}
            >
              {mapOn && <RouteMap comps={comps} airport={it.airport} />}
            </Card>
            <Timeline it={it} comps={comps} issues={issues} flash={flash} onEdit={setEdit} onReplace={setReplace} />
          </section>

          {/* RIGHT: money, checks, quote */}
          <aside className="tv-b-right">
            <Pricing it={it} />
            <Card title="Checks" meta={issues.filter((i) => i.level === "bad").length ? `${issues.filter((i) => i.level === "bad").length} to fix before quoting` : "Nothing blocks a quote"}>
              <ul className="tv-issues">
                {issues.length === 0 && <li className="is-ok">Every night covered, connections work, passports fine.</li>}
                {issues.map((i) => (
                  <li key={i.id} className={"is-" + i.level}>
                    <b>{i.title}</b>
                    <span>{i.detail}</span>
                    {i.fix && <IssueFix issue={i} it={it} onAdd={setAdding} />}
                  </li>
                ))}
              </ul>
            </Card>
            <Card title="Quote" meta={quote ? `${quote.ref}, version ${quote.version}, ${quote.status}` : "Not generated yet"}>
              <div className="tv-qacts">
                <Btn variant="primary" onClick={genQuote}>{quote ? "Regenerate proposal" : "Generate quote"}</Btn>
                <Btn onClick={() => A.openProposal({ itineraryId: it.id, customer: true })}>Preview as customer</Btn>
                {quote && quote.status === "accepted" && !booking && (
                  <Btn variant="solid" onClick={() => { const id = A.convert(quote.id); go("Bookings", { bookingId: id }); }}>Convert to booking</Btn>
                )}
                {!quote && <Btn onClick={() => { const q = A.generateQuote(it.id); A.acceptQuote(q); const id = A.convert(q); go("Bookings", { bookingId: id }); }}>Convert to booking</Btn>}
                {booking && <Btn onClick={() => go("Bookings", { bookingId: booking.id })}>Open booking {booking.ref}</Btn>}
              </div>
              <div className="tv-qmore">
                <Btn size="sm" variant="ghost" onClick={() => { const id = A.duplicate(it.id); open(id); }}>Duplicate itinerary</Btn>
                <Btn size="sm" variant="ghost" onClick={() => { A.alternative(it.id); setView("compare"); }}>Generate alternative</Btn>
              </div>
            </Card>
          </aside>
        </div>
      )}

      <EditDrawer it={it} comp={edit} onClose={() => setEdit(null)} />
      <ReplaceDrawer it={it} comp={replace} onClose={() => setReplace(null)} onDone={onReplaced} />
      <AddDrawer it={it} kind={adding} onClose={() => setAdding(null)} />
    </div>
  );
}

function routeLine(comps: Component[], home: string) {
  const stops = [home];
  comps.forEach((c) => {
    const to = c.kind === "hotel" ? c.city : c.kind === "flight" || c.kind === "rail" ? c.to : c.kind === "cruise" ? c.to : undefined;
    if (to && stops[stops.length - 1] !== to) stops.push(to);
  });
  return stops.join(", then ");
}

function RouteMap({ comps, airport }: { comps: Component[]; airport: string }) {
  const stops: { name: string; at: [number, number] }[] = [];
  const push = (n?: string) => {
    if (!n) return;
    const at = CITY_AT[n];
    if (at && stops[stops.length - 1]?.name !== n) stops.push({ name: n, at });
  };
  push(airport);
  comps.forEach((c) => {
    if (c.kind === "cruise") (c.ports || []).filter((p) => p !== "At sea").forEach(push);
    else if (c.kind === "hotel") push(c.city);
    else if (c.kind === "flight" || c.kind === "rail") push(c.to);
  });
  const places: MapPlace[] = [];
  stops.forEach((p, i) => {
    if (!places.some((x) => x.key === p.name)) places.push({ key: p.name, name: p.name, at: p.at, color: p.name === airport ? "var(--dim)" : "var(--accent)", count: i === 0 ? undefined : i });
  });
  const sites: MapSite[] = stops.slice(1).map((p, i) => ({ name: p.name + " leg", at: p.at, place: stops[i].name }));
  return <LiveMap places={places} sites={sites} height={250} label="Itinerary route" />;
}

function Timeline({ it, comps, issues, flash, onEdit, onReplace }: { it: Itinerary; comps: Component[]; issues: Issue[]; flash: string | null; onEdit: (c: Component) => void; onReplace: (c: Component) => void }) {
  const days: string[] = [];
  for (let d = it.start; d <= it.end; d = addDays(d, 1)) days.push(d);
  const byDay = (d: string) => comps.filter((c) => c.start === d);
  const staying = (d: string) => comps.find((c) => (c.kind === "hotel" || c.kind === "cruise") && c.start < d && (c.end as string) > d);
  const flagged = new Set(issues.map((i) => i.componentId).filter(Boolean));
  if (!comps.length) return <Card><Empty title="Nothing on the trip yet" sub="Add flights, hotels and transfers from the left, or let Atlas build it." /></Card>;
  return (
    <ol className="tv-days">
      {days.map((d, di) => {
        const list = byDay(d);
        const stay = staying(d);
        if (!list.length && !stay) return (
          <li key={d} className="tv-day is-gap">
            <span className="tv-day-n">Day {di + 1}</span>
            <span className="tv-day-d">{fmtDay(d)}</span>
            <span className="tv-gap">No arrangements</span>
          </li>
        );
        return (
          <li key={d} className="tv-day">
            <div className="tv-day-head">
              <span className="tv-day-n">Day {di + 1}</span>
              <span className="tv-day-d">{fmtDay(d)}</span>
              {stay && !list.length && <span className="tv-stay">{stay.kind === "cruise" ? "On board " + stay.title.split(",")[0] : "Staying at " + stay.title.split(",")[0]}{stay.kind === "cruise" && stay.ports ? ", " + (stay.ports[Math.round((Date.parse(d) - Date.parse(stay.start)) / 86400000)] || "") : ""}</span>}
            </div>
            {list.map((c, i) => (
              <CompRow key={c.id} it={it} c={c} i={i} flash={flash === c.id} flagged={flagged.has(c.id)} onEdit={onEdit} onReplace={onReplace} />
            ))}
          </li>
        );
      })}
    </ol>
  );
}

function CompRow({ it, c, i, flash, flagged, onEdit, onReplace }: { it: Itinerary; c: Component; i: number; flash: boolean; flagged: boolean; onEdit: (c: Component) => void; onReplace: (c: Component) => void }) {
  const n = nightsOf(c);
  const tone = c.status === "confirmed" ? "ok" : c.status === "held" ? "info" : "neutral";
  return (
    <div className={cls("tv-comp", "is-" + c.kind, flash && "is-flash", flagged && "is-flagged")} style={{ "--i": i } as CSSProperties}>
      <span className="tv-comp-ic"><Glyph d={KIND_ICON[c.kind]} /></span>
      <div className="tv-comp-main">
        <div className="tv-comp-top">
          <b>{c.title}</b>
          {c.time && <span className="tv-time">{c.time}{c.arrive ? " to " + c.arrive : ""}</span>}
        </div>
        <span className="tv-comp-sub">
          {c.detail}
          {n ? ` · ${n} night${n > 1 ? "s" : ""}, ${fmtDate(c.start, false)} to ${fmtDate(c.end, false)}` : ""}
        </span>
        <span className="tv-comp-meta">
          <span>{c.supplier}</span>
          <Chip tone={tone}>{c.status === "held" ? "On hold" : c.status === "quote" ? "Quote" : c.status === "confirmed" ? "Confirmed" : "Unconfirmed"}</Chip>
          {c.cancel && <span className="tv-faint">{c.cancel}</span>}
          {c.pax !== it.pax && <Chip tone="bad">{c.pax} pax</Chip>}
        </span>
      </div>
      <div className="tv-comp-end">
        <b className="tv-money">{eur(c.cost)}</b>
        <div className="tv-comp-acts">
          {(c.kind === "hotel" || c.kind === "flight" || c.kind === "rail" || c.kind === "transfer" || c.kind === "excursion" || c.kind === "cruise") && (
            <Btn size="sm" onClick={() => onReplace(c)}>Replace</Btn>
          )}
          <Menu
            label={"Actions for " + c.title}
            align="end"
            trigger={(o, toggle) => (
              <button type="button" className="tv-more" aria-label={"More actions for " + c.title} aria-expanded={o} onClick={toggle}>
                <Glyph d="M5 12h.01M12 12h.01M19 12h.01" />
              </button>
            )}
            items={[
              { label: "Edit details", kbd: "E", onSelect: () => onEdit(c) },
              { label: "Duplicate", kbd: "D", onSelect: () => A.duplicateComp(it.id, c.id) },
              { label: "Move a day earlier", onSelect: () => A.shiftComp(it.id, c.id, -1) },
              { label: "Move a day later", onSelect: () => A.shiftComp(it.id, c.id, 1) },
              { label: c.status === "confirmed" ? "Mark as on hold" : "Mark confirmed", onSelect: () => A.updateComp(it.id, c.id, { status: c.status === "confirmed" ? "held" : "confirmed" }) },
              "divider",
              { label: "Remove", danger: true, kbd: "⌫", onSelect: () => A.removeComp(it.id, c.id) },
            ]}
          />
        </div>
      </div>
    </div>
  );
}

function Pricing({ it }: { it: Itinerary }) {
  const t = totals(it);
  const [draft, setDraft] = useState<string>("");
  useEffect(() => setDraft(""), [it.id, it.pricing.mode]);
  const prev = useMemo(() => ({ profit: t.profit }), [it.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const delta = t.profit - prev.profit;
  return (
    <Card title="Pricing" meta={`${it.pax} travellers · ${t.days} days`}>
      <ul className="tv-costs">
        {t.byKind.map((k) => (
          <li key={k.kind}>
            <span>{k.label}</span>
            <b>{eur(k.cost)}</b>
          </li>
        ))}
        <li className="is-total">
          <span>Supplier cost</span>
          <b>{eur(t.cost)}</b>
        </li>
      </ul>
      <Seg
        label="Pricing mode"
        size="sm"
        value={it.pricing.mode}
        onPick={(m) => A.setPricing(it.id, m === "fixed" ? { mode: "fixed", sell: t.sell } : { mode: "margin", marginPct: Math.round(t.margin * 10) / 10 })}
        items={[{ id: "fixed", label: "Fixed price" }, { id: "margin", label: "Target margin" }]}
      />
      <div className="tv-price-in">
        {it.pricing.mode === "fixed" ? (
          <Field label="Customer selling price">
            <input
              inputMode="numeric"
              value={draft || String(it.pricing.sell)}
              onChange={(e) => setDraft(e.target.value.replace(/[^0-9]/g, ""))}
              onBlur={() => { if (draft) A.setPricing(it.id, { sell: Number(draft) }); setDraft(""); }}
              onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }}
              aria-label="Selling price in euro"
            />
          </Field>
        ) : (
          <Field label="Target gross margin, %">
            <input
              inputMode="decimal"
              value={draft || String(it.pricing.marginPct)}
              onChange={(e) => setDraft(e.target.value.replace(/[^0-9.]/g, ""))}
              onBlur={() => { if (draft) A.setPricing(it.id, { marginPct: Math.min(60, Number(draft)) }); setDraft(""); }}
              onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }}
              aria-label="Target margin percent"
            />
          </Field>
        )}
      </div>
      <div className="tv-big">
        <div>
          <span>Selling price</span>
          <b>{eur(t.sell)}</b>
          <small>{eur(t.perPerson)} per person</small>
        </div>
        <div>
          <span>Gross profit</span>
          <b className={t.margin < 12 ? "is-bad" : ""}>{eur(t.profit)}</b>
          <small>
            {pct(t.margin, 2)} margin
            {delta !== 0 && <em className={delta > 0 ? "is-up" : "is-down"}> {delta > 0 ? "+" : "−"}{eur(Math.abs(delta))} this session</em>}
          </small>
        </div>
      </div>
      <div className="tv-budget">
        <span>Budget {eur(it.budget)}</span>
        <span className={t.budgetLeft < 0 ? "is-bad" : "is-ok"}>{t.budgetLeft >= 0 ? `${eur(t.budgetLeft)} under` : `${eur(-t.budgetLeft)} over`}</span>
      </div>
      <ul className="tv-costs is-sched">
        <li><span>Deposit to confirm</span><b>{eur(it.travellerId === "tr-murphy" ? 1500 : t.deposit)}</b></li>
        <li><span>Balance due {fmtDate(addDays(it.start, -56))}</span><b>{eur(t.sell - (it.travellerId === "tr-murphy" ? 1500 : t.deposit))}</b></li>
      </ul>
    </Card>
  );
}

function IssueFix({ issue, it, onAdd }: { issue: Issue; it: Itinerary; onAdd: (k: Kind) => void }) {
  if (issue.fix === "transfer") return <Btn size="sm" onClick={() => onAdd("transfer")}>Add a transfer</Btn>;
  if (issue.fix === "hotel") return <Btn size="sm" onClick={() => onAdd("hotel")}>Add accommodation</Btn>;
  if (issue.fix === "pax" && issue.componentId) return <Btn size="sm" onClick={() => A.updateComp(it.id, issue.componentId as string, { pax: it.pax })}>Set to {it.pax}</Btn>;
  if (issue.fix === "confirm") return <Btn size="sm" variant="ghost" onClick={() => it.components.forEach((c) => c.status !== "confirmed" && A.updateComp(it.id, c.id, { status: "confirmed" }))}>Mark all confirmed</Btn>;
  if (issue.fix === "price") return <Btn size="sm" variant="ghost" onClick={() => A.setPricing(it.id, { mode: "margin", marginPct: 15 })}>Price at 15%</Btn>;
  return null;
}

/* ── drawers ──────────────────────────────────────────────────────────── */

function EditDrawer({ it, comp, onClose }: { it: Itinerary; comp: Component | null; onClose: () => void }) {
  const [f, setF] = useState<Component | null>(comp);
  useEffect(() => setF(comp), [comp]);
  if (!f) return <Drawer open={false} onClose={onClose} title="">{null}</Drawer>;
  const set = (p: Partial<Component>) => setF({ ...f, ...p });
  return (
    <Drawer
      open={!!comp}
      onClose={onClose}
      title={"Edit " + KIND_LABEL[f.kind].toLowerCase()}
      sub={f.title}
      actions={
        <>
          <Btn variant="primary" onClick={() => { A.updateComp(it.id, f.id, f); onClose(); }}>Save changes</Btn>
          <Btn onClick={onClose}>Cancel</Btn>
        </>
      }
    >
      <div className="tv-form">
        <Field label="Title"><input value={f.title} onChange={(e) => set({ title: e.target.value })} /></Field>
        <Field label="Details"><input value={f.detail} onChange={(e) => set({ detail: e.target.value })} /></Field>
        <Field label="Supplier"><input value={f.supplier} onChange={(e) => set({ supplier: e.target.value })} /></Field>
        <div className="tv-form-2">
          <Field label={f.end ? "Check-in" : "Date"}><input type="date" value={f.start} onChange={(e) => set({ start: e.target.value })} /></Field>
          {f.end !== undefined && <Field label="Check-out"><input type="date" value={f.end} onChange={(e) => set({ end: e.target.value })} /></Field>}
          {f.time !== undefined && <Field label="Time"><input type="time" value={f.time} onChange={(e) => set({ time: e.target.value })} /></Field>}
          {f.arrive !== undefined && <Field label="Arrives"><input type="time" value={f.arrive} onChange={(e) => set({ arrive: e.target.value })} /></Field>}
        </div>
        <div className="tv-form-2">
          <Field label="Net cost for all travellers, €"><input inputMode="numeric" value={String(f.cost)} onChange={(e) => set({ cost: Number(e.target.value.replace(/[^0-9]/g, "")) || 0 })} /></Field>
          <Field label="Passengers"><input inputMode="numeric" value={String(f.pax)} onChange={(e) => set({ pax: Number(e.target.value.replace(/[^0-9]/g, "")) || 1 })} /></Field>
        </div>
        <Field label="Status">
          <select value={f.status} onChange={(e) => set({ status: e.target.value as Component["status"] })}>
            <option value="quote">Quote</option>
            <option value="held">On hold</option>
            <option value="confirmed">Confirmed</option>
            <option value="unconfirmed">Unconfirmed</option>
          </select>
        </Field>
      </div>
    </Drawer>
  );
}

type Opt = { key: string; title: string; detail: string; supplier: string; cost: number; tag?: string; equivalent?: boolean; patch: Partial<Component>; photo?: string };

function optionsFor(it: Itinerary, c: Component): Opt[] {
  if (c.kind === "hotel") {
    const nights = Math.max(1, nightsOf(c));
    const city = c.city;
    return PROPERTIES.filter((p) => p.city === city).flatMap((p) =>
      p.offers.map((o) => {
        const cost = p.nights === nights ? o.net : Math.round((o.net / p.nights) * nights);
        return {
          key: p.id + o.supplier + o.net + o.cancel,
          title: p.name,
          detail: `${o.room}, ${o.board.toLowerCase()}. ${o.cancel}.`,
          supplier: o.supplier,
          cost,
          tag: p.id === c.propertyId ? (o.equivalent && o.room === c.room && o.cancel === c.cancel ? "Same room and terms" : "Same hotel, different terms") : `${p.stars}-star ${p.style.toLowerCase()}`,
          equivalent: p.id === c.propertyId && o.equivalent && o.room === c.room && o.cancel === c.cancel,
          photo: p.photo,
          patch: { title: `${p.name}, ${p.city}`, detail: `${o.room}, ${o.board.toLowerCase()}`, supplier: o.supplier, cost, propertyId: p.id, room: o.room, board: o.board, cancel: o.cancel, photo: p.photo, at: p.at },
        };
      }),
    ).sort((a, b) => Number(b.equivalent) - Number(a.equivalent) || a.cost - b.cost);
  }
  if (c.kind === "flight")
    return FLIGHTS.filter((f) => f.from === code(c.from) || f.to === code(c.to) || (!f.date && c.to === "Washington")).map((f) => ({
      key: f.id, title: `${f.airline} ${f.code}`, detail: `${f.from} ${f.dep} to ${f.to} ${f.arr}, ${f.cabin.toLowerCase()}, ${f.bag}`, supplier: f.airline, cost: f.fare * (f.cabin === "Business" ? 1 : 1), tag: f.stops,
      patch: { title: c.title, detail: `${f.airline} ${f.code}, ${f.cabin.toLowerCase()}, ${f.bag}`, supplier: f.airline, cost: f.fare, time: f.dep, arrive: f.arr, ref: f.code.replace(" ", "") },
    }));
  if (c.kind === "rail")
    return RAIL.map((r) => ({ key: r.id, title: r.train, detail: `${r.from} ${r.dep} to ${r.to} ${r.arr}, ${r.cls.toLowerCase()}`, supplier: r.operator, cost: r.fare, tag: r.cls, patch: { detail: `Train ${r.train.split(" ")[1]}, ${r.cls.toLowerCase()}`, cost: r.fare, time: r.dep, arrive: r.arr } }));
  if (c.kind === "transfer")
    return TRANSFERS.filter((x) => x.city === c.city).map((x) => ({ key: x.id, title: x.title, detail: x.detail, supplier: x.supplier, cost: x.price, tag: x.tag, patch: { title: x.title, detail: x.detail, supplier: x.supplier, cost: x.price } }));
  if (c.kind === "excursion")
    return EXCURSIONS.filter((x) => x.city === c.city).map((x) => ({ key: x.id, title: x.title, detail: x.detail, supplier: x.supplier, cost: x.price * (it.pax / 2), tag: x.tag, patch: { title: x.title, detail: x.detail, supplier: x.supplier, cost: x.price * (it.pax / 2) } }));
  if (c.kind === "cruise") {
    const cr = CRUISES.find((x) => x.id === c.cruiseId);
    return (cr?.cabins || []).map((cb) => ({ key: cb.type, title: `${cr?.ship}, ${cb.type.toLowerCase()} cabin`, detail: `${cb.left} left at this price`, supplier: cr?.line || "", cost: Math.round(cb.pp * it.pax), tag: cb.type, patch: { room: cb.type, detail: `${cb.type} cabin, Easy drinks package`, cost: Math.round(cb.pp * it.pax) } }));
  }
  return [];
}
const code = (city?: string) => ({ Dublin: "DUB", Rome: "FCO", Barcelona: "BCN", Washington: "IAD" } as Record<string, string>)[city || ""] || city || "";

function ReplaceDrawer({ it, comp, onClose, onDone }: { it: Itinerary; comp: Component | null; onClose: () => void; onDone: (id: string) => void }) {
  const t = totals(it);
  const opts = comp ? optionsFor(it, comp) : [];
  const eq = opts.filter((o) => o.equivalent);
  const rest = opts.filter((o) => !o.equivalent);
  const row = (o: Opt) => {
    const diff = (comp?.cost || 0) - o.cost;
    const margin = ((t.profit + (it.pricing.mode === "fixed" ? diff : 0)) / (it.pricing.mode === "fixed" ? t.sell : t.sell)) * 100;
    const current = comp && o.cost === comp.cost && o.supplier === comp.supplier && (!comp.propertyId || o.patch.propertyId === comp.propertyId);
    return (
      <li key={o.key} className={cls("tv-opt", current && "is-current")}>
        {o.photo && <Photo src={o.photo} alt={o.title} className="tv-opt-ph" />}
        <div className="tv-opt-main">
          <b>{o.title}</b>
          <span>{o.detail}</span>
          <span className="tv-comp-meta"><span>{o.supplier}</span>{o.tag && <Chip tone={o.equivalent ? "ok" : "neutral"}>{o.tag}</Chip>}</span>
        </div>
        <div className="tv-opt-end">
          <b className="tv-money">{eur(o.cost)}</b>
          {!current && <small className={diff > 0 ? "is-up" : diff < 0 ? "is-down" : ""}>{diff > 0 ? `saves ${eur(diff)}` : diff < 0 ? `${eur(-diff)} more` : "same cost"}{it.pricing.mode === "fixed" && diff !== 0 ? `, margin ${margin.toFixed(1)}%` : ""}</small>}
          {current ? <Chip tone="info">In the trip</Chip> : <Btn size="sm" variant={diff > 0 && o.equivalent ? "primary" : "secondary"} onClick={() => { if (comp) { A.replaceComp(it.id, comp.id, o.patch); onDone(comp.id); } onClose(); }}>Use this</Btn>}
        </div>
      </li>
    );
  };
  return (
    <Drawer open={!!comp} onClose={onClose} title={comp ? "Replace " + KIND_LABEL[comp.kind].toLowerCase() : ""} sub={comp ? `${comp.title} · now ${eur(comp.cost)} from ${comp.supplier}` : ""} width={620}>
      {comp?.kind === "hotel" && (
        <Notice tone="info" title="Equivalent offers first">
          Same property, room, board and cancellation terms across Hotelbeds, WebBeds, RateHawk and Expedia TAAP. Non-equivalent rates are listed separately. Illustrative rates, not live availability.
        </Notice>
      )}
      {eq.length > 0 && <h4 className="tv-h4">Equivalent offers</h4>}
      <ul className="tv-opts">{eq.map(row)}</ul>
      {rest.length > 0 && <h4 className="tv-h4">{comp?.kind === "hotel" ? "Other rates and hotels in " + comp.city : "Options"}</h4>}
      <ul className="tv-opts">{rest.map(row)}</ul>
      {!opts.length && <Empty title="No alternatives in the demo catalogue" />}
    </Drawer>
  );
}

function AddDrawer({ it, kind, onClose }: { it: Itinerary; kind: Kind | null; onClose: () => void }) {
  const last = sortComponents(it.components).slice(-1)[0];
  const city = last?.city || last?.to || "Rome";
  const [date, setDate] = useState(it.start);
  const [custom, setCustom] = useState({ title: "", cost: "" });
  useEffect(() => setDate(it.start), [kind, it.start]);
  if (!kind) return <Drawer open={false} onClose={onClose} title="">{null}</Drawer>;
  const add = (c: Omit<Component, "id">) => { A.addComp(it.id, c); onClose(); };
  const base = { pax: it.pax, status: "quote" as const, start: date };
  let list: { key: string; title: string; detail: string; supplier: string; cost: number; make: () => Omit<Component, "id"> }[] = [];
  if (kind === "hotel") list = PROPERTIES.slice(0, 40).filter((p) => ["Rome", "Naples", "Barcelona", city].includes(p.city)).map((p) => ({ key: p.id, title: p.name, detail: `${p.city}, ${p.offers[0].room}, from ${p.offers[0].supplier}`, supplier: p.offers[0].supplier, cost: Math.round(p.offers[0].net / p.nights), make: () => ({ ...base, kind: "hotel", title: `${p.name}, ${p.city}`, detail: `${p.offers[0].room}, ${p.offers[0].board.toLowerCase()}`, supplier: p.offers[0].supplier, end: addDays(date, 2), city: p.city, cost: Math.round((p.offers[0].net / p.nights) * 2), propertyId: p.id, room: p.offers[0].room, board: p.offers[0].board, cancel: p.offers[0].cancel, photo: p.photo, at: p.at }) }));
  if (kind === "flight") list = FLIGHTS.filter((f) => f.date).map((f) => ({ key: f.id, title: `${f.airline} ${f.code}`, detail: `${f.from} ${f.dep} to ${f.to} ${f.arr}`, supplier: f.airline, cost: f.fare, make: () => ({ ...base, kind: "flight", title: `${f.from} to ${f.to}`, detail: `${f.airline} ${f.code}, ${f.cabin.toLowerCase()}`, supplier: f.airline, time: f.dep, arrive: f.arr, from: ({ DUB: "Dublin", FCO: "Rome", BCN: "Barcelona" } as Record<string, string>)[f.from] || f.from, to: ({ DUB: "Dublin", FCO: "Rome", BCN: "Barcelona" } as Record<string, string>)[f.to] || f.to, cost: f.fare }) }));
  if (kind === "rail") list = RAIL.map((r) => ({ key: r.id, title: r.train, detail: `${r.from} ${r.dep} to ${r.to} ${r.arr}`, supplier: r.operator, cost: r.fare, make: () => ({ ...base, kind: "rail", title: `${r.train.split(" ")[0]}, ${r.from} to ${r.to}`, detail: r.cls, supplier: r.operator, time: r.dep, arrive: r.arr, from: "Rome", to: "Naples", cost: r.fare }) }));
  if (kind === "transfer") list = TRANSFERS.map((x) => ({ key: x.id, title: x.title, detail: `${x.city}. ${x.detail}`, supplier: x.supplier, cost: x.price, make: () => ({ ...base, kind: "transfer", title: x.title, detail: x.detail, supplier: x.supplier, city: x.city, time: "12:00", cost: x.price }) }));
  if (kind === "excursion") list = EXCURSIONS.map((x) => ({ key: x.id, title: x.title, detail: `${x.city}. ${x.detail}`, supplier: x.supplier, cost: x.price * (it.pax / 2), make: () => ({ ...base, kind: "excursion", title: x.title, detail: x.detail, supplier: x.supplier, city: x.city, time: "09:00", cost: x.price * (it.pax / 2) }) }));
  if (kind === "cruise") list = CRUISES.slice(0, 6).map((c) => ({ key: c.id, title: `${c.ship}, ${c.name}`, detail: `${fmtDate(c.start)}, ${c.nights} nights`, supplier: c.line, cost: c.cabins[0].pp * it.pax, make: () => ({ ...base, kind: "cruise", start: c.start, end: addDays(c.start, c.nights), title: `${c.ship}, ${c.from} to ${c.to}`, detail: `${c.cabins[0].type} cabin`, supplier: c.line, from: c.from, to: c.to, cruiseId: c.id, cost: c.cabins[0].pp * it.pax, ports: c.ports.map((p) => p.port), time: "18:00" }) }));
  if (kind === "car") list = [{ key: "car1", title: "Compact car, 3 days", detail: "Pick up and drop off at the hotel. Full insurance", supplier: "Europcar", cost: 186, make: () => ({ ...base, kind: "car", title: "Car hire, compact", detail: "Full insurance, unlimited km", supplier: "Europcar", end: addDays(date, 3), city, cost: 186 }) }];
  if (kind === "insurance") list = [{ key: "ins1", title: "Single trip, Europe, 2 adults", detail: "Medical €10m, cancellation €7,500 each", supplier: "Blue Insurances", cost: 98, make: () => ({ ...base, kind: "insurance", title: "Travel insurance, single trip Europe", detail: "Medical €10m, cancellation €7,500 each", supplier: "Blue Insurances", start: it.start, cost: 98 }) }];
  return (
    <Drawer open={!!kind} onClose={onClose} title={"Add " + KIND_LABEL[kind].toLowerCase()} sub="Illustrative suppliers and fictional availability" width={600}>
      {kind !== "cruise" && kind !== "insurance" && (
        <div className="tv-form-2">
          <Field label="Date"><input type="date" value={date} min={it.start} max={it.end} onChange={(e) => setDate(e.target.value)} /></Field>
        </div>
      )}
      {kind === "custom" ? (
        <div className="tv-form">
          <Field label="What is it"><input value={custom.title} onChange={(e) => setCustom({ ...custom, title: e.target.value })} placeholder="Private cookery class in Trastevere" /></Field>
          <Field label="Net cost, €"><input inputMode="numeric" value={custom.cost} onChange={(e) => setCustom({ ...custom, cost: e.target.value.replace(/[^0-9]/g, "") })} /></Field>
          <Btn variant="primary" disabled={!custom.title} onClick={() => add({ ...base, kind: "custom", title: custom.title, detail: "Custom arrangement", supplier: "Direct", city, cost: Number(custom.cost) || 0 })}>Add to the trip</Btn>
        </div>
      ) : (
        <ul className="tv-opts">
          {list.map((o) => (
            <li key={o.key} className="tv-opt">
              <div className="tv-opt-main">
                <b>{o.title}</b>
                <span>{o.detail}</span>
                <span className="tv-comp-meta"><span>{o.supplier}</span></span>
              </div>
              <div className="tv-opt-end">
                <b className="tv-money">{eur(o.cost)}</b>
                <Btn size="sm" variant="primary" onClick={() => add(o.make())}>Add</Btn>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Drawer>
  );
}

/* ── compare two complete itineraries ────────────────────────────────── */
function Compare({ it, options, onOpen, onMake }: { it: Itinerary; options: Itinerary[]; onOpen: (id: string) => void; onMake: () => void }) {
  const [otherId, setOtherId] = useState(options[0]?.id || "");
  const other = options.find((o) => o.id === otherId) || options[0];
  if (!other)
    return (
      <Card>
        <Empty title="Only one option so far" sub="Generate an alternative to compare two complete trips side by side." action={<Btn variant="primary" onClick={onMake}>Generate alternative</Btn>} />
      </Card>
    );
  const cols = [it, other];
  return (
    <div className="tv-compare">
      <div className="tv-compare-bar">
        <span>Comparing with</span>
        <select value={other.id} onChange={(e) => setOtherId(e.target.value)} aria-label="Option to compare">
          {options.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
        </select>
        <div className="ui-spacer" />
        <Btn size="sm" onClick={onMake}>Generate another</Btn>
      </div>
      <div className="tv-compare-grid">
        {cols.map((c, ci) => {
          const t = totals(c);
          const o = totals(cols[1 - ci]);
          return (
            <Card key={c.id} title={ci === 0 ? "Option A: " + c.name : c.name} meta={`${fmtRange(c.start, c.end)} · v${c.version}`} actions={ci === 1 && <Btn size="sm" variant="primary" onClick={() => onOpen(c.id)}>Open this option</Btn>}>
              <div className="tv-big is-3">
                <div><span>Sell</span><b>{eur(t.sell)}</b><small className={t.sell < o.sell ? "is-up" : ""}>{t.sell === o.sell ? "same" : t.sell < o.sell ? `${eur(o.sell - t.sell)} cheaper` : `${eur(t.sell - o.sell)} dearer`}</small></div>
                <div><span>Profit</span><b>{eur(t.profit)}</b><small>{pct(t.margin)}</small></div>
                <div><span>Budget</span><b>{t.budgetLeft >= 0 ? eur(t.budgetLeft) : "-" + eur(-t.budgetLeft)}</b><small>{t.budgetLeft >= 0 ? "left" : "over"}</small></div>
              </div>
              <ul className="tv-cmp-list">
                {sortComponents(c.components).map((x) => {
                  const same = cols[1 - ci].components.some((y) => y.title === x.title && y.cost === x.cost && y.room === x.room);
                  return (
                    <li key={x.id} className={same ? "" : "is-diff"}>
                      <Glyph d={KIND_ICON[x.kind]} size={14} />
                      <span>{x.title}{x.room ? `, ${x.room.toLowerCase()}` : ""}</span>
                      <b>{eur(x.cost)}</b>
                    </li>
                  );
                })}
              </ul>
              <div className="tv-qacts">
                <Btn size="sm" onClick={() => A.openProposal({ itineraryId: c.id })}>Preview proposal</Btn>
              </div>
            </Card>
          );
        })}
      </div>
      <p className="tv-faint">Rows that differ between the two options are highlighted.</p>
    </div>
  );
}
