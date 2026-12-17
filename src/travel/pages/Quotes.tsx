/* Quotes: every proposal for both brands, what each customer has done with it,
   and what to do next. Echo drafts follow-ups for quotes left unanswered after
   48 hours; nothing leaves the demo until a consultant approves it, and even
   then the send is simulated. */
import { useEffect, useState, type CSSProperties } from "react";
import { Avatar, Btn, Card, Chip, Drawer, Empty, Menu, PageHead, Seg } from "../../components/ui";
import AgentFace from "../../components/AgentFace";
import { A, go, inBrand, set, toast, useTravel } from "../store";
import { staffName } from "../catalog";
import { BrandTag, Glyph, Notice, QuoteChip } from "../kit";
import { addDays, cls, eur, fmtDate, pct, rel, todayISO } from "../util";
import type { Quote, QuoteStatus } from "../types";
import "./sales.css";

type Filter = "all" | "awaiting" | "followup" | "changes" | "accepted" | "expired";
const ECHO = { shape: "low-dome", tint: "#2b1b1e" };
const STATUS_WORD: Record<QuoteStatus, string> = { draft: "draft", sent: "sent", viewed: "viewed", changes: "changes asked", accepted: "accepted", expired: "expired", declined: "declined" };
const ORDER: QuoteStatus[] = ["draft", "sent", "viewed", "changes", "accepted", "expired", "declined"];

const isMurphy = (q: Quote) => q.travellerId === "tr-murphy" || q.enquiryId === "enq-murphy";
const margin = (q: Quote) => (q.sell ? ((q.sell - q.cost) / q.sell) * 100 : 0);
/** Sent or viewed, sent at least 48 hours ago, and no answer yet. */
const followUpDue = (q: Quote, today: string) => (q.status === "sent" || q.status === "viewed") && !!q.sent && q.sent <= addDays(today, -2);

export default function Quotes() {
  const s = useTravel();
  const f = inBrand(s);
  const today = todayISO();
  const internal = s.role !== "traveller";
  const [filter, setFilter] = useState<Filter>(asFilter(s.focus.filter));
  const [openId, setOpenId] = useState<string | null>(s.focus.quoteId || null);

  useEffect(() => {
    const fo = s.focus;
    if (!fo.quoteId && !fo.filter) return;
    if (fo.quoteId) setOpenId(fo.quoteId);
    if (fo.filter) setFilter(asFilter(fo.filter));
    set((x) => ({ focus: { ...x.focus, quoteId: undefined, filter: undefined } }));
  }, [s.focus]);

  const all = s.quotes.filter(f);
  const match: Record<Filter, (q: Quote) => boolean> = {
    all: () => true,
    awaiting: (q) => q.status === "sent" || q.status === "viewed",
    followup: (q) => followUpDue(q, today),
    changes: (q) => q.status === "changes",
    accepted: (q) => q.status === "accepted",
    expired: (q) => q.status === "expired" || (q.expires < today && q.status !== "accepted" && q.status !== "declined" && q.status !== "draft"),
  };
  const count = (k: Filter) => all.filter(match[k]).length;
  // The Murphy proposal is the one everybody asks about: always first.
  const rows = all
    .filter(match[filter])
    .sort((a, b) => Number(isMurphy(b)) - Number(isMurphy(a)) || (b.sent || "").localeCompare(a.sent || "") || a.ref.localeCompare(b.ref));
  const tName = (id: string) => s.travellers.find((t) => t.id === id)?.name || "Traveller";
  const chased = (q: Quote) => s.tasks.some((t) => !t.done && t.focus?.quoteId === q.id);
  const byStatus = ORDER.map((st) => [st, all.filter((q) => q.status === st).length] as const).filter(([, n]) => n > 0);

  return (
    <div className="ui-page is-wide">
      <PageHead
        title="Quotes"
        sub={`${all.length} quotes: ${byStatus.map(([st, n]) => `${n} ${STATUS_WORD[st]}`).join(", ")}`}
      >
        <Seg
          label="Filter quotes"
          value={filter}
          onPick={(v) => setFilter(v as Filter)}
          items={[
            { id: "all", label: "All", count: String(all.length) },
            { id: "awaiting", label: "Awaiting reply", count: String(count("awaiting")) },
            { id: "followup", label: "Follow-up due", count: String(count("followup")) },
            { id: "changes", label: "Changes requested", count: String(count("changes")) },
            { id: "accepted", label: "Accepted", count: String(count("accepted")) },
            { id: "expired", label: "Expired", count: String(count("expired")) },
          ]}
        />
      </PageHead>

      {filter === "followup" && rows.length > 0 && (
        <Notice tone="info" title={`${rows.length} ${rows.length === 1 ? "quote has" : "quotes have"} gone 48 hours without an answer`}>
          Echo has a follow-up ready for each one. Open a quote to read it and approve it.
        </Notice>
      )}

      {!rows.length ? (
        <Card>
          <Empty title="No quotes here" sub={filter === "followup" ? "Every sent quote has an answer or is inside 48 hours." : "Try another filter."} />
        </Card>
      ) : (
        <Card pad={false}>
          <div
            className="ui-table"
            role="table"
            aria-label="Quotes"
            style={{ "--cols": `78px minmax(150px,1.3fr) minmax(140px,1.2fr) minmax(120px,1fr) 88px${internal ? " 70px" : ""} 44px 128px 84px 84px 118px` } as CSSProperties}
          >
            <div className="ui-tr is-head" role="row">
              <span className="ui-td" role="columnheader">Ref</span>
              <span className="ui-td" role="columnheader">Traveller</span>
              <span className="ui-td" role="columnheader">Destination</span>
              <span className="ui-td" role="columnheader">Consultant</span>
              <span className="ui-td is-end" role="columnheader">Sell</span>
              {internal && <span className="ui-td is-end" role="columnheader">Margin</span>}
              <span className="ui-td is-end" role="columnheader">Ver.</span>
              <span className="ui-td" role="columnheader">Status</span>
              <span className="ui-td" role="columnheader">Sent</span>
              <span className="ui-td" role="columnheader">Expires</span>
              <span className="ui-td" role="columnheader" aria-label="Action" />
            </div>
            {rows.map((q, i) => {
              const due = followUpDue(q, today);
              const booked = s.bookings.find((b) => b.quoteId === q.id);
              const lapsing = q.expires >= today && q.expires <= addDays(today, 3) && (q.status === "sent" || q.status === "viewed");
              return (
                <div
                  key={q.id}
                  role="row"
                  tabIndex={0}
                  className={cls("ui-tr is-click", isMurphy(q) && "sl-pin")}
                  style={{ "--i": Math.min(i, 20) } as CSSProperties}
                  onClick={() => setOpenId(q.id)}
                  onKeyDown={(e) => e.key === "Enter" && setOpenId(q.id)}
                >
                  <span className="ui-td tv-dim" role="cell">{q.ref}</span>
                  <span className="ui-td" role="cell">
                    <span className="sl-cell-who">
                      <b>{tName(q.travellerId)}</b>
                      <BrandTag brand={q.brand} />
                    </span>
                  </span>
                  <span className="ui-td" role="cell" title={q.title}>{q.dest}</span>
                  <span className="ui-td" role="cell">
                    <span className="sl-cell-who"><Avatar name={staffName(q.consultant)} size={22} />{staffName(q.consultant)}</span>
                  </span>
                  <span className="ui-td is-end tv-money" role="cell">{eur(q.sell)}</span>
                  {internal && <span className={cls("ui-td is-end", margin(q) < 14 && "sl-late")} role="cell">{pct(margin(q))}</span>}
                  <span className="ui-td is-end tv-dim" role="cell">v{q.version}</span>
                  <span className="ui-td" role="cell"><QuoteChip status={q.status} /></span>
                  <span className={cls("ui-td", due && "sl-late")} role="cell">{q.sent ? fmtDate(q.sent, false) : <span className="tv-faint">Not sent</span>}</span>
                  <span className={cls("ui-td", lapsing && "sl-late")} role="cell">{fmtDate(q.expires, false)}</span>
                  <span className="ui-td is-end" role="cell">
                    {q.status === "accepted" ? (
                      <Btn size="sm" variant={booked ? "ghost" : "primary"} onClick={(e) => { e.stopPropagation(); convert(q.id); }}>
                        {booked ? "Booking" : "Convert"}
                      </Btn>
                    ) : due ? (
                      chased(q) ? <Chip tone="ok">Followed up</Chip> : <Btn size="sm" variant="primary" onClick={(e) => { e.stopPropagation(); setOpenId(q.id); }}>Follow up</Btn>
                    ) : q.status === "draft" ? (
                      <Btn size="sm" onClick={(e) => { e.stopPropagation(); A.sendQuote(q.id); }}>Send</Btn>
                    ) : null}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>
      )}
      <p className="tv-faint sl-foot">Margin is internal and never appears on a proposal. Follow-up due means sent or viewed at least 48 hours ago with no reply.</p>

      {openId && <QuoteDrawer key={openId} id={openId} internal={internal} onClose={() => setOpenId(null)} />}
    </div>
  );
}

function asFilter(x?: string): Filter {
  return x === "awaiting" || x === "followup" || x === "changes" || x === "accepted" || x === "expired" ? x : "all";
}

function convert(qid: string) {
  const id = A.convert(qid);
  if (id) go("Bookings", { bookingId: id });
}

/* ── one quote ────────────────────────────────────────────────────────── */
function QuoteDrawer({ id, internal, onClose }: { id: string; internal: boolean; onClose: () => void }) {
  const s = useTravel();
  const today = todayISO();
  const q = s.quotes.find((x) => x.id === id);
  const [draft, setDraft] = useState<string | null>(null);
  if (!q) return null;
  const t = s.travellers.find((x) => x.id === q.travellerId);
  const first = t?.first || "there";
  const me = staffName(q.consultant).split(" ")[0];
  const booking = s.bookings.find((b) => b.quoteId === q.id);
  const due = followUpDue(q, today);
  const tasks = s.tasks.filter((x) => x.focus?.quoteId === q.id);
  const channel: "WhatsApp" | "Email" = t?.consent.whatsapp ? "WhatsApp" : "Email";
  const deposit = Math.round((q.sell * q.depositPct) / 100);

  const echoDraft = () =>
    q.status === "changes"
      ? `Hi ${first}, thanks for coming back on the ${q.title} proposal. ${q.changeRequest ? `You asked: “${q.changeRequest}” ` : ""}I'm looking at that now and will send a new version by ${fmtDate(addDays(today, 1))}. ${me}`
      : `Hi ${first}, just checking you had a chance to look at the ${q.title} proposal I sent on ${fmtDate(q.sent)}. Happy to change anything at all, and it is valid until ${fmtDate(q.expires)}. Would a quick call this week suit? ${me}`;

  const approve = () => {
    if (!draft?.trim() || !t) return;
    A.followUp(`Chase ${q.ref} with ${t.name} if no reply`, q.consultant, addDays(today, 2), "Quotes", { quoteId: q.id });
    A.logComm(t.id, draft.trim(), channel);
    toast("Nothing left the demo: the follow-up is saved to the record only");
    setDraft(null);
  };

  const primary =
    q.status === "accepted"
      ? { label: booking ? "Open booking" : "Convert to booking", run: () => (booking ? go("Bookings", { bookingId: booking.id }) : convert(q.id)) }
      : q.status === "draft"
        ? { label: "Send", run: () => A.sendQuote(q.id) }
        : q.status === "changes" && q.itineraryId
          ? { label: "Open in Holiday Builder", run: () => go("Builder", { itineraryId: q.itineraryId }) }
          : q.status === "sent" || q.status === "viewed" || q.status === "changes"
            ? { label: "Follow up", run: () => setDraft(echoDraft()) }
            : { label: "Preview proposal", run: () => A.openProposal({ quoteId: q.id }) };

  const more = [
    { label: "Preview proposal", onSelect: () => A.openProposal({ quoteId: q.id }) },
    { label: q.status === "draft" ? "Send" : "Send again", onSelect: () => A.sendQuote(q.id) },
    ...(q.status !== "accepted" && q.status !== "draft" ? [{ label: "Follow up with Echo", onSelect: () => setDraft(echoDraft()) }] : []),
    ...(q.itineraryId ? [{ label: "Open in Holiday Builder", onSelect: () => go("Builder", { itineraryId: q.itineraryId }) }] : []),
    { label: "Open traveller", onSelect: () => go("Travellers", { travellerId: q.travellerId }) },
    ...(q.enquiryId ? [{ label: "Open enquiry", onSelect: () => go("Enquiries", { enquiryId: q.enquiryId }) }] : []),
  ].filter((m) => m.label !== primary.label && !(primary.label === "Follow up" && m.label === "Follow up with Echo"));

  return (
    <Drawer open onClose={onClose} width={620} title={`${q.ref}, ${t?.name || "Traveller"}`} sub={`${q.title}. Departs ${fmtDate(q.depart)}, with ${staffName(q.consultant)}`}>
      <div className="sl-dr">
        <div className="sl-dr-status">
          <QuoteChip status={q.status} />
          <BrandTag brand={q.brand} />
          <span className="tv-dim">
            {q.sent ? `Sent ${fmtDate(q.sent)} (${rel(q.sent, today)})` : "Not sent yet"}, valid until {fmtDate(q.expires)}
          </span>
        </div>

        <div className={cls("tv-big", internal && "is-3")}>
          <div>
            <span>Price to the customer</span>
            <b>{eur(q.sell)}</b>
            <small>Deposit {eur(deposit)} ({q.depositPct}%)</small>
          </div>
          {internal && (
            <div>
              <span>Gross profit, internal</span>
              <b>{eur(q.sell - q.cost)}</b>
              <small>{pct(margin(q))} on {eur(q.cost)} supplier cost</small>
            </div>
          )}
          <div>
            <span>Version</span>
            <b>v{q.version}</b>
            <small>{q.versions.length} in the history</small>
          </div>
        </div>

        <div className="sl-dr-acts">
          <Btn variant="primary" onClick={primary.run}>{primary.label}</Btn>
          <Menu
            label="More for this quote"
            trigger={(o, toggle) => (
              <button type="button" className="tv-more" aria-label="More for this quote" aria-expanded={o} onClick={toggle}>
                <Glyph d="M5 12h.01M12 12h.01M19 12h.01" />
              </button>
            )}
            items={more}
          />
        </div>

        {q.status === "changes" && q.changeRequest && (
          <Notice tone="warn" title={`${first} asked for changes`}>{q.changeRequest}</Notice>
        )}
        {due && !draft && !tasks.some((x) => !x.done) && (
          <Notice tone="info" title="No reply after 48 hours" action={<Btn size="sm" onClick={() => setDraft(echoDraft())}>Read Echo's draft</Btn>}>
            Sent {rel(q.sent || today, today)}. A short nudge usually gets an answer.
          </Notice>
        )}

        {draft !== null && (
          <div className="sl-echo">
            <div className="sl-echo-head">
              <AgentFace shape={ECHO.shape} tint={ECHO.tint} state="waiting" look="hero" size={40} greet={false} />
              <div>
                <b>Echo drafted a follow-up</b>
                <small>{channel} to {t?.name}, from {staffName(q.consultant)}. Nothing goes until you approve it.</small>
              </div>
            </div>
            <textarea className="tv-input sl-area" rows={4} aria-label="Follow-up message" value={draft} onChange={(e) => setDraft(e.target.value)} />
            <div className="tv-row">
              <Btn variant="primary" disabled={!draft.trim()} onClick={approve}>Approve and send</Btn>
              <Btn variant="ghost" onClick={() => setDraft(null)}>Cancel</Btn>
              <span className="tv-faint">Also adds a chase for {fmtDate(addDays(today, 2))} to {staffName(q.consultant).split(" ")[0]}'s work.</span>
            </div>
          </div>
        )}

        <h4 className="tv-h4">Version history</h4>
        <ol className="sl-versions">
          {[...q.versions].sort((a, b) => b.v - a.v).map((v) => (
            <li key={v.v} className={cls(v.v === q.version && "is-current")}>
              <span className="sl-ver-n">v{v.v}</span>
              <div>
                <b>{v.note}</b>
                <small>{fmtDate(v.at)}</small>
              </div>
              <span className="tv-money">{eur(v.sell)}</span>
              {v.v === q.version && <Chip tone="accent">Current</Chip>}
            </li>
          ))}
        </ol>

        {tasks.length > 0 && (
          <>
            <h4 className="tv-h4">Follow-ups</h4>
            <ul className="sl-rem">
              {tasks.map((x) => (
                <li key={x.id} className={cls(x.done && "is-done", !x.done && x.due < today && "is-late")}>
                  <b>{fmtDate(x.due)}</b>
                  <span>{x.title}, {staffName(x.owner)}{x.done ? ", done" : ""}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </Drawer>
  );
}
