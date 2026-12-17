/* Payments: what customers owe, what we owe suppliers, and the money position
   of every booking. Ledger keeps it in step with Vertical. A management view
   for the demo, never the statutory record. */
import { useEffect, useState, type CSSProperties } from "react";
import { Btn, Card, Chip, Drawer, Empty, PageHead, Seg } from "../../components/ui";
import AgentFace from "../../components/AgentFace";
import { A, audit, go, inBrand, useTravel } from "../store";
import { position } from "../calc";
import { Field, Notice } from "../kit";
import { addDays, cls, daysBetween, eur, fmtDate, pct, rel, sum, todayISO } from "../util";
import type { Booking, Payment } from "../types";
import "./ops.css";

type Tab = "customer" | "supplier" | "profit";
type Show = "open" | "overdue" | "paid" | "all";

const LEDGER = { shape: "executive-capsule", tint: "#2a2118" };
const KIND: Record<Payment["kind"], string> = { deposit: "Deposit", balance: "Balance", supplier: "Supplier payment", refund: "Refund to customer", commission: "Commission due to us" };
const isCustomer = (p: Payment) => p.kind === "deposit" || p.kind === "balance" || p.kind === "refund";
const isSupplier = (p: Payment) => p.kind === "supplier" || p.kind === "commission";

export default function Payments() {
  const s = useTravel();
  const f = inBrand(s);
  const today = todayISO();
  const [tab, setTab] = useState<Tab>(s.focus.tab === "supplier" || s.focus.tab === "profit" ? s.focus.tab : "customer");
  const [only, setOnly] = useState<string | undefined>(s.focus.bookingId);
  const [paying, setPaying] = useState<string | null>(null);
  useEffect(() => {
    if (s.focus.bookingId) setOnly(s.focus.bookingId);
  }, [s.focus.bookingId]);

  const bookings = s.bookings.filter(f);
  const byId = new Map(bookings.map((b) => [b.id, b]));
  const pays = s.payments.filter((p) => byId.has(p.bookingId));
  const scoped = only ? pays.filter((p) => p.bookingId === only) : pays;
  const onlyB = only ? byId.get(only) : undefined;

  const owed = pays.filter((p) => (p.kind === "deposit" || p.kind === "balance") && !p.paid);
  const outstanding = sum(owed.map((p) => p.amount));
  const overdue = owed.filter((p) => p.due < today).length;
  const supplierSoon = sum(pays.filter((p) => p.kind === "supplier" && !p.paid && p.due <= addDays(today, 30)).map((p) => p.amount));
  const pay = paying ? s.payments.find((p) => p.id === paying) : undefined;

  return (
    <div className="ui-page is-wide">
      <PageHead
        title="Payments"
        sub={`${eur(outstanding)} outstanding from customers · ${overdue} overdue · ${eur(supplierSoon)} due to suppliers in the next 30 days`}
        actions={
          <Btn onClick={() => A.runAuto("au-balance")} icon={<AgentFace shape={LEDGER.shape} tint={LEDGER.tint} state="working" size="16" />}>
            Draft balance reminders
          </Btn>
        }
      >
        <Seg
          label="Payments view"
          value={tab}
          onPick={(v) => setTab(v as Tab)}
          items={[
            { id: "customer", label: "Customer payments", count: String(scoped.filter((p) => isCustomer(p) && !p.paid).length) },
            { id: "supplier", label: "Supplier payments", count: String(scoped.filter((p) => isSupplier(p) && !p.paid).length) },
            { id: "profit", label: "Profit by booking" },
          ]}
        />
        {onlyB && (
          <span className="op-filter">
            Showing {onlyB.ref}, {onlyB.paxNames[0]}
            <button type="button" className="tv-link" onClick={() => setOnly(undefined)}>
              Show all
            </button>
          </span>
        )}
      </PageHead>

      {tab === "customer" && (
        <>
          {!only && <Murphy />}
          <Customer list={scoped.filter(isCustomer)} byId={byId} onPay={setPaying} focused={!!only} />
        </>
      )}
      {tab === "supplier" && <Supplier list={scoped.filter(isSupplier)} byId={byId} onPay={setPaying} focused={!!only} />}
      {tab === "profit" && <Profit bookings={onlyB ? [onlyB] : bookings} pays={pays} />}

      <div className="op-foot">
        <Notice tone="info" title="Management view for the demo. Not statutory accounts; your accountant and your accounting system remain the record." />
      </div>

      {pay && <RecordDrawer key={pay.id} p={pay} b={byId.get(pay.bookingId)} onClose={() => setPaying(null)} />}
    </div>
  );
}

/* ── Story A: the Murphy money ─────────────────────────────────────────── */
function Murphy() {
  const s = useTravel();
  const today = todayISO();
  if (s.brand === "solo") return null;
  const b = s.bookings.find((x) => x.enquiryId === "enq-murphy");
  if (!b)
    return (
      <Notice tone="info" title="Murphy quote not yet booked: deposit €1,500, balance €5,700 once accepted" action={<Btn onClick={() => go("Quotes")}>Open Quotes</Btn>}>
        Michael and Elaine Murphy, Italy and a Mediterranean cruise, €7,200 to sell. Ledger sets both payments up the moment the quote becomes a booking.
      </Notice>
    );
  const ps = s.payments.filter((p) => p.bookingId === b.id);
  const dep = ps.filter((p) => p.kind === "deposit");
  const bal = ps.filter((p) => p.kind === "balance");
  const line = (xs: Payment[]) => {
    const paid = xs.filter((p) => p.paid);
    const open = xs.filter((p) => !p.paid);
    if (!open.length && paid.length) return <small className="is-ok">Paid {fmtDate(paid[paid.length - 1].paid)}</small>;
    const due = open[0]?.due;
    return <small className={due && due < today ? "is-warn-t" : ""}>{paid.length ? `${eur(sum(paid.map((p) => p.amount)))} paid, ` : ""}due {due ? rel(due, today) : ""}</small>;
  };
  return (
    <Card title={`Murphy, ${b.title}`} meta={`${b.ref} · Vertical ${b.verticalRef} · departs ${fmtDate(b.depart)}`} className="op-murphy" actions={<Btn size="sm" variant="ghost" onClick={() => go("Bookings", { bookingId: b.id })}>Open booking</Btn>}>
      <div className="tv-big is-3">
        <div>
          <span>Deposit</span>
          <b>{eur(sum(dep.map((p) => p.amount)))}</b>
          {line(dep)}
        </div>
        <div>
          <span>Balance</span>
          <b>{eur(sum(bal.map((p) => p.amount)))}</b>
          {line(bal)}
        </div>
        <div>
          <span>Sell</span>
          <b>{eur(b.sell)}</b>
          <small>{eur(position(b, s.payments).received)} received so far</small>
        </div>
      </div>
    </Card>
  );
}

/* ── customer payments ─────────────────────────────────────────────────── */
function statusOf(p: Payment, today: string) {
  if (p.paid) return <Chip tone="ok" dot>Paid {fmtDate(p.paid, false)}</Chip>;
  const n = daysBetween(p.due, today);
  if (n > 0) return <Chip tone="warn" dot>Overdue {n} day{n > 1 ? "s" : ""}</Chip>;
  return <Chip dot>Due {rel(p.due, today)}</Chip>;
}

function Customer({ list, byId, onPay, focused }: { list: Payment[]; byId: Map<string, Booking>; onPay: (id: string) => void; focused: boolean }) {
  const today = todayISO();
  const [show, setShow] = useState<Show>(focused ? "all" : "open");
  const rows = list
    .filter((p) => (show === "open" ? !p.paid : show === "overdue" ? !p.paid && p.due < today : show === "paid" ? !!p.paid : true))
    .sort((a, b) => (a.paid ? 1 : 0) - (b.paid ? 1 : 0) || (a.paid ? (b.paid || "").localeCompare(a.paid || "") : a.due.localeCompare(b.due)));
  const unrec = list.filter((p) => p.paid && !p.reconciled).length;
  return (
    <>
      <div className="tv-toolbar op-toolbar">
        <Seg
          size="sm"
          label="Which payments"
          value={show}
          onPick={(v) => setShow(v as Show)}
          items={[
            { id: "open", label: "To collect", count: String(list.filter((p) => !p.paid).length) },
            { id: "overdue", label: "Overdue", count: String(list.filter((p) => !p.paid && p.due < today).length) },
            { id: "paid", label: "Paid" },
            { id: "all", label: "All" },
          ]}
        />
        <div className="ui-spacer" />
        <span className="tv-dim">{unrec ? `${unrec} paid, not yet matched in Vertical` : "Every recorded payment is matched in Vertical"}</span>
      </div>
      <Card pad={false}>
        {!rows.length ? (
          <Empty title={show === "overdue" ? "Nothing overdue" : "Nothing here"} sub="Pick another view to see more payments." />
        ) : (
          <div className="op-scroll">
            <div className="ui-table op-pay" role="table" aria-label="Customer payments">
              <div className="ui-tr is-head" role="row">
                <span role="columnheader">Booking</span>
                <span role="columnheader">Customer</span>
                <span role="columnheader">Type</span>
                <span role="columnheader" className="ui-td is-end">Amount</span>
                <span role="columnheader">Due</span>
                <span role="columnheader">Status</span>
                <span role="columnheader">Method</span>
                <span role="columnheader" className="ui-td is-end">Action</span>
              </div>
              {rows.map((p, i) => {
                const b = byId.get(p.bookingId);
                const late = !p.paid && p.due < today;
                return (
                  <div key={p.id} role="row" className={cls("ui-tr", late && "op-row-warn", b?.enquiryId === "enq-murphy" && "is-selected")} style={{ "--i": Math.min(i, 20) } as CSSProperties}>
                    <span className="ui-td" role="cell">
                      <button type="button" className="tv-link op-ref" onClick={() => go("Bookings", { bookingId: p.bookingId })}>{b?.ref}</button>
                      <small className="op-sub">{b?.dest}</small>
                    </span>
                    <span className="ui-td" role="cell">{p.party}</span>
                    <span className="ui-td" role="cell">{KIND[p.kind]}</span>
                    <span className="ui-td is-num" role="cell">{p.kind === "refund" ? "-" : ""}{eur(p.amount)}</span>
                    <span className={cls("ui-td", late && "is-warn-t")} role="cell">{fmtDate(p.due)}</span>
                    <span className="ui-td" role="cell">{statusOf(p, today)}</span>
                    <span className="ui-td tv-dim" role="cell">{p.method || ""}</span>
                    <span className="ui-td is-end" role="cell">
                      {!p.paid ? (
                        <Btn size="sm" variant="primary" onClick={() => onPay(p.id)}>{p.kind === "refund" ? "Record refund" : "Record payment"}</Btn>
                      ) : !p.reconciled ? (
                        <Btn size="sm" onClick={() => A.reconcile(p.id)}>Reconcile</Btn>
                      ) : (
                        <span className="tv-faint">Matched in Vertical</span>
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </Card>
    </>
  );
}

/* ── supplier payments ─────────────────────────────────────────────────── */
function Supplier({ list, byId, onPay, focused }: { list: Payment[]; byId: Map<string, Booking>; onPay: (id: string) => void; focused: boolean }) {
  const today = todayISO();
  const [show, setShow] = useState<Show>(focused ? "all" : "open");
  const rows = list
    .filter((p) => (show === "open" ? !p.paid : show === "overdue" ? !p.paid && p.due < today : show === "paid" ? !!p.paid : true))
    .sort((a, b) => (a.paid ? 1 : 0) - (b.paid ? 1 : 0) || (a.paid ? (b.paid || "").localeCompare(a.paid || "") : a.due.localeCompare(b.due)));
  const parties = new Map<string, number>();
  list.filter((p) => p.kind === "supplier" && !p.paid).forEach((p) => parties.set(p.party, (parties.get(p.party) || 0) + p.amount));
  const top = [...parties.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  return (
    <>
      {top.length > 0 && (
        <div className="op-owed">
          {top.map(([name, amt]) => (
            <div key={name}>
              <span>{name}</span>
              <b className="tv-money">{eur(amt)}</b>
            </div>
          ))}
          <small className="tv-faint">Still to pay, by supplier</small>
        </div>
      )}
      <div className="tv-toolbar op-toolbar">
        <Seg
          size="sm"
          label="Which supplier payments"
          value={show}
          onPick={(v) => setShow(v as Show)}
          items={[
            { id: "open", label: "To pay", count: String(list.filter((p) => !p.paid).length) },
            { id: "overdue", label: "Past due date", count: String(list.filter((p) => !p.paid && p.due < today).length) },
            { id: "paid", label: "Paid" },
            { id: "all", label: "All" },
          ]}
        />
      </div>
      <Card pad={false}>
        {!rows.length ? (
          <Empty title="Nothing here" sub="Pick another view to see more supplier payments." />
        ) : (
          <div className="op-scroll">
            <div className="ui-table op-sup" role="table" aria-label="Supplier payments">
              <div className="ui-tr is-head" role="row">
                <span role="columnheader">Supplier</span>
                <span role="columnheader">Booking</span>
                <span role="columnheader">Type</span>
                <span role="columnheader" className="ui-td is-end">Amount</span>
                <span role="columnheader">Due</span>
                <span role="columnheader">Status</span>
                <span role="columnheader" className="ui-td is-end">Action</span>
              </div>
              {rows.map((p, i) => {
                const b = byId.get(p.bookingId);
                return (
                  <div key={p.id} role="row" className="ui-tr" style={{ "--i": Math.min(i, 20) } as CSSProperties}>
                    <span className="ui-td" role="cell"><b className="op-strong">{p.party}</b></span>
                    <span className="ui-td" role="cell">
                      <button type="button" className="tv-link op-ref" onClick={() => go("Bookings", { bookingId: p.bookingId })}>{b?.ref}</button>
                      <small className="op-sub">{b?.paxNames[0]} · departs {b ? fmtDate(b.depart) : ""}</small>
                    </span>
                    <span className="ui-td" role="cell">{KIND[p.kind]}</span>
                    <span className="ui-td is-num" role="cell">{eur(p.amount)}</span>
                    <span className="ui-td" role="cell">{fmtDate(p.due)}</span>
                    <span className="ui-td" role="cell">{p.paid ? <Chip tone="ok" dot>{p.kind === "commission" ? "Received" : "Paid"} {fmtDate(p.paid, false)}</Chip> : statusOf(p, today)}</span>
                    <span className="ui-td is-end" role="cell">
                      {!p.paid ? (
                        <Btn size="sm" variant="primary" onClick={() => onPay(p.id)}>{p.kind === "commission" ? "Mark received" : "Record payment"}</Btn>
                      ) : !p.reconciled ? (
                        <Btn size="sm" onClick={() => A.reconcile(p.id)}>Reconcile</Btn>
                      ) : (
                        <span className="tv-faint">Matched in Vertical</span>
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </Card>
    </>
  );
}

/* ── profit by booking ─────────────────────────────────────────────────── */
function Profit({ bookings, pays }: { bookings: Booking[]; pays: Payment[] }) {
  const rows = [...bookings]
    .sort((a, b) => (a.enquiryId === "enq-murphy" ? -1 : b.enquiryId === "enq-murphy" ? 1 : a.depart.localeCompare(b.depart)))
    .map((b) => ({ b, p: position(b, pays) }));
  const t = {
    sell: sum(rows.map((r) => r.b.sell)),
    cost: sum(rows.map((r) => r.b.cost)),
    profit: sum(rows.map((r) => r.p.profit)),
    received: sum(rows.map((r) => r.p.received)),
    outstanding: sum(rows.map((r) => r.p.outstanding)),
    supplierPaid: sum(rows.map((r) => r.p.supplierPaid)),
    supplierDue: sum(rows.map((r) => r.p.supplierDue)),
  };
  return (
    <Card pad={false} title="Profit by booking" meta={`${rows.length} bookings · gross profit ${eur(t.profit)} on ${eur(t.sell)} sell, ${pct(t.sell ? (t.profit / t.sell) * 100 : 0, 2)}`} className="op-profit">
      {!rows.length ? (
        <Empty title="No bookings" sub="Bookings appear here once a quote is converted." />
      ) : (
        <div className="op-scroll">
          <div className="ui-table op-pro" role="table" aria-label="Profit by booking">
            <div className="ui-tr is-head" role="row">
              <span role="columnheader">Booking</span>
              <span role="columnheader">Departs</span>
              <span role="columnheader" className="ui-td is-end">Sell</span>
              <span role="columnheader" className="ui-td is-end">Cost</span>
              <span role="columnheader" className="ui-td is-end">Profit</span>
              <span role="columnheader" className="ui-td is-end">Margin</span>
              <span role="columnheader" className="ui-td is-end">Received</span>
              <span role="columnheader" className="ui-td is-end">Outstanding</span>
              <span role="columnheader" className="ui-td is-end">Supplier paid</span>
              <span role="columnheader" className="ui-td is-end">Supplier due</span>
            </div>
            {rows.map(({ b, p }, i) => (
              <div key={b.id} role="row" className={cls("ui-tr is-click", b.enquiryId === "enq-murphy" && "is-selected")} style={{ "--i": Math.min(i, 20) } as CSSProperties} onClick={() => go("Bookings", { bookingId: b.id })}>
                <span className="ui-td" role="cell">
                  <b className="op-ref">{b.ref}</b>
                  <small className="op-sub">{b.paxNames[0]} · {b.dest}</small>
                </span>
                <span className="ui-td" role="cell">{fmtDate(b.depart)}</span>
                <span className="ui-td is-num" role="cell">{eur(b.sell)}</span>
                <span className="ui-td is-num" role="cell">{eur(b.cost)}</span>
                <span className="ui-td is-num" role="cell">{eur(p.profit)}</span>
                <span className={cls("ui-td is-num", p.margin < 12 && "is-warn-t")} role="cell">{pct(p.margin, 2)}</span>
                <span className="ui-td is-num" role="cell">{eur(p.received)}</span>
                <span className={cls("ui-td is-num", p.outstanding > 0 && "op-num-dim")} role="cell">{eur(p.outstanding)}</span>
                <span className="ui-td is-num" role="cell">{eur(p.supplierPaid)}</span>
                <span className={cls("ui-td is-num", p.supplierDue > 0 && "op-num-dim")} role="cell">{eur(p.supplierDue)}</span>
              </div>
            ))}
            <div role="row" className="ui-tr op-total">
              <span className="ui-td" role="cell"><b>Total</b></span>
              <span className="ui-td" role="cell" />
              <span className="ui-td is-num" role="cell">{eur(t.sell)}</span>
              <span className="ui-td is-num" role="cell">{eur(t.cost)}</span>
              <span className="ui-td is-num" role="cell">{eur(t.profit)}</span>
              <span className="ui-td is-num" role="cell">{pct(t.sell ? (t.profit / t.sell) * 100 : 0, 2)}</span>
              <span className="ui-td is-num" role="cell">{eur(t.received)}</span>
              <span className="ui-td is-num" role="cell">{eur(t.outstanding)}</span>
              <span className="ui-td is-num" role="cell">{eur(t.supplierPaid)}</span>
              <span className="ui-td is-num" role="cell">{eur(t.supplierDue)}</span>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}

/* ── record a payment ─────────────────────────────────────────────────── */
function RecordDrawer({ p, b, onClose }: { p: Payment; b?: Booking; onClose: () => void }) {
  const [amount, setAmount] = useState(String(p.amount));
  const [method, setMethod] = useState("Card");
  const [note, setNote] = useState("");
  const n = Number(amount);
  const bad = !Number.isFinite(n) || n <= 0 || n > p.amount;
  const verb = p.kind === "refund" ? "refund" : p.kind === "commission" ? "receipt" : "payment";
  const save = () => {
    if (bad) return;
    A.pay(p.id, n, method);
    if (note.trim()) audit(`Note on ${KIND[p.kind].toLowerCase()} for ${b?.ref}: ${note.trim()}`, p.bookingId);
    onClose();
  };
  return (
    <Drawer
      open
      onClose={onClose}
      width={460}
      title={`Record ${verb}`}
      sub={`${KIND[p.kind]} · ${p.party} · ${b?.ref || ""} · ${eur(p.amount)} due ${fmtDate(p.due)}`}
    >
      <div className="tv-form">
        <Field label="Amount (EUR)" hint={n < p.amount && !bad ? `Part payment. ${eur(p.amount - n)} stays due on ${fmtDate(p.due)}.` : `Up to ${eur(p.amount)}`}>
          <input type="number" min={1} max={p.amount} step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} autoFocus />
        </Field>
        <Field label="Method">
          <select value={method} onChange={(e) => setMethod(e.target.value)}>
            <option value="Card">Card</option>
            <option value="Bank transfer">Bank transfer</option>
            <option value="Cash">Cash</option>
          </select>
        </Field>
        <Field label="Note" hint="Optional. Saved to the booking's activity.">
          <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} placeholder="For example: paid by phone, receipt emailed" />
        </Field>
        {bad && <p className="op-err">Enter an amount between €1 and {eur(p.amount)}.</p>}
        <div className="tv-row">
          <Btn variant="primary" onClick={save} disabled={bad}>
            Record {eur(Number.isFinite(n) ? n : 0)}
          </Btn>
          <Btn variant="ghost" onClick={onClose}>
            Cancel
          </Btn>
        </div>
        <p className="tv-faint">Recorded in the demo and marked as matched in Vertical. No money moves.</p>
      </div>
    </Drawer>
  );
}
