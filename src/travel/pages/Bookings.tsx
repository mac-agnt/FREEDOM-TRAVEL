/* Bookings: the operations register. A pipeline strip across the top filters
   the table; a booking opens in a drawer with its items, tasks, money,
   documents, comms and the sales-to-operations handover. Internal page, so
   cost and profit show. */
import { useEffect, useState, type CSSProperties } from "react";
import { Btn, Card, Check, Chip, Drawer, Empty, Menu, PageHead, SearchField, type Tone } from "../../components/ui";
import { ActorFace } from "../../components/agent";
import { A, go, inBrand, useTravel, type TState } from "../store";
import { position } from "../calc";
import { staffName } from "../catalog";
import { BOOKING_LABEL, BookingChip, BrandTag, Glyph, KIND_ICON, Notice } from "../kit";
import { addDays, cls, eur, fmtDate, fmtRange, pct, rel, todayISO } from "../util";
import type { Booking, BookingStatus, TravelDoc } from "../types";
import "./ops.css";

const ORDER: BookingStatus[] = ["provisional", "deposit", "supplier", "balance", "docs", "ready", "travelling", "returned"];
const STRIP_LABEL: Record<BookingStatus, string> = { ...BOOKING_LABEL, docs: "Documents checked" };

type DocsState = Booking["docs"];
const DOCS: Record<DocsState, { label: string; tone: Tone }> = {
  pending: { label: "Not checked", tone: "neutral" },
  checked: { label: "Checked", tone: "info" },
  issue: { label: "Discrepancy", tone: "bad" },
  released: { label: "Pack released", tone: "ok" },
};
export const DocsChip = ({ docs }: { docs: DocsState }) => (
  <Chip tone={DOCS[docs].tone} dot>
    {DOCS[docs].label}
  </Chip>
);

const MORE = "M5 12h.01M12 12h.01M19 12h.01";

export default function Bookings() {
  const s = useTravel();
  const f = inBrand(s);
  const today = todayISO();
  const initial = s.focus.filter && ORDER.includes(s.focus.filter as BookingStatus) ? (s.focus.filter as BookingStatus) : "all";
  const [status, setStatus] = useState<BookingStatus | "all">(initial);
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState<string | null>(s.focus.bookingId || null);

  useEffect(() => {
    if (s.focus.bookingId) setOpenId(s.focus.bookingId);
  }, [s.focus.bookingId]);

  const all = s.bookings.filter(f);
  const counts = {} as Record<BookingStatus, number>;
  ORDER.forEach((k) => (counts[k] = 0));
  all.forEach((b) => (counts[b.status] += 1));

  const travellerName = (b: Booking) => s.travellers.find((t) => t.id === b.travellerId)?.name || b.paxNames[0];
  const needle = q.trim().toLowerCase();
  const list = all
    .filter((b) => status === "all" || b.status === status)
    .filter((b) => !needle || [b.ref, b.verticalRef, b.title, b.dest, travellerName(b), ...b.paxNames].join(" ").toLowerCase().includes(needle))
    .sort((a, b) => {
      const ra = a.status === "returned" ? 1 : 0;
      const rb = b.status === "returned" ? 1 : 0;
      if (ra !== rb) return ra - rb;
      return ra ? b.depart.localeCompare(a.depart) : a.depart.localeCompare(b.depart);
    });

  const soon = all.filter((b) => b.depart >= today && b.status !== "returned" && b.depart <= addDays(today, 30)).length;
  const issues = all.filter((b) => b.docs === "issue").length;
  const toHand = all.filter((b) => b.handover === "sales").length;
  const open = openId ? s.bookings.find((b) => b.id === openId) : undefined;

  return (
    <div className="ui-page is-wide">
      <PageHead
        title="Bookings"
        sub={`${all.length} bookings · ${soon} departing in the next 30 days · ${issues} with a document discrepancy · ${toHand} waiting for handover to operations`}
        actions={<Btn onClick={() => go("Departures")}>Departures board</Btn>}
      />

      <div className="op-pipe" role="group" aria-label="Filter by booking status">
        <button type="button" className={cls("op-pipe-step", "is-all", status === "all" && "is-on")} aria-pressed={status === "all"} onClick={() => setStatus("all")}>
          <b>{all.length}</b>
          <span>All bookings</span>
        </button>
        {ORDER.map((k, i) => (
          <button
            key={k}
            type="button"
            className={cls("op-pipe-step", status === k && "is-on", k === "docs" && issues > 0 && "is-flag")}
            aria-pressed={status === k}
            onClick={() => setStatus(status === k ? "all" : k)}
            style={{ "--i": i } as CSSProperties}
          >
            <b>{counts[k]}</b>
            <span>{STRIP_LABEL[k]}</span>
          </button>
        ))}
      </div>

      <div className="tv-toolbar op-toolbar">
        <span className="tv-dim">
          {status === "all" ? `Showing all ${list.length}` : `${list.length} at ${STRIP_LABEL[status]}`}
        </span>
        {status !== "all" && (
          <Btn size="sm" variant="ghost" onClick={() => setStatus("all")}>
            Clear filter
          </Btn>
        )}
        <div className="ui-spacer" />
        <div className="op-search">
          <SearchField value={q} onChange={setQ} placeholder="Search ref, traveller or destination" />
        </div>
      </div>

      <Card pad={false}>
        {!list.length ? (
          <Empty title="No bookings here" sub="Pick another stage or clear the search." action={<Btn onClick={() => { setStatus("all"); setQ(""); }}>Show all bookings</Btn>} />
        ) : (
          <div className="ui-table op-reg" role="table" aria-label="Booking register">
            <div className="ui-tr is-head" role="row">
              <span role="columnheader">Ref</span>
              <span role="columnheader" className="op-c-vrt">Vertical ref</span>
              <span role="columnheader">Traveller</span>
              <span role="columnheader">Destination</span>
              <span role="columnheader">Departs</span>
              <span role="columnheader" className="op-c-pax">Pax</span>
              <span role="columnheader">Status</span>
              <span role="columnheader">Documents</span>
              <span role="columnheader" className="op-c-own">Ops owner</span>
              <span role="columnheader" className="ui-td is-end">Sell</span>
              <span role="columnheader" className="ui-td is-end op-c-pro">Profit</span>
              <span />
            </div>
            {list.map((b, i) => (
              <div
                key={b.id}
                role="row"
                tabIndex={0}
                className={cls("ui-tr is-click", openId === b.id && "is-selected", b.docs === "issue" && "op-row-bad")}
                style={{ "--i": Math.min(i, 20) } as CSSProperties}
                onClick={() => setOpenId(b.id)}
                onKeyDown={(e) => e.key === "Enter" && setOpenId(b.id)}
              >
                <span className="ui-td" role="cell">
                  <b className="op-ref">{b.ref}</b>
                </span>
                <span className="ui-td tv-dim op-c-vrt" role="cell">{b.verticalRef}</span>
                <span className="ui-td" role="cell">
                  <span className="ui-who">
                    <span>
                      <b>{travellerName(b)}</b>
                      <small>
                        <BrandTag brand={b.brand} />
                      </small>
                    </span>
                  </span>
                </span>
                <span className="ui-td" role="cell" title={b.title}>
                  {b.dest}
                  <small className="op-sub">{b.title !== b.dest ? b.title : b.type}</small>
                </span>
                <span className="ui-td" role="cell">
                  {fmtDate(b.depart)}
                  <small className="op-sub">{b.status === "returned" ? "Returned" : rel(b.depart, today)}</small>
                </span>
                <span className="ui-td op-c-pax" role="cell">{b.pax}</span>
                <span className="ui-td" role="cell"><BookingChip status={b.status} /></span>
                <span className="ui-td" role="cell"><DocsChip docs={b.docs} /></span>
                <span className="ui-td op-c-own" role="cell">{staffName(b.opsOwner)}</span>
                <span className="ui-td is-num" role="cell">{eur(b.sell)}</span>
                <span className="ui-td is-num op-c-pro" role="cell">{eur(b.sell - b.cost)}</span>
                <span className="ui-td is-end" role="cell" onClick={(e) => e.stopPropagation()}>
                  <Menu
                    label={`More for ${b.ref}`}
                    align="end"
                    trigger={(o, toggle) => (
                      <button type="button" className="tv-more" aria-expanded={o} aria-label={`More for ${b.ref}`} onClick={toggle}>
                        <Glyph d={MORE} />
                      </button>
                    )}
                    items={[
                      { label: "Open booking", onSelect: () => setOpenId(b.id) },
                      { label: "Payments", onSelect: () => go("Payments", { bookingId: b.id }) },
                      { label: "Documents", onSelect: () => { const d = firstDoc(s, b.id); go("Documents", d ? { docId: d.id } : {}); } },
                    ]}
                  />
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>

      {open && <BookingDrawer key={open.id} b={open} onClose={() => setOpenId(null)} />}
    </div>
  );
}

/** The document a booking should open on: a discrepancy first, else the first one. */
function firstDoc(s: TState, bookingId: string): TravelDoc | undefined {
  const docs = s.docs.filter((d) => d.bookingId === bookingId);
  return docs.find((d) => d.fields.some((x) => x.critical && x.booking !== x.doc)) || docs.find((d) => d.status !== "ok" && d.status !== "approved") || docs[0];
}

/* ── the booking drawer ───────────────────────────────────────────────── */
function BookingDrawer({ b, onClose }: { b: Booking; onClose: () => void }) {
  const s = useTravel();
  const today = todayISO();
  const [blocked, setBlocked] = useState<BookingStatus | null>(null);
  const traveller = s.travellers.find((t) => t.id === b.travellerId);
  const enquiry = s.enquiries.find((e) => e.id === b.enquiryId);
  const docs = s.docs.filter((d) => d.bookingId === b.id);
  const pays = s.payments.filter((p) => p.bookingId === b.id).sort((x, y) => x.due.localeCompare(y.due));
  const pos = position(b, s.payments);
  const badDoc = firstDoc(s, b.id);
  const openTasks = b.tasks.filter((t) => !t.done).length;

  const pickStatus = (st: BookingStatus) => {
    if ((st === "ready" || st === "travelling") && b.docs === "issue") {
      setBlocked(st);
      A.setStatus(b.id, st); // the store refuses it and says why
      return;
    }
    setBlocked(null);
    A.setStatus(b.id, st);
  };

  const requests = [enquiry?.requests, traveller?.access, traveller?.dietary ? "Dietary: " + traveller.dietary : ""].filter(Boolean) as string[];
  const chase = [
    ...docs.filter((d) => d.status !== "ok" && d.status !== "approved").map((d) => `${d.kind} from ${d.supplier} (${d.ref})`),
    ...b.items.filter((it) => it.status === "pending" || it.ref === "To confirm").map((it) => `${it.title}: supplier confirmation from ${it.supplier}`),
  ];
  const comms = [...b.comms.map((c) => ({ ...c, on: "booking" })), ...(traveller?.comms || []).map((c) => ({ ...c, on: "customer" }))].sort((x, y) => y.date.localeCompare(x.date)).slice(0, 6);
  const trail = s.audit.filter((a) => a.ref === b.id || docs.some((d) => d.id === a.ref)).sort((x, y) => y.at.localeCompare(x.at)).slice(0, 6);

  return (
    <Drawer
      open
      onClose={onClose}
      width={760}
      title={`${b.ref} · ${b.title}`}
      sub={`${traveller?.name || b.paxNames[0]} · ${fmtRange(b.depart, b.ret)} · ${b.pax} ${b.pax === 1 ? "traveller" : "travellers"} · Vertical ${b.verticalRef}`}
      actions={
        <>
          <Menu
            label="Change status"
            align="end"
            trigger={(o, toggle) => (
              <Btn size="sm" on={o} onClick={toggle}>
                Change status
              </Btn>
            )}
            items={ORDER.filter((k) => k !== b.status).map((k) => ({
              label: (k === "ready" || k === "travelling") && b.docs === "issue" ? `${BOOKING_LABEL[k]} (held: documents)` : BOOKING_LABEL[k],
              onSelect: () => pickStatus(k),
            }))}
          />
          {b.handover === "sales" && (
            <Btn size="sm" variant="primary" onClick={() => A.handover(b.id)}>
              Hand over to operations
            </Btn>
          )}
        </>
      }
    >
      <div className="op-drawer">
        <div className="tv-row">
          <BookingChip status={b.status} />
          <DocsChip docs={b.docs} />
          <BrandTag brand={b.brand} />
          <span className="tv-head-note">
            Consultant {staffName(b.consultant)} · Operations {staffName(b.opsOwner)}
          </span>
        </div>

        {blocked && b.docs === "issue" && (
          <Notice
            tone="bad"
            title={`Can't mark this booking ${BOOKING_LABEL[blocked].toLowerCase()} yet`}
            action={badDoc && <Btn size="sm" variant="primary" onClick={() => go("Documents", { docId: badDoc.id })}>Review documents</Btn>}
          >
            {badDoc ? `The ${badDoc.kind.toLowerCase()} from ${badDoc.supplier} doesn't match the booking.` : "A document doesn't match the booking."} The status stays at {BOOKING_LABEL[b.status]} until Verity's check passes and the travel pack is released.
          </Notice>
        )}
        {!blocked && b.docs === "issue" && (
          <Notice tone="bad" title="Document discrepancy" action={badDoc && <Btn size="sm" onClick={() => go("Documents", { docId: badDoc.id })}>Review documents</Btn>}>
            This booking can't be marked ready to travel until the documents match.
          </Notice>
        )}

        <div className="tv-big is-3">
          <div>
            <span>Sell</span>
            <b>{eur(b.sell)}</b>
            <small>{eur(pos.received)} received</small>
          </div>
          <div>
            <span>Supplier cost</span>
            <b>{eur(b.cost)}</b>
            <small>{eur(pos.supplierPaid)} paid to suppliers</small>
          </div>
          <div>
            <span>Gross profit</span>
            <b>{eur(pos.profit)}</b>
            <small>{pct(pos.margin, 2)} margin</small>
          </div>
        </div>

        {/* handover */}
        <section className={cls("op-hand", b.handover === "ops" && "is-done")}>
          <div className="op-sec-head">
            <h4>Sales to operations handover</h4>
            {b.handover === "ops" ? <Chip tone="ok" dot>With {staffName(b.opsOwner)}</Chip> : <Chip tone="warn" dot>With sales</Chip>}
          </div>
          <div className="op-hand-grid">
            <div>
              <span className="op-lbl">Passengers</span>
              <ul className="op-plain">
                {b.paxNames.map((n) => <li key={n}>{n}</li>)}
              </ul>
            </div>
            <div>
              <span className="op-lbl">Special requests</span>
              {requests.length ? (
                <ul className="op-plain">{requests.map((r) => <li key={r}>{r}</li>)}</ul>
              ) : (
                <p className="tv-faint">None recorded</p>
              )}
            </div>
            <div>
              <span className="op-lbl">Supplier refs</span>
              <ul className="op-plain">
                {b.items.map((it, k) => (
                  <li key={k}>
                    <span>{it.supplier}</span> <b className="op-mono">{it.ref}</b>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <span className="op-lbl">Documents to chase</span>
              {chase.length ? <ul className="op-plain">{chase.map((c) => <li key={c}>{c}</li>)}</ul> : <p className="tv-faint">Nothing to chase</p>}
            </div>
          </div>
          {b.handover === "sales" && (
            <div className="op-hand-foot">
              <span className="tv-dim">{staffName(b.opsOwner)} gets all of this in the operations queue, with a pre-departure document check added.</span>
              <Btn variant="primary" onClick={() => A.handover(b.id)}>Hand over to operations</Btn>
            </div>
          )}
        </section>

        {/* items */}
        <section>
          <div className="op-sec-head">
            <h4>Items</h4>
            <span className="tv-faint">{b.items.filter((i) => i.status === "confirmed").length} of {b.items.length} confirmed</span>
          </div>
          <ul className="op-items">
            {b.items.map((it, k) => (
              <li key={k}>
                <span className={cls("op-ic", "is-" + it.kind)}><Glyph d={KIND_ICON[it.kind]} /></span>
                <span className="op-items-main">
                  <b>{it.title}</b>
                  <small>{it.supplier} · {fmtDate(it.date)}</small>
                </span>
                <span className="op-mono">{it.ref}</span>
                <Chip tone={it.status === "confirmed" ? "ok" : "warn"} dot>{it.status === "confirmed" ? "Confirmed" : "Pending"}</Chip>
              </li>
            ))}
          </ul>
        </section>

        {/* tasks */}
        <section>
          <div className="op-sec-head">
            <h4>Tasks</h4>
            <span className="tv-faint">{openTasks ? `${openTasks} open` : "All done"}</span>
          </div>
          {b.tasks.length ? (
            <ul className="op-tasks">
              {b.tasks.map((t) => (
                <li key={t.id} className={cls(t.done && "is-done")}>
                  <Check checked={t.done} onChange={() => A.toggleTask(b.id, t.id)} label={t.text} />
                  <span>{t.text}</span>
                  <small>{staffName(t.owner)}</small>
                </li>
              ))}
            </ul>
          ) : (
            <p className="tv-faint">No tasks on this booking.</p>
          )}
        </section>

        <div className="op-two">
          {/* payments */}
          <section>
            <div className="op-sec-head">
              <h4>Payments</h4>
              <button type="button" className="tv-link" onClick={() => go("Payments", { bookingId: b.id })}>Open in Payments</button>
            </div>
            <ul className="op-mini">
              {pays.map((p) => {
                const late = !p.paid && p.due < today;
                return (
                  <li key={p.id}>
                    <span>
                      <b>{p.kind === "supplier" ? p.party : p.kind[0].toUpperCase() + p.kind.slice(1)}</b>
                      <small className={late ? "is-warn-t" : ""}>{p.paid ? `Paid ${fmtDate(p.paid)}` : late ? `Overdue since ${fmtDate(p.due)}` : `Due ${fmtDate(p.due)}`}</small>
                    </span>
                    <b className="tv-money">{eur(p.amount)}</b>
                  </li>
                );
              })}
              <li className="is-total">
                <span>Outstanding from customer</span>
                <b className="tv-money">{eur(pos.outstanding)}</b>
              </li>
            </ul>
          </section>

          {/* documents */}
          <section>
            <div className="op-sec-head">
              <h4>Documents</h4>
              {docs.length > 0 && <button type="button" className="tv-link" onClick={() => go("Documents", { docId: badDoc?.id || docs[0].id })}>Open in Documents</button>}
            </div>
            {docs.length ? (
              <ul className="op-mini">
                {docs.map((d) => {
                  const crit = d.fields.filter((x) => x.critical && x.booking !== x.doc).length;
                  return (
                    <li key={d.id}>
                      <button type="button" className="op-mini-btn" onClick={() => go("Documents", { docId: d.id })}>
                        <b>{d.kind}</b>
                        <small>{d.supplier} · {d.ref}</small>
                      </button>
                      <Chip tone={crit ? "bad" : d.status === "approved" || d.status === "ok" ? "ok" : "warn"} dot>
                        {crit ? `${crit} critical` : d.status === "approved" ? "Approved" : d.status === "ok" ? "Matches" : "In review"}
                      </Chip>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="tv-faint">No supplier documents received yet. Verity checks them when they arrive.</p>
            )}
          </section>
        </div>

        {/* comms */}
        <section>
          <div className="op-sec-head">
            <h4>Comms</h4>
            <span className="tv-faint">From the booking and the customer record</span>
          </div>
          {comms.length ? (
            <ul className="op-feed">
              {comms.map((c, k) => (
                <li key={k}>
                  <ActorFace name={c.by} size={24} />
                  <span>
                    <b>{c.by}</b> <small>{c.channel} · {fmtDate(c.date)}</small>
                    <p>{c.text}</p>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="tv-faint">No messages logged yet.</p>
          )}
        </section>

        {trail.length > 0 && (
          <section>
            <div className="op-sec-head">
              <h4>Activity</h4>
            </div>
            <ul className="op-feed is-tight">
              {trail.map((a) => (
                <li key={a.id}>
                  <ActorFace name={a.by} size={22} />
                  <span>
                    <b>{a.by}</b> <small>{fmtDate(a.at.slice(0, 10))} {a.at.slice(11, 16)}</small>
                    <p>{a.text}</p>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </Drawer>
  );
}
