/* Global travel overlays: the customer proposal, the traveller portal and the
   toasts. The proposal and the portal are customer-facing, so they never show
   supplier costs, margins or internal notes. */
import "./travel.css";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Btn, Chip, Seg } from "../components/ui";
import { A, useTravel, toast } from "./store";
import { nightsOf, sortComponents, totals } from "./calc";
import { BRANDS, staffName } from "./catalog";
import { destPhoto, Glyph, KIND_ICON, Photo } from "./kit";
import { addDays, cls, daysBetween, eur, fmtDate, fmtDay, fmtRange, todayISO } from "./util";
import type { Component, Itinerary } from "./types";

export default function TravelOverlays() {
  const s = useTravel();
  return createPortal(
    <>
      {s.proposal.open && <Proposal />}
      {s.portal && <Portal />}
      <div className="tv-toasts" aria-live="polite">
        {s.toasts.map((t) => (
          <div key={t.id} className={cls("tv-toast", t.tone === "warn" && "is-warn")}>{t.text}</div>
        ))}
      </div>
    </>,
    document.querySelector("[data-theme]") || document.body,
  );
}

/* What the customer reads for each line: no supplier, no cost. */
function customerLine(c: Component) {
  const n = nightsOf(c);
  switch (c.kind) {
    case "flight": return { t: c.title.replace(" to ", " to "), d: `${c.detail.split(",")[0]}, departs ${c.time}${c.arrive ? ", arrives " + c.arrive : ""}` };
    case "hotel": return { t: `${n} night${n > 1 ? "s" : ""} at ${c.title.split(",")[0]}`, d: [c.room, c.board?.toLowerCase()].filter(Boolean).join(", ") || c.detail };
    case "cruise": return { t: `${n} nights on ${c.title.split(",")[0]}`, d: `${c.room || "Cabin"} cabin. Calling at ${(c.ports || []).filter((p) => p !== "At sea").slice(1).join(", ")}` };
    case "rail": return { t: c.title, d: `${c.detail}, departs ${c.time}` };
    case "transfer": return { t: c.title, d: "Private, with meet and greet" };
    case "excursion": return { t: c.title, d: c.detail };
    default: return { t: c.title, d: c.detail };
  }
}

function Proposal() {
  const s = useTravel();
  const q = s.quotes.find((x) => x.id === s.proposal.quoteId) || s.quotes.find((x) => x.itineraryId === s.proposal.itineraryId);
  const it = s.itineraries.find((i) => i.id === (s.proposal.itineraryId || q?.itineraryId));
  const [customer, setCustomer] = useState(s.proposal.customer);
  const [asking, setAsking] = useState(false);
  const [msg, setMsg] = useState("");
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && A.closeProposal();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);
  if (!it) return null;
  const t = totals(it);
  const brand = BRANDS[it.brand];
  const trav = s.travellers.find((x) => x.id === it.travellerId);
  const sell = q?.sell ?? t.sell;
  const deposit = it.travellerId === "tr-murphy" ? 1500 : t.deposit;
  const comps = sortComponents(it.components);
  const heroPhoto = comps.find((c) => c.kind === "hotel")?.photo || q?.photo;
  const days: string[] = [];
  for (let d = it.start; d <= it.end; d = addDays(d, 1)) days.push(d);
  const status = q?.status;
  return (
    <div className="tv-prop-overlay" role="dialog" aria-modal="true" aria-label={`Proposal for ${trav?.name}`}>
      <div className="tv-prop-bar">
        <b>{customer ? "Customer view" : "Proposal preview"}</b>
        <span className="tv-dim">{q ? `${q.ref}, version ${q.version}` : "Not yet a quote"} · Costs and margins are never shown here</span>
        <div className="ui-spacer" />
        {!customer && q && (status === "draft" || status === "changes") && <Btn variant="primary" onClick={() => A.sendQuote(q.id)}>Send to customer</Btn>}
        {!customer && !q && <Btn variant="primary" onClick={() => { const id = A.generateQuote(it.id); A.openProposal({ quoteId: id }); }}>Generate quote</Btn>}
        <Seg size="sm" label="View" value={customer ? "c" : "s"} onPick={(v) => setCustomer(v === "c")} items={[{ id: "s", label: "Consultant" }, { id: "c", label: "Customer" }]} />
        <Btn onClick={() => window.print()}>Print</Btn>
        <Btn onClick={() => A.closeProposal()}>Close</Btn>
      </div>
      <article className={cls("tv-paper", "is-" + it.brand)}>
        <header className="tv-paper-head">
          <img src={it.brand === "freedom" ? "/brand/freedom-wordmark.png" : brand.logo} alt={brand.name} className="tv-paper-logo" />
          <div>
            <span>{brand.tagline}</span>
            <small>{brand.phone} · {brand.email}</small>
          </div>
        </header>
        <div className="tv-paper-hero">
          <Photo src={heroPhoto} alt={it.name} />
          <div>
            <span>Prepared for {it.paxNames.join(" and ")}</span>
            <h1>{q?.dest || it.name}</h1>
            <p>{fmtRange(it.start, it.end)} · {t.nights} nights · from {it.airport}</p>
          </div>
        </div>
        <section className="tv-paper-intro">
          <p>Dear {trav?.first || "traveller"},</p>
          <p>
            Thank you for planning this one with us. Below is your trip day by day, with everything included and one price for the whole holiday.
            Hold it with a deposit of {eur(deposit)}; the balance is due {fmtDate(addDays(it.start, -56))}.
          </p>
          <p className="tv-sign">{staffName(it.consultant)}, {brand.name}</p>
        </section>
        <section>
          <h2>Your trip, day by day</h2>
          <ol className="tv-paper-days">
            {days.map((d, i) => {
              const list = comps.filter((c) => c.start === d);
              if (!list.length) return null;
              return (
                <li key={d}>
                  <span className="tv-paper-day">Day {i + 1}<small>{fmtDay(d)}</small></span>
                  <div>
                    {list.map((c) => {
                      const l = customerLine(c);
                      return (
                        <div key={c.id} className="tv-paper-item">
                          <Glyph d={KIND_ICON[c.kind]} size={15} />
                          <span><b>{l.t}</b><small>{l.d}</small></span>
                          {(c.kind === "hotel" || c.kind === "cruise") && c.photo && <Photo src={c.photo} alt={c.title} className="tv-paper-ph" />}
                        </div>
                      );
                    })}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
        <section className="tv-paper-price">
          <h2>Your price</h2>
          <div className="tv-paper-total">
            <div><span>Total for {it.pax}</span><b>{eur(sell)}</b><small>{eur(Math.round(sell / it.pax))} per person</small></div>
            <div><span>Deposit to confirm</span><b>{eur(deposit)}</b><small>Balance {eur(sell - deposit)} by {fmtDate(addDays(it.start, -56))}</small></div>
          </div>
          <ul className="tv-paper-incl">
            <li>Return flights from {it.airport} with a checked bag each</li>
            <li>All accommodation and the cruise as described</li>
            <li>Private transfers throughout</li>
            <li>Package holiday protection under the Package Travel Regulations</li>
          </ul>
          <p className="tv-paper-small">Prices are for this demonstration only and are not an offer. Availability is not held. Passports must be valid for at least three months after you return.</p>
        </section>
        {q && (
          <footer className="tv-paper-act">
            {status === "accepted" ? (
              <p className="tv-accepted">Accepted. Your consultant will send the deposit link and confirm every booking.</p>
            ) : asking ? (
              <div className="tv-ask">
                <label className="tv-field">
                  <span>What would you like to change?</span>
                  <textarea value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="For example, a sea-view room in Barcelona" />
                </label>
                <div className="tv-row">
                  <Btn variant="primary" disabled={!msg.trim()} onClick={() => { A.requestChanges(q.id, msg.trim()); setAsking(false); }}>Send request</Btn>
                  <Btn onClick={() => setAsking(false)}>Cancel</Btn>
                </div>
              </div>
            ) : (
              <div className="tv-row">
                <Btn variant="solid" onClick={() => A.acceptQuote(q.id)}>Accept this proposal</Btn>
                <Btn onClick={() => setAsking(true)}>Request changes</Btn>
                {status === "changes" && q.changeRequest && <Chip tone="warn">Change requested: {q.changeRequest}</Chip>}
              </div>
            )}
          </footer>
        )}
        <p className="tv-paper-small tv-paper-lic">{brand.licence} Demonstration document, fictional data.</p>
      </article>
    </div>
  );
}

/* ── Traveller Portal: mobile first ───────────────────────────────────── */
const PORTAL_PEOPLE = [
  { id: "tr-murphy", label: "Murphy" },
  { id: "tr-gleeson", label: "Gleeson" },
  { id: "tr-hayes", label: "Hayes" },
];

function Portal() {
  const s = useTravel();
  const [who, setWho] = useState("tr-murphy");
  const [tab, setTab] = useState<"trip" | "docs" | "pay" | "chat">("trip");
  const [msg, setMsg] = useState("");
  const trav = s.travellers.find((t) => t.id === who);
  const bk = s.bookings.filter((b) => b.travellerId === who).sort((a, b) => a.depart.localeCompare(b.depart)).find((b) => b.ret >= todayISO());
  const q = s.quotes.find((x) => x.travellerId === who && (x.status === "sent" || x.status === "viewed" || x.status === "draft" || x.status === "accepted"));
  const it: Itinerary | undefined = s.itineraries.find((i) => i.id === (bk?.itineraryId || q?.itineraryId));
  const brand = BRANDS[bk?.brand || trav?.brand || "freedom"];
  const pays = s.payments.filter((p) => p.bookingId === bk?.id && (p.kind === "deposit" || p.kind === "balance"));
  const docs = s.docs.filter((d) => d.bookingId === bk?.id);
  const start = bk?.depart || it?.start;
  const left = start ? daysBetween(todayISO(), start) : 0;
  const released = bk?.docs === "released";
  return (
    <div className="tv-portal-scrim" role="dialog" aria-modal="true" aria-label="Traveller portal">
      <div className="tv-portal-side">
        <b>Traveller Portal</b>
        <p className="tv-dim">What a customer sees on their phone. No costs, margins or internal notes.</p>
        <Seg label="Customer" value={who} onPick={(v) => { setWho(v); setTab("trip"); }} items={PORTAL_PEOPLE.map((p) => ({ id: p.id, label: p.label }))} />
        <Btn onClick={() => A.closePortal()}>Back to Pulse</Btn>
      </div>
      <div className={cls("tv-phone", "is-" + (bk?.brand || trav?.brand))}>
        <div className="tv-phone-top">
          <img src={brand.id === "freedom" ? "/brand/freedom-wordmark.png" : brand.logo} alt={brand.name} />
          <span>Hi {trav?.first}</span>
        </div>
        <div className="tv-phone-hero">
          <Photo src={bk ? s.itineraries.find((i) => i.id === bk.itineraryId)?.components.find((c) => c.kind === "hotel")?.photo || q?.photo || destPhoto(bk.dest) : q?.photo} alt="" />
          <div>
            <b>{bk?.dest || q?.dest || "Your next trip"}</b>
            <span>{start ? (left > 0 ? `${left} days to go` : left === 0 ? "You leave today" : "Travelling now") : "Nothing booked yet"}</span>
          </div>
        </div>
        <nav className="tv-phone-tabs">
          {(["trip", "docs", "pay", "chat"] as const).map((k) => (
            <button key={k} type="button" className={tab === k ? "is-on" : ""} onClick={() => setTab(k)}>{({ trip: "Trip", docs: "Documents", pay: "Payments", chat: "Messages" } as const)[k]}</button>
          ))}
        </nav>
        <div className="tv-phone-body">
          {tab === "trip" && (
            <>
              {!bk && q && q.status !== "accepted" && (
                <div className="tv-phone-card is-accent">
                  <b>Your proposal is ready</b>
                  <span>{q.dest}, {eur(q.sell)} for {it?.pax || 2}</span>
                  <Btn variant="solid" onClick={() => A.openProposal({ quoteId: q.id, customer: true })}>View proposal</Btn>
                </div>
              )}
              {it ? sortComponents(it.components).map((c) => {
                const l = customerLine(c);
                return (
                  <div key={c.id} className="tv-phone-row">
                    <Glyph d={KIND_ICON[c.kind]} size={15} />
                    <span><b>{l.t}</b><small>{fmtDate(c.start, false)}{c.time ? ", " + c.time : ""}</small></span>
                  </div>
                );
              }) : bk ? bk.items.map((x, i) => (
                <div key={i} className="tv-phone-row"><Glyph d={KIND_ICON[x.kind]} size={15} /><span><b>{x.title}</b><small>{fmtDate(x.date, false)}</small></span></div>
              )) : <p className="tv-dim">Nothing here yet.</p>}
            </>
          )}
          {tab === "docs" && (
            <>
              {bk && !released && <div className="tv-phone-card"><b>Your travel pack is being checked</b><span>We check every voucher against your booking before we release it. You will get a message when it is ready.</span></div>}
              {bk && released && docs.map((d) => <div key={d.id} className="tv-phone-row"><Glyph d={KIND_ICON.custom} size={15} /><span><b>{d.kind}</b><small>{d.supplier} · ref {d.ref}</small></span><Chip tone="ok">Ready</Chip></div>)}
              {!bk && <p className="tv-dim">Documents appear here once your holiday is booked.</p>}
            </>
          )}
          {tab === "pay" && (
            <>
              {pays.length ? pays.map((p) => (
                <div key={p.id} className="tv-phone-row">
                  <span><b>{p.kind === "deposit" ? "Deposit" : "Balance"} {eur(p.amount)}</b><small>{p.paid ? `Paid ${fmtDate(p.paid)}` : `Due ${fmtDate(p.due)}`}</small></span>
                  {p.paid ? <Chip tone="ok">Paid</Chip> : <Btn size="sm" variant="primary" onClick={() => { A.pay(p.id, p.amount, "Card (demo)"); toast("Demo payment recorded. No card was charged."); }}>Pay</Btn>}
                </div>
              )) : <p className="tv-dim">No payments due.</p>}
              <p className="tv-faint">Demo only. No card details are collected and nothing is charged.</p>
            </>
          )}
          {tab === "chat" && (
            <>
              {(trav?.comms || []).slice(0, 4).map((c, i) => (
                <div key={i} className={cls("tv-bubble", c.by === trav?.name ? "is-me" : "")}><small>{c.by} · {fmtDate(c.date, false)}</small>{c.text}</div>
              ))}
              <div className="tv-phone-send">
                <input className="tv-input" value={msg} onChange={(e) => setMsg(e.target.value)} placeholder={`Message ${staffName(trav?.consultant || "niamh").split(" ")[0]}`} aria-label="Message your consultant" />
                <Btn variant="primary" disabled={!msg.trim()} onClick={() => { if (trav) A.logComm(trav.id, msg.trim(), "WhatsApp"); setMsg(""); toast("Message added to the customer record. Nothing was sent outside the demo."); }}>Send</Btn>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
