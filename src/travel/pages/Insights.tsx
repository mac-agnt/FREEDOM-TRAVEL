/* Business Intelligence: Ciara's view of both brands. Every chart drills down
   to the records behind it. The twelve-month line joins bookings made in Pulse
   with the agency's booking history (traveller trip records), so it is the
   same picture every time the demo opens. All figures are fictional. */
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { Avatar, Btn, Card, Chip, Drawer, Empty, PageHead } from "../../components/ui";
import { go, inBrand, useTravel, type TState } from "../store";
import { GROUPS, PROPERTIES, staffName } from "../catalog";
import { BarList, Columns, Funnel, LineChart } from "../charts";
import { BookingChip, Meter, StageChip } from "../kit";
import { addDays, cls, daysBetween, eur, eurK, fmtDate, monthName, MONTHS_LONG, pct, todayISO } from "../util";
import type { Booking, Enquiry, TripType } from "../types";
import { Face } from "./System";
import "./growth.css";

const ALB = "Albanian Riviera";
const MARGIN: Partial<Record<TripType, number>> = { Cruise: 0.13, Escorted: 0.2, Luxury: 0.19, Honeymoon: 0.18 };
const hash = (x: string) => [...x].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);

type Month = { y: number; m: number; key: string; label: string; rev: number; gp: number; histRev: number; histTrips: number; bookings: Booking[] };

function series(s: TState): Month[] {
  const f = inBrand(s);
  const today = todayISO();
  const ty = Number(today.slice(0, 4)), tm = Number(today.slice(5, 7));
  // History: each past trip was booked three to six months before it left. Average the last three years.
  const base = Array.from({ length: 12 }, () => ({ rev: 0, gp: 0, n: 0 }));
  s.travellers.filter(f).forEach((t) =>
    t.trips.filter((x) => x.year >= ty - 3 && x.year <= ty - 1).forEach((x) => {
      const lead = 3 + ((hash(x.dest) + x.year) % 4);
      const moy = (((x.month - 1 - lead) % 12) + 12) % 12;
      base[moy].rev += x.spend / 3;
      base[moy].gp += (x.spend * (MARGIN[x.type] ?? 0.16)) / 3;
      base[moy].n += 1 / 3;
    }),
  );
  const bookings = s.bookings.filter(f);
  return Array.from({ length: 12 }, (_, i) => {
    const k = ty * 12 + (tm - 1) - (11 - i);
    const y = Math.floor(k / 12), m = (k % 12) + 1;
    const key = `${y}-${String(m).padStart(2, "0")}`;
    const bk = bookings.filter((b) => b.created.startsWith(key));
    const b = base[m - 1];
    return {
      y, m, key, label: monthName(m), bookings: bk, histRev: Math.round(b.rev), histTrips: Math.round(b.n),
      rev: Math.round(b.rev + bk.reduce((n, x) => n + x.sell, 0)),
      gp: Math.round(b.gp + bk.reduce((n, x) => n + x.sell - x.cost, 0)),
    };
  });
}

export default function Insights() {
  const s = useTravel();
  const f = inBrand(s);
  // Helios's attribution answer lands here; channels live on Marketing.
  useEffect(() => {
    if (s.focus.tab === "attribution") go("Marketing", { tab: "attribution" });
  }, [s.focus]);
  const months = useMemo(() => series(s), [s]);
  const [month, setMonth] = useState<number | null>(null);
  const [dest, setDest] = useState<string | null>(null);
  const [stage, setStage] = useState<string | null>(null);

  const enq = s.enquiries.filter(f);
  const bookings = s.bookings.filter(f);
  const quotes = s.quotes.filter(f);
  const today = todayISO();
  const ty = Number(today.slice(0, 4));
  const brandText = s.brand === "all" ? "Freedom Travel and Solo Travel" : s.brand === "freedom" ? "Freedom Travel" : "Solo Travel";
  const yRev = months.reduce((n, x) => n + x.rev, 0);
  const yGp = months.reduce((n, x) => n + x.gp, 0);

  /* destinations: booked now against what travelled last year */
  const destRows = useMemo(() => {
    const by: Record<string, { now: number; last: number; n: number }> = {};
    bookings.forEach((b) => {
      by[b.dest] = by[b.dest] || { now: 0, last: 0, n: 0 };
      by[b.dest].now += b.sell;
      by[b.dest].n++;
    });
    s.travellers.filter(f).forEach((t) => t.trips.filter((x) => x.year === ty - 1).forEach((x) => {
      by[x.dest] = by[x.dest] || { now: 0, last: 0, n: 0 };
      by[x.dest].last += x.spend;
    }));
    return Object.entries(by).map(([k, v]) => ({ k, ...v })).sort((a, b) => b.now - a.now || b.last - a.last).slice(0, 10);
  }, [bookings, s.travellers, f, ty]);

  /* consultants */
  const people = useMemo(() => {
    const ids = Array.from(new Set([...enq.map((e) => e.consultant), ...bookings.map((b) => b.consultant)])).filter(Boolean);
    return ids
      .map((id) => {
        const e = enq.filter((x) => x.consultant === id);
        const b = bookings.filter((x) => x.consultant === id);
        const rev = b.reduce((n, x) => n + x.sell, 0);
        const gp = b.reduce((n, x) => n + x.sell - x.cost, 0);
        const won = e.filter((x) => x.bookingId || x.stage === "booked" || x.stage === "deposit").length;
        return { id, enq: e.length, quotes: quotes.filter((q) => q.consultant === id).length, bookings: b.length, conv: e.length ? (won / e.length) * 100 : 0, rev, gp, margin: rev ? (gp / rev) * 100 : 0 };
      })
      .sort((a, b) => b.gp - a.gp);
  }, [enq, bookings, quotes]);

  /* funnel */
  const quoted = (e: Enquiry) => !!e.quoteId || ["quoted", "followup", "deposit", "booked"].includes(e.stage);
  const booked = (e: Enquiry) => !!e.bookingId || e.stage === "booked" || e.stage === "deposit";
  const funnel = [
    { key: "all", label: "enquiries", value: enq.length },
    { key: "quoted", label: "quoted", value: enq.filter(quoted).length },
    { key: "booked", label: "booked", value: enq.filter(booked).length },
  ];
  const stageList = stage === "quoted" ? enq.filter(quoted) : stage === "booked" ? enq.filter(booked) : stage === "all" ? enq : [];

  const pickedMonth = month !== null ? months[month] : null;

  return (
    <div className="ui-page is-wide">
      <PageHead title="Business Intelligence" sub={`Last 12 months · ${brandText} · ${eurK(yRev)} sales, ${eurK(yGp)} gross profit`} />

      <Card title="Sales and gross profit by month" meta="By the month a booking was made. Click a month to see its bookings." className="gr-ins">
        <LineChart
          labels={months.map((x) => x.label)}
          series={[
            { key: "rev", label: "Sales", color: "var(--accent)", values: months.map((x) => x.rev) },
            { key: "gp", label: "Gross profit", color: "var(--ok)", values: months.map((x) => x.gp) },
          ]}
          fmt={eur}
          picked={month}
          onPick={(i) => setMonth(month === i ? null : i)}
          height={210}
        />
        {pickedMonth && (
          <div className="gr-drill">
            <div className="gr-drill-head">
              <b>{MONTHS_LONG[pickedMonth.m - 1]} {pickedMonth.y}</b>
              <span className="tv-dim">{eur(pickedMonth.rev)} sales, {eur(pickedMonth.gp)} gross profit</span>
              <div className="ui-spacer" />
              <Btn size="sm" variant="ghost" onClick={() => setMonth(null)}>Close</Btn>
            </div>
            {pickedMonth.bookings.length ? (
              <ul className="gr-list is-tight">
                {pickedMonth.bookings.map((b) => (
                  <li key={b.id}>
                    <button type="button" onClick={() => go("Bookings", { bookingId: b.id })}>
                      <span><b>{b.paxNames[0]}</b><small>{b.ref} · {b.dest} · booked {fmtDate(b.created)}</small></span>
                      <span className="gr-list-end"><b className="tv-money">{eur(b.sell)}</b><small>{eur(b.sell - b.cost)} profit</small></span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="tv-dim">No bookings made in Pulse that month.</p>
            )}
            <p className="tv-faint">Includes {eur(pickedMonth.histRev)} from about {pickedMonth.histTrips} bookings in the agency's history for this month, averaged over three years (demo data).</p>
          </div>
        )}
      </Card>

      <div className="gr-ins2">
        <Card title="By destination" meta="Booked now, against what travelled last year (grey). Click one to see its bookings and enquiries.">
          {destRows.length ? (
            <BarList
              items={destRows.map((r) => ({ key: r.k, label: r.k, sub: `${r.n} booking${r.n === 1 ? "" : "s"} · ${eurK(r.last)} last year`, value: r.now, second: r.last }))}
              fmt={eurK}
              secondLabel="Last year"
              picked={dest}
              onPick={(k) => setDest(k)}
            />
          ) : (
            <Empty title="No bookings for this brand yet" />
          )}
        </Card>
        <Card title="Enquiry to booking" meta={`Across all ${enq.length} enquiries. Click a stage for the list.`}>
          <Funnel stages={funnel} picked={stage} onPick={(k) => setStage(stage === k ? null : k)} />
          {stage && (
            <ul className="gr-list is-tight gr-funnel-list">
              {stageList.slice(0, 8).map((e) => (
                <li key={e.id}>
                  <button type="button" onClick={() => go("Enquiries", { enquiryId: e.id })}>
                    <span><b>{s.travellers.find((t) => t.id === e.travellerId)?.name}</b><small>{e.ref} · {e.destination}</small></span>
                    <StageChip stage={e.stage} />
                  </button>
                </li>
              ))}
              {stageList.length > 8 && (
                <li><button type="button" className="tv-link gr-more" onClick={() => go("Enquiries")}>All {stageList.length} in Enquiries</button></li>
              )}
            </ul>
          )}
        </Card>
      </div>

      <Card pad={false} title="By consultant" meta="Click a consultant to open their pipeline." className="gr-table-card">
        <div className="ui-table" style={{ "--cols": "minmax(170px,1.6fr) repeat(7, minmax(68px,1fr))" } as CSSProperties}>
          <div className="ui-tr is-head">
            <span className="ui-td">Consultant</span>
            <span className="ui-td is-end">Enquiries</span>
            <span className="ui-td is-end">Quotes</span>
            <span className="ui-td is-end">Bookings</span>
            <span className="ui-td is-end">Conversion</span>
            <span className="ui-td is-end">Revenue</span>
            <span className="ui-td is-end">Gross profit</span>
            <span className="ui-td is-end">Avg margin</span>
          </div>
          {people.map((p) => (
            <div key={p.id} className="ui-tr is-click" onClick={() => go("Enquiries", { filter: p.id })} role="button" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && go("Enquiries", { filter: p.id })}>
              <span className="ui-td"><span className="ui-who"><Avatar name={staffName(p.id)} size={26} /><span><b>{staffName(p.id)}</b></span></span></span>
              <span className="ui-td is-end">{p.enq}</span>
              <span className="ui-td is-end">{p.quotes}</span>
              <span className="ui-td is-end">{p.bookings}</span>
              <span className="ui-td is-end">{pct(p.conv, 0)}</span>
              <span className="ui-td is-end">{eur(p.rev)}</span>
              <span className="ui-td is-end tv-money">{eur(p.gp)}</span>
              <span className="ui-td is-end">{pct(p.margin)}</span>
            </div>
          ))}
        </div>
      </Card>

      <Demand />

      {s.brand !== "freedom" && <SoloFill />}

      <DestDrawer dest={dest} onClose={() => setDest(null)} />
    </div>
  );
}

/* ── Demand Intelligence: the Albania story ───────────────────────────── */
function Demand() {
  const s = useTravel();
  const today = todayISO();
  const all = s.enquiries.filter(inBrand(s));
  const alb = all.filter((e) => e.destination === ALB);
  if (!alb.length)
    return (
      <Card title="Demand Intelligence" className="gr-demand">
        <Empty title="Nothing unusual for this brand" sub="Albania demand shows on Freedom Travel." />
      </Card>
    );
  const thisQ = alb.filter((e) => e.created >= addDays(today, -90)).length;
  const lastQ = alb.filter((e) => e.created < addDays(today, -90) && e.created >= addDays(today, -180)).length;
  const ig = alb.filter((e) => e.source === "Instagram").length;
  const won = alb.filter((e) => e.bookingId || e.stage === "booked").length;
  const rest = all.filter((e) => e.destination !== ALB);
  const conv = (won / alb.length) * 100;
  const agencyConv = rest.length ? (rest.filter((e) => e.bookingId || e.stage === "booked" || e.stage === "deposit").length / rest.length) * 100 : 0;
  const lag = (xs: Enquiry[]) => {
    const d = xs.map((e) => {
      const q = s.quotes.find((x) => x.id === e.quoteId);
      return q?.sent ? Math.max(0, daysBetween(e.created, q.sent)) : null;
    }).filter((x): x is number => x !== null);
    return d.length ? d.reduce((a, b) => a + b, 0) / d.length : null;
  };
  const albLag = lag(alb), restLag = lag(rest);
  const waiting = alb.filter((e) => !e.quoteId && e.stage !== "lost");
  const oldest = waiting.length ? Math.max(...waiting.map((e) => daysBetween(e.created, today))) : 0;
  const props = PROPERTIES.filter((p) => p.country === "Albania");
  const rooms = props.reduce((n, p) => n + p.offers.reduce((k, o) => k + o.available, 0), 0);
  // Fortnights over the last twelve weeks, for the rise.
  const weeks = Array.from({ length: 6 }, (_, i) => {
    const end = addDays(today, -(5 - i) * 14), start = addDays(end, -14);
    return { label: i === 5 ? "Now" : `${(5 - i) * 2}w`, n: alb.filter((e) => e.created > start && e.created <= end).length };
  });
  return (
    <Card title="Demand Intelligence" meta="What the enquiries say that the bookings do not yet" className="gr-demand">
      <div className="gr-demand-grid">
        <section className="gr-signal">
          <h4>Albania enquiries are up</h4>
          <p>
            <b>{thisQ}</b> enquiries for the Albanian Riviera this quarter, against {lastQ || "none"} the quarter before. <b>{ig}</b> of the {alb.length} came from Instagram, most through the campaign Darragh is running.
          </p>
          <Columns labels={weeks.map((w) => w.label)} values={weeks.map((w) => w.n)} height={92} fmt={(n) => `${n} enquiries`} colors={["var(--accent)", "var(--dim)"]} />
        </section>
        <section className="gr-signal is-warn">
          <h4>Conversion is low</h4>
          <p>
            <b>{pct(conv, 0)}</b> of Albania enquiries have booked, against {pct(agencyConv, 0)} for everything else.
            {albLag !== null && restLag !== null && albLag > restLag
              ? ` Quotes go out ${albLag.toFixed(1)} days after the enquiry on average, against ${restLag.toFixed(1)} days elsewhere.`
              : ""}
            {waiting.length ? ` ${waiting.length} still have no quote, the oldest waiting ${oldest} days.` : ""}
          </p>
          <p className="tv-dim">
            No Albania product is held in Supplier Search: {props.length} hotels on bedbank rates only ({rooms} rooms showing in the demo), with nothing on allocation for June or September, so every quote is built from scratch.
          </p>
          <Meter value={conv} max={Math.max(agencyConv, conv, 1)} tone="warn" />
        </section>
      </div>
      <div className="gr-rec">
        <Face name="Business Analyst" state="complete" size={44} hero />
        <div className="gr-rec-body">
          <small>Business Analyst recommends</small>
          <b>Hold 20 rooms in Ksamil for June and September; brief consultants; run the Albania audience</b>
          <span className="tv-dim">Held rooms let a consultant quote the same day. The audience is the enquirers and past beach customers who gave marketing consent.</span>
          <div className="tv-row gr-rec-acts">
            <Btn variant="primary" onClick={() => go("Marketing", { tab: "audiences" })}>Run the Albania audience</Btn>
            <Btn onClick={() => go("Enquiries")}>Open the enquiries</Btn>
            <Btn onClick={() => go("Suppliers", { tab: "hotels" })}>Find rooms in Ksamil</Btn>
          </div>
        </div>
      </div>
    </Card>
  );
}

/* ── Solo Travel group fill ───────────────────────────────────────────── */
function SoloFill() {
  const s = useTravel();
  const rows = GROUPS.flatMap((g) => g.dates.map((d) => ({ g, d, booked: s.groupBooked[d.id] ?? d.booked })));
  const seats = rows.reduce((n, r) => n + r.d.capacity, 0);
  const sold = rows.reduce((n, r) => n + r.booked, 0);
  return (
    <Card title="Solo Travel group departures" meta={`${sold} of ${seats} places sold across ${rows.length} dates · no single supplement on any of them`} className="gr-solo">
      <ul className="gr-fill">
        {rows.map(({ g, d, booked }) => {
          const fill = (booked / d.capacity) * 100;
          const left = d.capacity - booked;
          return (
            <li key={d.id}>
              <span className="gr-fill-name">
                <b>{g.name}</b>
                <small>{fmtDate(d.start)} · {d.leader} · {eur(d.price)}</small>
              </span>
              <span className="gr-fill-bar">
                <Meter value={booked} max={d.capacity} tone={left === 0 ? "ok" : fill >= 75 ? "accent" : "warn"} />
                <small>{booked} of {d.capacity}</small>
              </span>
              <span className="gr-fill-end">
                {left === 0 ? <Chip tone="ok">Full</Chip> : <Chip tone={left <= 3 ? "warn" : "neutral"}>{left} left</Chip>}
                {d.singleSupp === 0 && <Chip tone="accent">No single supplement</Chip>}
              </span>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

/* ── destination drill-down ───────────────────────────────────────────── */
function DestDrawer({ dest, onClose }: { dest: string | null; onClose: () => void }) {
  const s = useTravel();
  if (!dest) return null;
  const f = inBrand(s);
  const bookings = s.bookings.filter(f).filter((b) => b.dest === dest);
  const enq = s.enquiries.filter(f).filter((e) => e.destination === dest);
  const rev = bookings.reduce((n, b) => n + b.sell, 0);
  const gp = bookings.reduce((n, b) => n + b.sell - b.cost, 0);
  return (
    <Drawer open={!!dest} onClose={onClose} title={dest} sub={`${bookings.length} bookings · ${enq.length} enquiries`} width={600}>
      <div className="tv-big is-3">
        <div><span>Revenue</span><b>{eur(rev)}</b><small>booked now</small></div>
        <div><span>Gross profit</span><b>{eur(gp)}</b><small>{rev ? pct((gp / rev) * 100) + " margin" : "No bookings"}</small></div>
        <div><span>Open enquiries</span><b>{enq.filter((e) => !e.bookingId && e.stage !== "lost").length}</b><small>of {enq.length}</small></div>
      </div>
      <h4 className="tv-h4">Bookings</h4>
      {bookings.length ? (
        <ul className="gr-list">
          {bookings.map((b) => (
            <li key={b.id}>
              <button type="button" onClick={() => go("Bookings", { bookingId: b.id })}>
                <span><b>{b.paxNames[0]}</b><small>{b.ref} · departs {fmtDate(b.depart)}</small></span>
                <span className="gr-list-end"><b className="tv-money">{eur(b.sell)}</b><small>{eur(b.sell - b.cost)} profit</small></span>
                <BookingChip status={b.status} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="tv-dim">No bookings yet.</p>
      )}
      <h4 className="tv-h4">Enquiries</h4>
      {enq.length ? (
        <ul className="gr-list">
          {enq.map((e) => (
            <li key={e.id}>
              <button type="button" onClick={() => go("Enquiries", { enquiryId: e.id })}>
                <span><b>{s.travellers.find((t) => t.id === e.travellerId)?.name}</b><small>{e.ref} · {e.source} · {fmtDate(e.created)}</small></span>
                <span className={cls("gr-list-end")}><small>{staffName(e.consultant) || "Unassigned"}</small></span>
                <StageChip stage={e.stage} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="tv-dim">No enquiries.</p>
      )}
    </Drawer>
  );
}
