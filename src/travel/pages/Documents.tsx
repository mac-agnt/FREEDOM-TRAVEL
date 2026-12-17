/* Document Checking: Verity, the document auditor, compares every voucher,
   ticket and invoice with the booking in Vertical, field by field. A queue on
   the left, the split-screen check on the right, and a five-step flow that
   holds the travel pack until the document matches. Story B lives here. */
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Btn, Card, Chip, Empty, PageHead, type Tone } from "../../components/ui";
import { ActorFace, AgentSteps } from "../../components/agent";
import AgentFace from "../../components/AgentFace";
import BrandLogo from "../../components/BrandLogo";
import { A, get, go, inBrand, set, useTravel } from "../store";
import { BRANDS, staffName } from "../catalog";
import { Field, Notice } from "../kit";
import { addDays, cls, fmtDate, rel, todayISO } from "../util";
import type { Booking, DocStatus, TravelDoc } from "../types";
import "./ops.css";

const VERITY = { shape: "shield", tint: "#241b2e" };
const TRANSFER_BANNER = "Transfer destination does not match the confirmed accommodation. Review required before travel documents can be released.";

const RANK: Record<DocStatus, number> = { discrepancy: 0, requested: 1, corrected: 2, unchecked: 3, ok: 4, approved: 5 };
const STATUS: Record<DocStatus, { label: string; tone: Tone }> = {
  discrepancy: { label: "Discrepancy", tone: "bad" },
  requested: { label: "Correction requested", tone: "warn" },
  corrected: { label: "Corrected, recheck", tone: "accent" },
  unchecked: { label: "Not checked", tone: "neutral" },
  ok: { label: "Matches", tone: "ok" },
  approved: { label: "Approved", tone: "ok" },
};
const DocChip = ({ status }: { status: DocStatus }) => (
  <Chip tone={STATUS[status].tone} dot>
    {STATUS[status].label}
  </Chip>
);

const diffsOf = (d: TravelDoc) => d.fields.filter((f) => f.booking !== f.doc);
const critOf = (d: TravelDoc) => d.fields.filter((f) => f.critical && f.booking !== f.doc);

/** Swap the wording of a toast the store just raised, so it says plainly that nothing left the demo. */
function retoast(startsWith: string, text: string) {
  set((s) => ({ toasts: s.toasts.map((t) => (t.text.startsWith(startsWith) ? { ...t, text } : t)) }));
}

export default function Documents() {
  const s = useTravel();
  const f = inBrand(s);
  const today = todayISO();
  const bookingOf = (d: TravelDoc) => s.bookings.find((b) => b.id === d.bookingId);
  const queue = s.docs
    .filter((d) => {
      const b = bookingOf(d);
      return b ? f(b) : false;
    })
    .sort((a, b) => RANK[a.status] - RANK[b.status] || (bookingOf(a)?.depart || "").localeCompare(bookingOf(b)?.depart || ""));
  const pick = (id?: string) => (id && queue.some((d) => d.id === id) ? id : undefined);
  const [sel, setSel] = useState<string | undefined>(pick(s.focus.docId) || pick("doc-gleeson-transfer") || queue[0]?.id);
  useEffect(() => {
    if (pick(s.focus.docId)) setSel(s.focus.docId);
  }, [s.focus.docId]); // eslint-disable-line react-hooks/exhaustive-deps

  const doc = queue.find((d) => d.id === sel) || queue[0];
  const review = queue.filter((d) => critOf(d).length || d.status === "requested" || d.status === "corrected").length;
  const held = new Set(queue.filter((d) => critOf(d).length).map((d) => d.bookingId)).size;
  const soon = new Set(queue.filter((d) => (bookingOf(d)?.depart || "") <= addDays(today, 14)).map((d) => d.bookingId)).size;

  return (
    <div className="ui-page is-wide">
      <PageHead
        title="Document Checking"
        sub={`${queue.length} documents · ${review} need review · ${held} travel pack${held === 1 ? "" : "s"} held · ${soon} bookings departing within 14 days`}
        actions={<Btn onClick={() => A.runAuto("au-docs")}>Run pre-departure check</Btn>}
      />
      {!queue.length ? (
        <Card>
          <Empty title="No documents to check" sub="Supplier vouchers, tickets and invoices appear here as they arrive." />
        </Card>
      ) : (
        <div className="op-docs">
          <Card pad={false} className="op-queue">
            <div className="op-queue-head">
              <b>Queue</b>
              <small>Discrepancies first</small>
            </div>
            <ul>
              {queue.map((d, i) => {
                const b = bookingOf(d);
                const crit = critOf(d).length;
                return (
                  <li key={d.id} style={{ "--i": Math.min(i, 16) } as CSSProperties}>
                    <button type="button" className={cls("op-q", d.id === doc?.id && "is-on", crit > 0 && "is-bad")} aria-current={d.id === doc?.id} onClick={() => setSel(d.id)}>
                      <span className="op-q-top">
                        <b>{d.kind}</b>
                        <DocChip status={d.status} />
                      </span>
                      <span className="op-q-sub">
                        {b?.ref} · {b?.paxNames[0]}
                      </span>
                      <span className="op-q-sub">
                        {d.supplier} · departs {b ? rel(b.depart, today) : ""}
                        {crit > 0 && <em> · {crit} critical</em>}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </Card>
          {doc && bookingOf(doc) && <DocPane key={doc.id} doc={doc} b={bookingOf(doc) as Booking} onPick={setSel} />}
        </div>
      )}
    </div>
  );
}

/* ── the check for one document ───────────────────────────────────────── */
const VERIFY_STEPS = (d: TravelDoc, b: Booking) => [
  `Reading ${d.kind.toLowerCase()} v${d.version} from ${d.supplier}`,
  `Matching passengers and reference ${d.ref}`,
  `Comparing every field with ${b.verticalRef} in Vertical`,
  "Checking critical fields: property, address, times",
];

function draftFor(d: TravelDoc, b: Booking): string {
  const diffs = diffsOf(d);
  const who = staffName(b.opsOwner);
  const brand = BRANDS[b.brand].name;
  const lines = diffs.map((f) => `${f.label}: the voucher says "${f.doc}". It should read "${f.booking}".`);
  const keep = d.fields.filter((f) => f.booking === f.doc && f.critical).slice(0, 3).map((f) => `${f.label.toLowerCase()} ${f.doc}`);
  return [
    `To: ${d.supplier} reservations`,
    `Subject: Correction needed on ${d.ref}, ${b.paxNames.join(" and ")}, travelling ${fmtDate(b.depart)}`,
    "",
    "Hello,",
    "",
    `Please reissue ${d.kind.toLowerCase()} ${d.ref}. It doesn't match the confirmed booking:`,
    "",
    ...lines,
    "",
    keep.length ? `Everything else is correct, including the ${keep.join("; ")}.` : "Everything else is correct.",
    "",
    `Our clients travel ${rel(b.depart, todayISO())}, so we'd be grateful for version 2 today.`,
    "",
    "Thanks,",
    who,
    `Operations, ${brand}`,
  ].join("\n");
}

function DocPane({ doc, b, onPick }: { doc: TravelDoc; b: Booking; onPick: (id: string) => void }) {
  const s = useTravel();
  const today = todayISO();
  const diffs = diffsOf(doc);
  const crit = critOf(doc);
  const siblings = s.docs.filter((d) => d.bookingId === b.id && d.id !== doc.id);
  const allDocs = s.docs.filter((d) => d.bookingId === b.id);
  const packBlockers = allDocs.filter((d) => critOf(d).length || (d.status !== "ok" && d.status !== "approved"));

  const [draft, setDraft] = useState(() => doc.request || draftFor(doc, b));
  const [running, setRunning] = useState(false);
  const [at, setAt] = useState(0);
  const [result, setResult] = useState<null | number>(null);
  const [block, setBlock] = useState<null | "approve" | "release">(null);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const requested = !!doc.request || doc.status === "requested" || doc.status === "corrected" || doc.version > 1;
  const corrected = doc.status === "corrected" || doc.version > 1;
  const passing = doc.status === "ok" || doc.status === "approved";
  const approved = doc.status === "approved";
  const released = b.docs === "released";
  const needsFix = requested || diffs.length > 0;
  const steps = [
    { label: "Draft correction request", done: requested, skip: !needsFix },
    { label: `Upload corrected ${doc.kind.toLowerCase()}`, done: corrected, skip: !needsFix },
    { label: "Re-run check", done: passing && !crit.length },
    { label: "Approve", done: approved },
    { label: "Release travel pack", done: released },
  ];
  const active = steps.findIndex((x) => !x.done && !x.skip);

  const runCheck = () => {
    const list = VERIFY_STEPS(doc, b);
    setRunning(true);
    setResult(null);
    setAt(0);
    timers.current = list.map((_, i) => window.setTimeout(() => setAt(i), i * 380));
    timers.current.push(
      window.setTimeout(() => {
        A.verify(doc.id);
        const now = get().docs.find((d) => d.id === doc.id);
        setRunning(false);
        setResult(now ? diffsOf(now).length : 0);
      }, 1550),
    );
  };
  const approve = () => {
    if (crit.length) {
      A.approveDoc(doc.id); // refused by the store while critical fields differ
      setBlock("approve");
      return;
    }
    setBlock(null);
    A.approveDoc(doc.id);
  };
  const release = () => {
    const ok = A.releasePack(b.id);
    setBlock(ok ? null : "release");
  };
  const sendDraft = () => {
    A.draftCorrection(doc.id, draft);
    retoast("Correction request saved", `Correction request to ${doc.supplier} saved (simulated). Nothing was sent outside the demo.`);
  };

  const trail = s.audit.filter((a) => a.ref === doc.id || a.ref === b.id).sort((x, y) => y.at.localeCompare(x.at));
  const verityState = running ? "working" : crit.length ? "attention" : passing ? "complete" : "waiting";

  return (
    <div className="op-pane">
      <Card className="op-pane-head">
        <div className="op-pane-top">
          <span className="op-verity">
            <AgentFace shape={VERITY.shape} tint={VERITY.tint} state={verityState} size="40" look="hero" greet={false} />
          </span>
          <div className="op-pane-title">
            <h3>
              {doc.kind} · {doc.supplier}
            </h3>
            <p className="tv-dim">
              {b.ref} · {b.paxNames.join(" and ")} · {b.title} · departs {rel(b.depart, today)} ({fmtDate(b.depart)}) · ops {staffName(b.opsOwner)}
            </p>
          </div>
          <DocChip status={doc.status} />
        </div>
        {crit.length > 0 && (
          <Notice tone="bad" title={doc.kind === "Transfer voucher" && crit.some((x) => /drop-off/i.test(x.label)) ? TRANSFER_BANNER : `${crit.length} critical field${crit.length > 1 ? "s" : ""} don't match the booking. Review required before travel documents can be released.`}>
            Verity checked {doc.fields.length} fields: {doc.fields.length - diffs.length} match, {crit.length} critical difference{crit.length > 1 ? "s" : ""}. The travel pack for {b.ref} is held.
          </Notice>
        )}
        {!crit.length && passing && !released && <Notice tone="ok" title={`Every field on this ${doc.kind.toLowerCase()} matches the booking`}>{approved ? "Approved. " : ""}{packBlockers.length ? `${packBlockers.length} other document${packBlockers.length > 1 ? "s" : ""} on ${b.ref} still to pass before the pack can go.` : "The travel pack can be released once approved."}</Notice>}
        {released && <Notice tone="ok" title="Travel pack released">The pack for {b.ref} is in the customer portal (simulated) and the departure is marked ready.</Notice>}

        {/* stepper */}
        <ol className="op-stepper" aria-label="Correction steps">
          {steps.map((st, i) => (
            <li key={i} className={cls(st.done && "is-done", st.skip && "is-skip", i === active && "is-now")} aria-current={i === active ? "step" : undefined}>
              <span className="op-step-n">{st.done ? "✓" : i + 1}</span>
              <span className="op-step-l">
                {st.label}
                {st.skip && <small>Not needed</small>}
              </span>
            </li>
          ))}
        </ol>

        <div className="op-step-body">
          {active === 0 && (
            <div className="tv-form">
              <div className="op-who">
                <AgentFace shape={VERITY.shape} tint={VERITY.tint} state="complete" size="20" />
                <span>Verity drafted this from the differences. Edit it before you save.</span>
              </div>
              <Field label={`Correction request to ${doc.supplier}`}>
                <textarea className="op-draft" value={draft} onChange={(e) => setDraft(e.target.value)} rows={12} />
              </Field>
              <div className="tv-row">
                <Btn variant="primary" onClick={sendDraft} disabled={!draft.trim()}>
                  Draft correction request
                </Btn>
                <span className="tv-faint">Simulated. Nothing is emailed from the demo.</span>
              </div>
            </div>
          )}
          {active === 1 && (
            <div className="op-upload">
              <div>
                <b>Waiting on version 2 from {doc.supplier}</b>
                <p className="tv-dim">Request saved. Attach the corrected {doc.kind.toLowerCase()} when it comes back.</p>
              </div>
              <Btn variant="primary" onClick={() => A.applyCorrection(doc.id)}>
                Upload corrected voucher
              </Btn>
              <span className="tv-faint">Simulates the supplier's reply with {doc.ref} version {doc.version + 1}.</span>
            </div>
          )}
          {active === 2 && (
            <div className="op-run">
              {running ? (
                <div className="op-verity-run">
                  <AgentFace shape={VERITY.shape} tint={VERITY.tint} state="working" size="30" />
                  <div>
                    <b>Verity is checking version {doc.version}</b>
                    <AgentSteps steps={VERIFY_STEPS(doc, b)} at={at} solo />
                  </div>
                </div>
              ) : (
                <div className="tv-row">
                  <Btn variant="primary" onClick={runCheck}>
                    Re-run check
                  </Btn>
                  <span className="tv-dim">Verity compares version {doc.version} with the booking, field by field.</span>
                </div>
              )}
            </div>
          )}
          {active === 3 && (
            <div className="tv-row">
              <Btn variant="primary" onClick={approve}>
                Approve
              </Btn>
              <span className="tv-dim">Your approval is logged against {b.ref} in the audit trail.</span>
            </div>
          )}
          {active === 4 && (
            <div className="tv-row">
              <Btn variant="primary" onClick={release}>
                Release travel pack
              </Btn>
              <span className="tv-dim">{packBlockers.length ? `${packBlockers.length} document${packBlockers.length > 1 ? "s" : ""} on this booking still to pass.` : `All ${allDocs.length} documents on ${b.ref} pass.`}</span>
            </div>
          )}
          {active === -1 && <p className="tv-dim">Every step is done for this document.</p>}

          {result !== null && !running && (
            <Notice tone={result ? "bad" : "ok"} title={result ? `${result} difference${result > 1 ? "s" : ""} still open` : "Verity: every field matches the booking"}>
              {result ? "The pack stays held." : "Approve the document, then release the travel pack."}
            </Notice>
          )}

          {crit.length > 0 && active < 3 && (
            <div className="op-locked">
              <span>
                <b>Approve</b> and <b>Release travel pack</b> stay locked while {crit.length} critical difference{crit.length > 1 ? "s are" : " is"} open.
              </span>
              <Btn size="sm" variant="ghost" onClick={approve}>
                Try to approve
              </Btn>
            </div>
          )}
          {block === "approve" && crit.length > 0 && (
            <Notice tone="bad" title="Approval blocked">
              {crit.map((x) => x.label).join(" and ")} still differ{crit.length === 1 ? "s" : ""} from the booking. Correct the {doc.kind.toLowerCase()} first.
            </Notice>
          )}
          {block === "release" && packBlockers.length > 0 && (
            <Notice tone="bad" title="Travel pack held">
              Every document must pass first: {packBlockers.map((d) => `${d.kind} (${STATUS[d.status].label.toLowerCase()})`).join(", ")}.
            </Notice>
          )}
        </div>
      </Card>

      {/* split screen */}
      <Card pad={false} className="op-split-card">
        <div className="op-split" role="table" aria-label="Booking compared with document">
          <div className="op-split-head" role="row">
            <span role="columnheader">
              <BrandLogo tool="vertical" size={18} /> Booking (Vertical)
              <small>{b.verticalRef}</small>
            </span>
            <span role="columnheader">
              Document
              <small>
                {doc.ref} · version {doc.version} · received {fmtDate(doc.received)}
              </small>
            </span>
          </div>
          {doc.fields.map((x, i) => {
            const diff = x.booking !== x.doc;
            return (
              <div key={x.label} role="row" className={cls("op-f", diff && (x.critical ? "is-crit" : "is-diff"))} style={{ "--i": i } as CSSProperties}>
                <span role="cell" className="op-f-cell">
                  <small>
                    {x.label}
                    {x.critical && " · critical"}
                  </small>
                  <span>{x.booking}</span>
                </span>
                <span role="cell" className="op-f-cell">
                  <small>
                    {x.label}
                    {diff && <em>{x.critical ? "Critical difference" : "Differs"}</em>}
                  </small>
                  <span>{x.doc}</span>
                </span>
              </div>
            );
          })}
          <div className="op-split-foot">
            {doc.fields.length - diffs.length} of {doc.fields.length} fields match{crit.length ? ` · ${crit.length} critical difference${crit.length > 1 ? "s" : ""}` : ""}
          </div>
        </div>
      </Card>

      <div className="op-two">
        {/* the voucher itself */}
        <div className={cls("op-voucher", crit.length > 0 && "is-flag")}>
          <header>
            <div>
              <b>{doc.supplier}</b>
              <span>{doc.kind}</span>
            </div>
            <div className="op-v-ref">
              <small>Ref</small>
              <b>{doc.ref}</b>
              <small>Version {doc.version}</small>
            </div>
          </header>
          <dl>
            {doc.fields.map((x) => (
              <div key={x.label} className={cls(x.booking !== x.doc && (x.critical ? "is-crit" : "is-diff"))}>
                <dt>{x.label}</dt>
                <dd>{x.doc}</dd>
              </div>
            ))}
          </dl>
          <footer>
            Issued to {BRANDS[b.brand].name} for {b.paxNames.join(" and ")} · received {fmtDate(doc.received)}
          </footer>
        </div>

        <div className="tv-stack">
          <Card title={`Other documents on ${b.ref}`} meta={siblings.length ? `${siblings.length} more` : "None"}>
            {siblings.length ? (
              <ul className="op-mini">
                {siblings.map((d) => (
                  <li key={d.id}>
                    <button type="button" className="op-mini-btn" onClick={() => onPick(d.id)}>
                      <b>{d.kind}</b>
                      <small>
                        {d.supplier} · {d.ref} · {d.fields.length} fields
                      </small>
                    </button>
                    <DocChip status={d.status} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="tv-faint">This is the only document on the booking.</p>
            )}
            <div className="op-card-foot">
              <button type="button" className="tv-link" onClick={() => go("Bookings", { bookingId: b.id })}>
                Open {b.ref} in Bookings
              </button>
            </div>
          </Card>

          <Card title="Audit trail" meta={`${trail.length} entr${trail.length === 1 ? "y" : "ies"} for this document and booking`}>
            {trail.length ? (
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
            ) : (
              <p className="tv-faint">Nothing logged yet.</p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
