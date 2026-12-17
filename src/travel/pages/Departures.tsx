/* Departures: who travels in the next 7, 14 or 30 days, grouped by day, each
   with a readiness check (documents, balance, tasks, passports). Below it, the
   Solo Travel group departures with places, leader and manifest. */
import { useState, type CSSProperties } from "react";
import { Btn, Card, Chip, Empty, PageHead, SectionHead, Seg } from "../../components/ui";
import { A, go, inBrand, useTravel, type TState } from "../store";
import { GROUPS, staffName } from "../catalog";
import { BookingChip, BrandTag, Meter, Notice, Photo } from "../kit";
import { addDays, cls, eur, fmtDate, fmtDay, fmtRange, rel, todayISO } from "../util";
import type { Booking, GroupDate, GroupDeparture } from "../types";
import "./ops.css";

type Check = { key: string; ok: boolean; label: string; tone?: "bad" | "warn" };

/** Same day, three months on: the rule most destinations apply to passports. */
function plusMonths(iso: string, n: number) {
  const [y, m, d] = iso.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1 + n, 1));
  const last = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate();
  t.setUTCDate(Math.min(d, last));
  return t.toISOString().slice(0, 10);
}

function readiness(s: TState, b: Booking, today: string): Check[] {
  const docs = s.docs.filter((d) => d.bookingId === b.id);
  const crit = docs.filter((d) => d.fields.some((f) => f.critical && f.booking !== f.doc));
  const unpaid = s.payments.filter((p) => p.bookingId === b.id && p.kind === "balance" && !p.paid);
  const owed = unpaid.reduce((a, p) => a + p.amount, 0);
  const tasks = b.tasks.filter((t) => !t.done);
  const traveller = s.travellers.find((t) => t.id === b.travellerId);
  const need = plusMonths(b.ret, 3);
  const pp = traveller?.passport || [];
  const short = pp.filter((p) => p.expires < need);
  const out: Check[] = [];
  if (b.docs === "issue" || crit.length)
    out.push({ key: "docs", ok: false, tone: "bad", label: crit.length ? `${crit.map((d) => d.kind).join(", ")} doesn't match the booking` : "Document discrepancy open" });
  else if (b.docs === "pending") out.push({ key: "docs", ok: false, tone: "warn", label: "Documents not checked yet" });
  else out.push({ key: "docs", ok: true, label: b.docs === "released" ? "Travel pack released" : "Documents checked" });
  out.push(
    owed
      ? { key: "bal", ok: false, tone: unpaid.some((p) => p.due < today) ? "bad" : "warn", label: `Balance of ${eur(owed)} not paid` }
      : { key: "bal", ok: true, label: "Balance paid" },
  );
  out.push(tasks.length ? { key: "tasks", ok: false, tone: "warn", label: `${tasks.length} open task${tasks.length > 1 ? "s" : ""}` } : { key: "tasks", ok: true, label: "No open tasks" });
  if (!pp.length) out.push({ key: "pp", ok: false, tone: "warn", label: "No passport details on file" });
  else if (short.length) out.push({ key: "pp", ok: false, tone: "warn", label: `${short.map((p) => p.name).join(", ")}: passport expires ${fmtDate(short[0].expires)}, less than 3 months after return` });
  else out.push({ key: "pp", ok: true, label: `Passport${pp.length > 1 ? "s" : ""} valid to ${fmtDate(need)}` });
  return out;
}

export default function Departures() {
  const s = useTravel();
  const f = inBrand(s);
  const today = todayISO();
  const [days, setDays] = useState<"7" | "14" | "30">("30");
  const end = addDays(today, Number(days));
  const list = s.bookings
    .filter(f)
    .filter((b) => b.depart >= today && b.depart <= end && b.status !== "returned")
    .sort((a, b) => a.depart.localeCompare(b.depart) || a.ref.localeCompare(b.ref));
  const checks = new Map(list.map((b) => [b.id, readiness(s, b, today)]));
  const ready = list.filter((b) => checks.get(b.id)?.every((c) => c.ok)).length;
  const blocked = list.filter((b) => checks.get(b.id)?.some((c) => c.key === "docs" && !c.ok && c.tone === "bad"));
  const byDay: [string, Booking[]][] = [];
  list.forEach((b) => {
    const g = byDay.find(([d]) => d === b.depart);
    if (g) g[1].push(b);
    else byDay.push([b.depart, [b]]);
  });
  const docFor = (b: Booking) => s.docs.find((d) => d.bookingId === b.id && d.fields.some((x) => x.critical && x.booking !== x.doc)) || s.docs.find((d) => d.bookingId === b.id);
  const showGroups = s.brand !== "freedom";

  return (
    <div className="ui-page is-wide">
      <PageHead
        title="Departures"
        sub={`${list.length} departure${list.length === 1 ? "" : "s"} in the next ${days} days · ${ready} ready · ${list.length - ready} with something missing · ${blocked.length} blocked`}
      >
        <Seg label="Window" value={days} onPick={(v) => setDays(v as typeof days)} items={[{ id: "7", label: "7 days" }, { id: "14", label: "14 days" }, { id: "30", label: "30 days" }]} />
        <span className="tv-head-note">From {fmtDate(today)} to {fmtDate(end)}</span>
      </PageHead>

      {blocked.map((b) => {
        const d = docFor(b);
        const diff = d?.fields.filter((x) => x.critical && x.booking !== x.doc) || [];
        const prop = diff.find((x) => /property/i.test(x.label));
        return (
          <Notice
            key={b.id}
            tone="bad"
            title={`${b.paxNames.join(" and ")}, ${b.dest}, departs ${rel(b.depart, today)}: blocked`}
            action={
              d && (
                <Btn variant="primary" onClick={() => go("Documents", { docId: b.id === "bk-gleeson" ? "doc-gleeson-transfer" : d.id })}>
                  Review documents
                </Btn>
              )
            }
          >
            {prop
              ? `The ${d?.kind.toLowerCase()} from ${d?.supplier} says ${prop.doc}. The confirmed hotel is ${prop.booking}. Verity is holding the travel pack until it matches.`
              : d
                ? `${diff.length} critical difference${diff.length === 1 ? "" : "s"} on the ${d.kind.toLowerCase()}. The travel pack is held until it matches.`
                : "A document needs review before travel."}
          </Notice>
        );
      })}

      {!byDay.length && (
        <Card>
          <Empty title={`Nobody departs in the next ${days} days`} sub="Widen the window to see further ahead." action={<Btn onClick={() => setDays("30")}>Show 30 days</Btn>} />
        </Card>
      )}

      <div className="op-days">
        {byDay.map(([day, bs], gi) => (
          <section key={day} className="op-day" style={{ "--i": gi } as CSSProperties}>
            <header className="op-day-head">
              <b>{fmtDay(day)}</b>
              <span>{rel(day, today)}</span>
              <small>{bs.length} departure{bs.length > 1 ? "s" : ""}</small>
            </header>
            <ul className="op-deps">
              {bs.map((b) => {
                const cs = checks.get(b.id) || [];
                const missing = cs.filter((c) => !c.ok);
                const isBlocked = missing.some((c) => c.tone === "bad" && c.key === "docs");
                const balance = missing.find((c) => c.key === "bal");
                const d = docFor(b);
                return (
                  <li key={b.id} className={cls("op-dep", isBlocked && "is-blocked", !missing.length && "is-ready")}>
                    <div className="op-dep-main">
                      <div className="op-dep-top">
                        <button type="button" className="op-dep-name" onClick={() => go("Bookings", { bookingId: b.id })}>
                          {b.paxNames.join(", ")}
                        </button>
                        <BrandTag brand={b.brand} />
                        <BookingChip status={b.status} />
                      </div>
                      <span className="op-dep-sub">
                        {b.ref} · {b.title} · {fmtRange(b.depart, b.ret)} · {b.pax} pax · ops {staffName(b.opsOwner)}
                      </span>
                      <ul className="op-checks" aria-label="Readiness">
                        {cs.map((c) => (
                          <li key={c.key} className={c.ok ? "is-ok" : "is-" + (c.tone || "warn")}>
                            {c.label}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="op-dep-end">
                      {!missing.length ? (
                        <>
                          <Chip tone="ok" dot>Ready</Chip>
                          <Btn size="sm" variant="ghost" onClick={() => go("Bookings", { bookingId: b.id })}>Open booking</Btn>
                        </>
                      ) : isBlocked && d ? (
                        <>
                          <Chip tone="bad" dot>Blocked</Chip>
                          <Btn size="sm" variant="primary" onClick={() => go("Documents", { docId: b.id === "bk-gleeson" ? "doc-gleeson-transfer" : d.id })}>Review documents</Btn>
                        </>
                      ) : balance ? (
                        <>
                          <Chip tone={balance.tone === "bad" ? "bad" : "warn"} dot>{missing.length} missing</Chip>
                          <Btn size="sm" variant="primary" onClick={() => go("Payments", { bookingId: b.id })}>Chase balance</Btn>
                        </>
                      ) : (
                        <>
                          <Chip tone="warn" dot>{missing.length} missing</Chip>
                          <Btn size="sm" variant="primary" onClick={() => go("Bookings", { bookingId: b.id })}>Open booking</Btn>
                        </>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      {showGroups && <GroupSection />}
    </div>
  );
}

/* ── Solo Travel group departures ─────────────────────────────────────── */
function GroupSection() {
  const s = useTravel();
  const [open, setOpen] = useState<string | null>(null);
  const [printing, setPrinting] = useState<string | null>(null);
  const hayes = s.enquiries.find((e) => e.id === "enq-hayes");
  const hayesName = s.travellers.find((t) => t.id === hayes?.travellerId)?.name || "Margaret Hayes";
  const places = GROUPS.reduce((a, g) => a + g.dates.reduce((x, d) => x + d.capacity - (s.groupBooked[d.id] ?? d.booked), 0), 0);

  const manifest = (g: GroupDeparture, d: GroupDate) => {
    const names = [...(g.manifest[d.id] || [])];
    s.bookings.filter((b) => b.groupDateId === d.id).forEach((b) => b.paxNames.forEach((n) => !names.includes(n) && names.push(n)));
    if (hayes?.groupDepartureId === d.id && !names.includes(hayesName)) names.push(hayesName);
    return names;
  };
  const print = (id: string) => {
    setPrinting(id);
    window.setTimeout(() => {
      window.print();
      setPrinting(null);
    }, 60);
  };

  return (
    <section className="op-groups">
      <SectionHead title="Solo Travel group departures" meta={`${GROUPS.length} tours · ${places} places left across ${GROUPS.reduce((a, g) => a + g.dates.length, 0)} dates · no single supplement on any date`} />
      <div className="op-glist">
        {GROUPS.map((g) => (
          <Card key={g.id} pad={false} className="op-group">
            <div className="op-group-head">
              <Photo src={g.photo} alt={g.name} className="op-group-ph" />
              <div>
                <h3>{g.name}</h3>
                <p className="tv-dim">{g.nights} nights · {g.blurb}</p>
              </div>
            </div>
            <ul className="op-dates">
              {g.dates.map((d) => {
                const booked = s.groupBooked[d.id] ?? d.booked;
                const left = d.capacity - booked;
                const isOpen = open === d.id;
                const names = manifest(g, d);
                const hayesHere = hayes?.groupDepartureId === d.id;
                return (
                  <li key={d.id} className={cls("op-date", isOpen && "is-open", printing === d.id && "op-printing")}>
                    <button type="button" className="op-date-row" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : d.id)}>
                      <span className="op-date-when">
                        <b>{fmtRange(d.start, d.end)}</b>
                        <small>Led by {d.leader}</small>
                      </span>
                      <span className="op-date-cap">
                        <Meter value={booked} max={d.capacity} tone={left === 0 ? "bad" : left <= 3 ? "warn" : "accent"} />
                        <small>
                          {booked} of {d.capacity} booked · {left ? `${left} left` : "full"}
                        </small>
                      </span>
                      <b className="tv-money">{eur(d.price)}</b>
                      <Chip tone="accent">No single supplement</Chip>
                      {hayesHere && <Chip tone="ok" dot>Margaret Hayes</Chip>}
                      <span className="op-chev" aria-hidden="true" />
                    </button>
                    {isOpen && (
                      <div className="op-manifest">
                        <div className="op-manifest-head">
                          <div>
                            <b>Manifest: {g.name}</b>
                            <small>
                              {fmtRange(d.start, d.end)} · tour leader {d.leader} · {booked} booked of {d.capacity}
                            </small>
                          </div>
                          <div className="tv-row op-noprint">
                            {!hayesHere && hayes && !hayes.groupDepartureId && g.id === "sicily" && left > 0 && (
                              <Btn size="sm" onClick={() => A.assignPlace(hayes.id, d.id)}>Hold a place for Margaret Hayes</Btn>
                            )}
                            <Btn size="sm" onClick={() => print(d.id)}>Print manifest</Btn>
                          </div>
                        </div>
                        {names.length ? (
                          <ol className="op-names">
                            {names.map((n) => (
                              <li key={n} className={cls(n === hayesName && hayesHere && "is-new")}>
                                {n}
                                {n === hayesName && hayesHere && <small>Just added</small>}
                              </li>
                            ))}
                          </ol>
                        ) : (
                          <p className="tv-faint">No names linked in Pulse yet.</p>
                        )}
                        {booked > names.length && (
                          <p className="tv-faint">
                            {booked - names.length} more traveller{booked - names.length > 1 ? "s" : ""} booked in Vertical. Their names are on the Vertical booking.
                          </p>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </Card>
        ))}
      </div>
    </section>
  );
}
