/* Supplier Search: one place to compare accommodation across bedbanks, cruises
   across lines, and the flights, rail, transfers and excursions around them.
   Everything is illustrative demo inventory; nothing is live or bookable. */
import { useMemo, useState } from "react";
import { Btn, Card, Chip, Drawer, Empty, PageHead, Seg, SearchField } from "../../components/ui";
import LiveMap, { type MapPlace } from "../../components/LiveMap";
import { A, go, useTravel, toast } from "../store";
import { nightsOf, sortComponents, totals } from "../calc";
import { BEDBANKS, CRUISES, EXCURSIONS, FLIGHTS, PROPERTIES, RAIL, SUPPLIERS, TRANSFERS } from "../catalog";
import { Glyph, KIND_ICON, Notice, Photo, Field } from "../kit";
import { addDays, cls, eur, fmtDate, fmtRange, monthName, monthOf } from "../util";
import type { Component, Cruise, Itinerary, Offer, Property } from "../types";

type Tab = "hotels" | "cruises" | "flights" | "rail" | "transfers" | "excursions";

const ILLUSTRATIVE = "These are illustrative supplier options. Do not imply confirmed commercial relationships or API access.";

export default function Suppliers() {
  const s = useTravel();
  const [tab, setTab] = useState<Tab>((s.focus.tab as Tab) || "hotels");
  const it = s.itineraries.find((i) => i.id === s.activeItinerary);
  return (
    <div className="ui-page is-wide">
      <PageHead
        title="Supplier Search"
        sub={`${PROPERTIES.length} properties across ${BEDBANKS.length} bedbanks, ${CRUISES.length} sailings, flights, rail, transfers and excursions in one search`}
        actions={it && <Btn onClick={() => go("Builder", { itineraryId: it.id })}>Back to {it.name.length > 28 ? "the itinerary" : it.name}</Btn>}
      >
        <Seg
          label="What to search"
          value={tab}
          onPick={(v) => setTab(v as Tab)}
          items={[
            { id: "hotels", label: "Accommodation" },
            { id: "cruises", label: "Cruises" },
            { id: "flights", label: "Flights" },
            { id: "rail", label: "Rail" },
            { id: "transfers", label: "Transfers" },
            { id: "excursions", label: "Excursions" },
          ]}
        />
        {it && <span className="tv-head-note">Adding to: <b>{it.name}</b></span>}
      </PageHead>
      {tab === "hotels" && <Hotels it={it} />}
      {tab === "cruises" && <Cruises it={it} />}
      {tab !== "hotels" && tab !== "cruises" && <Simple tab={tab} it={it} />}
      <p className="tv-faint tv-disclaim">{ILLUSTRATIVE} Rates are fictional demonstration data, not live pricing or availability.</p>
    </div>
  );
}

/* ── accommodation ────────────────────────────────────────────────────── */
function Hotels({ it }: { it?: Itinerary }) {
  const cities = Array.from(new Set(PROPERTIES.map((p) => p.city)));
  const fromIt = it ? sortComponents(it.components).find((c) => c.kind === "hotel") : undefined;
  const [city, setCity] = useState(fromIt?.city || "Rome");
  const [q, setQ] = useState("");
  const [nonEq, setNonEq] = useState(true);
  const [sort, setSort] = useState<"price" | "rating" | "spread">("price");
  const props = PROPERTIES.filter((p) => p.city === city && (!q || (p.name + p.style + p.features.join(" ")).toLowerCase().includes(q.toLowerCase())));
  const best = (p: Property) => Math.min(...p.offers.filter((o) => o.equivalent).map((o) => o.net));
  const spread = (p: Property) => {
    const eq = p.offers.filter((o) => o.equivalent).map((o) => o.net);
    return eq.length > 1 ? Math.max(...eq) - Math.min(...eq) : 0;
  };
  const inIt = it?.components.find((c) => c.kind === "hotel" && c.city === city);
  // The hotel already in the trip leads, so its rates across bedbanks are the first thing you compare.
  const lead = (p: Property) => (inIt && (inIt.propertyId === p.id || inIt.title.includes(p.name)) ? 0 : 1);
  const list = [...props].sort((a, b) => lead(a) - lead(b) || (sort === "price" ? best(a) - best(b) : sort === "rating" ? b.rating - a.rating : spread(b) - spread(a)));
  return (
    <>
      <div className="tv-search">
        <Field label="Destination">
          <select value={city} onChange={(e) => setCity(e.target.value)}>
            {cities.map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Dates">
          <input readOnly value={inIt ? fmtRange(inIt.start, inIt.end as string) : `${props[0]?.nights || 3} nights, flexible`} />
        </Field>
        <Field label="Room">
          <input readOnly value={`${it?.pax || 2} adults, 1 room`} />
        </Field>
        <div className="tv-search-q">
          <SearchField value={q} onChange={setQ} placeholder="Filter by name, style or feature" />
        </div>
      </div>
      <div className="tv-toolbar">
        <span className="tv-dim">{list.length} properties in {city}, {list.reduce((a, p) => a + p.offers.length, 0)} rates from {BEDBANKS.join(", ")}</span>
        <div className="ui-spacer" />
        <Seg size="sm" label="Sort" value={sort} onPick={(v) => setSort(v as typeof sort)} items={[{ id: "price", label: "Lowest price" }, { id: "rating", label: "Rating" }, { id: "spread", label: "Biggest spread" }]} />
        <Btn size="sm" variant="ghost" onClick={() => setNonEq(!nonEq)}>{nonEq ? "Hide" : "Show"} non-equivalent rates</Btn>
      </div>
      {!list.length && <Card><Empty title="Nothing matches" sub="Try another destination or clear the filter." /></Card>}
      <div className="tv-props">
        {list.map((p, i) => (
          <PropertyCard key={p.id} p={p} i={i} it={it} inIt={inIt} showNonEq={nonEq} />
        ))}
      </div>
    </>
  );
}

function PropertyCard({ p, i, it, inIt, showNonEq }: { p: Property; i: number; it?: Itinerary; inIt?: Component; showNonEq: boolean }) {
  const eq = p.offers.filter((o) => o.equivalent).sort((a, b) => a.net - b.net);
  const other = p.offers.filter((o) => !o.equivalent).sort((a, b) => a.net - b.net);
  const spread = eq.length > 1 ? eq[eq.length - 1].net - eq[0].net : 0;
  const current = inIt?.propertyId === p.id;
  const use = (o: Offer) => {
    if (!it) return toast("Open an itinerary in the Holiday Builder first", "warn");
    const nights = inIt ? Math.max(1, nightsOf(inIt)) : p.nights;
    const cost = nights === p.nights ? o.net : Math.round((o.net / p.nights) * nights);
    const patch: Partial<Component> = { title: `${p.name}, ${p.city}`, detail: `${o.room}, ${o.board.toLowerCase()}`, supplier: o.supplier, cost, propertyId: p.id, room: o.room, board: o.board, cancel: o.cancel, photo: p.photo, at: p.at };
    if (inIt) A.replaceComp(it.id, inIt.id, patch);
    else A.addComp(it.id, { ...patch, kind: "hotel", start: it.start, end: addDays(it.start, p.nights), city: p.city, pax: it.pax, status: "quote" } as Omit<Component, "id">);
    go("Builder", { itineraryId: it.id });
  };
  const row = (o: Offer, k: number, isEq: boolean) => {
    const isCur = current && inIt?.supplier === o.supplier && inIt?.room === o.room && inIt?.cancel === o.cancel;
    return (
      <div key={o.supplier + k} className={cls("tv-offer", isEq && k === 0 && "is-best", isCur && "is-current")} role="row">
        <span className="tv-offer-sup" role="cell">{o.supplier}</span>
        <span role="cell">{o.room}<small>{o.board}</small></span>
        <span role="cell" className={o.refundable ? "" : "is-bad"}>{o.cancel}<small>{o.taxes}</small></span>
        <span role="cell" className="tv-offer-left">{o.available} left</span>
        <b role="cell" className="tv-money">{eur(o.net)}</b>
        <span role="cell" className="tv-offer-act">
          {isCur ? <Chip tone="info">In the trip</Chip> : <Btn size="sm" variant={isEq && k === 0 ? "primary" : "secondary"} onClick={() => use(o)}>{inIt ? "Use" : "Add"}</Btn>}
        </span>
      </div>
    );
  };
  return (
    <Card pad={false} className="tv-prop" style={{ animationDelay: i * 40 + "ms" }}>
      <div className="tv-prop-grid">
        <Photo src={p.photo} alt={p.name} className="tv-prop-ph" />
        <div className="tv-prop-body">
          <div className="tv-prop-head">
            <div>
              <h3>{p.name}</h3>
              <span className="tv-dim">{"★".repeat(p.stars)} · {p.style} · {p.address}</span>
            </div>
            <div className="tv-prop-score">
              <b>{p.rating.toFixed(1)}</b>
              <small>guest score</small>
            </div>
          </div>
          <div className="tv-row tv-feats">
            {p.features.slice(0, 4).map((f) => <Chip key={f}>{f}</Chip>)}
            {current && <Chip tone="accent">In {it?.name}</Chip>}
          </div>
          <div className="tv-offers" role="table" aria-label={`Rates for ${p.name}`}>
            <div className="tv-offer is-head" role="row">
              <span role="columnheader">Supplier</span>
              <span role="columnheader">Room and board</span>
              <span role="columnheader">Cancellation</span>
              <span role="columnheader">Availability</span>
              <span role="columnheader">Net, {p.nights} nights</span>
              <span />
            </div>
            {eq.map((o, k) => row(o, k, true))}
            {showNonEq && other.length > 0 && (
              <>
                <div className="tv-offer-sep">Not equivalent: different room, board or cancellation terms</div>
                {other.map((o, k) => row(o, k, false))}
              </>
            )}
          </div>
          {spread > 0 && (
            <p className="tv-spread">
              Same room, board and terms: <b>{eur(eq[0].net)}</b> from {eq[0].supplier} to <b>{eur(eq[eq.length - 1].net)}</b> from {eq[eq.length - 1].supplier}, a <b>{eur(spread)}</b> spread.
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}

/* ── cruises ──────────────────────────────────────────────────────────── */
function Cruises({ it }: { it?: Itinerary }) {
  const s = useTravel();
  const [line, setLine] = useState("all");
  const [month, setMonth] = useState("all");
  const [port, setPort] = useState("all");
  const [length, setLength] = useState("all");
  const [solo, setSolo] = useState(false);
  const [open, setOpen] = useState<Cruise | null>(s.focus.tab === "cruises" && it?.components.find((c) => c.kind === "cruise") ? CRUISES.find((c) => c.id === it?.components.find((x) => x.kind === "cruise")?.cruiseId) || null : null);
  const lines = Array.from(new Set(CRUISES.map((c) => c.line)));
  const ports = Array.from(new Set(CRUISES.map((c) => c.from)));
  const months = Array.from(new Set(CRUISES.map((c) => monthOf(c.start)))).sort((a, b) => a - b);
  const list = CRUISES.filter(
    (c) =>
      (line === "all" || c.line === line) &&
      (month === "all" || monthOf(c.start) === Number(month)) &&
      (port === "all" || c.from === port) &&
      (length === "all" || (length === "short" ? c.nights <= 5 : length === "week" ? c.nights >= 6 && c.nights <= 8 : c.nights > 8)) &&
      (!solo || c.cabins.some((x) => x.soloSupp < 1)),
  ).sort((a, b) => a.start.localeCompare(b.start));
  return (
    <>
      <div className="tv-search">
        <Field label="Cruise line">
          <select value={line} onChange={(e) => setLine(e.target.value)}>
            <option value="all">All lines</option>
            {lines.map((l) => <option key={l}>{l}</option>)}
          </select>
        </Field>
        <Field label="Month">
          <select value={month} onChange={(e) => setMonth(e.target.value)}>
            <option value="all">Any month</option>
            {months.map((m) => <option key={m} value={m}>{monthName(m)}</option>)}
          </select>
        </Field>
        <Field label="Sailing from">
          <select value={port} onChange={(e) => setPort(e.target.value)}>
            <option value="all">Any port</option>
            {ports.map((p) => <option key={p}>{p}</option>)}
          </select>
        </Field>
        <Field label="Length">
          <select value={length} onChange={(e) => setLength(e.target.value)}>
            <option value="all">Any length</option>
            <option value="short">Up to 5 nights</option>
            <option value="week">6 to 8 nights</option>
            <option value="long">9 nights or more</option>
          </select>
        </Field>
        <label className="tv-toggle">
          <input type="checkbox" checked={solo} onChange={(e) => setSolo(e.target.checked)} />
          <span>Reduced solo supplement</span>
        </label>
      </div>
      <div className="tv-toolbar">
        <span className="tv-dim">{list.length} sailings. Cruise content and inventory are kept separate on each sailing.</span>
      </div>
      {!list.length && <Card><Empty title="No sailings match" sub="Widen the month or port." /></Card>}
      <div className="tv-cruises">
        {list.map((c, i) => (
          <button key={c.id} type="button" className="tv-cruise" onClick={() => setOpen(c)} style={{ animationDelay: i * 40 + "ms" }}>
            <Photo src={c.photo} alt={c.ship} className="tv-cruise-ph" />
            <span className="tv-cruise-body">
              <span className="tv-dim">{c.line}</span>
              <b>{c.ship}</b>
              <span>{c.name}</span>
              <span className="tv-cruise-route">{c.ports.filter((p) => p.port !== "At sea").map((p) => p.port).filter((p, k, a) => a.indexOf(p) === k).join(", ")}</span>
              <span className="tv-cruise-foot">
                <span>{fmtDate(c.start)} · {c.nights} nights</span>
                <span>from <b>{eur(Math.min(...c.cabins.map((x) => x.pp)))}</b> pp</span>
              </span>
            </span>
          </button>
        ))}
      </div>
      <CruiseDrawer c={open} it={it} onClose={() => setOpen(null)} />
    </>
  );
}

function CruiseDrawer({ c, it, onClose }: { c: Cruise | null; it?: Itinerary; onClose: () => void }) {
  const s = useTravel();
  const [cabin, setCabin] = useState(0);
  const [who, setWho] = useState("tr-brennan");
  const travellers = useMemo(() => s.travellers.slice(0, 40), [s.travellers]);
  if (!c) return <Drawer open={false} onClose={onClose} title="">{null}</Drawer>;
  const cab = c.cabins[Math.min(cabin, c.cabins.length - 1)];
  const pax = it?.pax || 2;
  const places: MapPlace[] = [];
  c.ports.forEach((p, k) => {
    if (p.port !== "At sea" && !places.some((x) => x.key === p.port)) places.push({ key: p.port, name: p.port, at: p.at, color: k === 0 ? "var(--accent)" : "var(--dim)" });
  });
  const pre = PROPERTIES.filter((p) => p.city === c.from).slice(0, 2);
  const post = PROPERTIES.filter((p) => p.city === c.to && c.to !== c.from).slice(0, 2);
  const inIt = it?.components.find((x) => x.kind === "cruise");
  const add = () => {
    if (!it) return toast("Open an itinerary in the Holiday Builder first", "warn");
    const patch: Partial<Component> = { title: `${c.ship}, ${c.from} to ${c.to}`, detail: `${cab.type} cabin. ${c.ports.map((p) => p.port).join(", ")}`, supplier: c.line, cruiseId: c.id, room: cab.type, cost: Math.round(cab.pp * pax), ports: c.ports.map((p) => p.port), photo: c.photo, from: c.from, to: c.to, start: c.start, end: addDays(c.start, c.nights) };
    if (inIt) A.replaceComp(it.id, inIt.id, patch);
    else A.addComp(it.id, { ...patch, kind: "cruise", pax, status: "quote", time: "18:00" } as Omit<Component, "id">);
    onClose();
    go("Builder", { itineraryId: it.id });
  };
  return (
    <Drawer open={!!c} onClose={onClose} title={c.ship} sub={`${c.name} · ${fmtDate(c.start)}, ${c.nights} nights`} width={680}
      actions={
        <>
          {it && <Btn variant="primary" onClick={add}>{inIt ? "Use in " + (it.name.length > 22 ? "the itinerary" : it.name) : "Add to itinerary"}</Btn>}
          <Btn onClick={() => { A.buildAroundCruise(c.id, who); onClose(); }}>Build a holiday around it</Btn>
        </>
      }
    >
      <div className="tv-cruise-hero"><Photo src={c.photo} alt={c.ship} /></div>
      <div className="tv-split2">
        <section>
          <h4 className="tv-h4">Ship and itinerary content <Chip>Widgety, proposed</Chip></h4>
          <p className="tv-prose">{c.content}</p>
          <ol className="tv-ports">
            {c.ports.map((p) => (
              <li key={p.day + p.port}><span>Day {p.day}</span><b>{p.port}</b><small>{p.arrive || p.depart ? [p.arrive && "arrive " + p.arrive, p.depart && "depart " + p.depart].filter(Boolean).join(", ") : "Cruising"}</small></li>
            ))}
          </ol>
        </section>
        <section>
          <h4 className="tv-h4">Availability and price <Chip>{c.supplier}, illustrative</Chip></h4>
          <div className="tv-cabins" role="radiogroup" aria-label="Cabin">
            {c.cabins.map((x, k) => (
              <button key={x.type} type="button" role="radio" aria-checked={k === cabin} className={cls("tv-cabin", k === cabin && "is-on")} onClick={() => setCabin(k)}>
                <b>{x.type}</b>
                <span>{eur(x.pp)} pp · {x.left} left</span>
                <small>Solo: {x.soloSupp < 1 ? `${Math.round(x.soloSupp * 100)}% supplement` : "full supplement"}</small>
              </button>
            ))}
          </div>
          <ul className="tv-costs is-sched">
            <li><span>{cab.type} for {pax}</span><b>{eur(Math.round(cab.pp * pax))}</b></li>
            <li><span>Included</span><b className="tv-dim" style={{ fontWeight: 400 }}>{c.inclusions.slice(0, 2).join(", ")}</b></li>
          </ul>
        </section>
      </div>
      <h4 className="tv-h4">Route</h4>
      <LiveMap places={places} height={200} label={`${c.ship} route`} />
      <h4 className="tv-h4">Build around this sailing</h4>
      <div className="tv-opts-mini">
        {pre.map((p) => <span key={p.id}><b>{p.name}</b> before, {c.from}, from {eur(Math.min(...p.offers.map((o) => o.net)))}</span>)}
        {post.map((p) => <span key={p.id}><b>{p.name}</b> after, {c.to}, from {eur(Math.min(...p.offers.map((o) => o.net)))}</span>)}
        <span>Flights Dublin to {c.from} and {c.to} to Dublin, transfers to and from the terminal.</span>
      </div>
      <Field label="Build it for">
        <select value={who} onChange={(e) => setWho(e.target.value)}>
          {travellers.map((t) => <option key={t.id} value={t.id}>{t.name}, {t.town}</option>)}
        </select>
      </Field>
    </Drawer>
  );
}

/* ── flights, rail, transfers, excursions ─────────────────────────────── */
function Simple({ tab, it }: { tab: Exclude<Tab, "hotels" | "cruises">; it?: Itinerary }) {
  const kind = ({ flights: "flight", rail: "rail", transfers: "transfer", excursions: "excursion" } as const)[tab];
  const rows: { key: string; title: string; detail: string; supplier: string; price: number; tag: string; make: () => Omit<Component, "id"> }[] =
    tab === "flights"
      ? FLIGHTS.map((f) => ({ key: f.id, title: `${f.airline} ${f.code}`, detail: `${f.from} ${f.dep} to ${f.to} ${f.arr}${f.date ? ", " + fmtDate(f.date) : ""}. ${f.cabin}, ${f.bag}`, supplier: f.airline, price: f.fare, tag: f.stops, make: () => ({ kind: "flight", title: `${f.from} to ${f.to}`, detail: `${f.airline} ${f.code}, ${f.cabin.toLowerCase()}, ${f.bag}`, supplier: f.airline, start: f.date || it?.start || "", time: f.dep, arrive: f.arr, from: f.from, to: f.to, pax: it?.pax || 2, cost: f.fare, status: "quote" }) }))
      : tab === "rail"
        ? RAIL.map((r) => ({ key: r.id, title: r.train, detail: `${r.from} ${r.dep} to ${r.to} ${r.arr}. ${r.cls}`, supplier: r.operator, price: r.fare, tag: r.cls, make: () => ({ kind: "rail", title: `${r.train.split(" ")[0]}, ${r.from} to ${r.to}`, detail: r.cls, supplier: r.operator, start: r.date || it?.start || "", time: r.dep, arrive: r.arr, from: r.from.split(" ")[0], to: r.to.split(" ")[0], pax: it?.pax || 2, cost: r.fare, status: "quote" }) }))
        : (tab === "transfers" ? TRANSFERS : EXCURSIONS).map((x) => ({ key: x.id, title: x.title, detail: `${x.city}. ${x.detail}`, supplier: x.supplier, price: x.price, tag: x.tag, make: () => ({ kind, title: x.title, detail: x.detail, supplier: x.supplier, start: it?.start || "", city: x.city, time: "10:00", pax: it?.pax || 2, cost: x.price, status: "quote" }) }));
  const sups = SUPPLIERS.filter((x) => x.kind.toLowerCase().includes(kind === "flight" ? "air" : kind === "rail" ? "rail" : kind === "transfer" ? "transfer" : "excursion"));
  return (
    <>
      <div className="tv-toolbar">
        <span className="tv-dim">{rows.length} options{sups.length ? " from " + sups.map((x) => x.name).join(", ") : ""}</span>
      </div>
      <Card pad={false}>
        <div className="ui-table" style={{ "--cols": "minmax(0,1.3fr) minmax(0,2fr) 120px 110px 100px 90px" } as React.CSSProperties}>
          <div className="ui-tr is-head"><span className="ui-td">Option</span><span className="ui-td">Details</span><span className="ui-td">Supplier</span><span className="ui-td">Notes</span><span className="ui-td">Net</span><span className="ui-td" /></div>
          {rows.map((r) => (
            <div key={r.key} className="ui-tr">
              <span className="ui-td"><span className="tv-row" style={{ flexWrap: "nowrap", gap: 8 }}><Glyph d={KIND_ICON[kind]} size={14} /><b style={{ fontWeight: 500 }}>{r.title}</b></span></span>
              <span className="ui-td tv-dim">{r.detail}</span>
              <span className="ui-td">{r.supplier}</span>
              <span className="ui-td"><Chip>{r.tag}</Chip></span>
              <span className="ui-td tv-money">{eur(r.price)}</span>
              <span className="ui-td"><Btn size="sm" onClick={() => { if (!it) return toast("Open an itinerary in the Holiday Builder first", "warn"); A.addComp(it.id, r.make()); toast(`Added to ${it.name}`); }}>Add</Btn></span>
            </div>
          ))}
        </div>
      </Card>
      {it && <Notice tone="info" title={`Adding to ${it.name}`}>New items land on the trip's first day as quotes. Move them in the Holiday Builder. Current total {eur(totals(it).sell)}.</Notice>}
    </>
  );
}

