/* Travellers: every customer of both brands, with what they like, where they
   have been and what is open for them now. Compass reads the same record and
   suggests where they could go next, with the evidence for each idea. */
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Avatar, Btn, Card, Chip, Empty, Menu, PageHead, SearchField } from "../../components/ui";
import AgentFace from "../../components/AgentFace";
import { A, go, inBrand, set, toast, useTravel, type TState } from "../store";
import { photo, staffName } from "../catalog";
import { DESTS } from "../seed";
import { BookingChip, BrandTag, Glyph, KV, Notice, Photo, QuoteChip, StageChip } from "../kit";
import { MONTHS_LONG, addDays, cls, eur, eurK, fmtDate, monthName, monthOf, todayISO, yearOf } from "../util";
import type { Traveller } from "../types";
import "./sales.css";

const COMPASS = { shape: "offset-pebble", tint: "#10282a" };
const joinList = (xs: string[]) => (xs.length < 2 ? xs.join("") : xs.slice(0, -1).join(", ") + " and " + xs[xs.length - 1]);
const lifetime = (t: Traveller) => t.trips.reduce((a, x) => a + x.spend, 0);
const lastTrip = (t: Traveller) => [...t.trips].sort((a, b) => b.year * 12 + b.month - (a.year * 12 + a.month))[0];
const stars = (n: number) => (
  <span className="sl-stars" aria-label={`${n} of 5`}>
    {"★".repeat(Math.max(0, Math.min(5, n)))}
    <i>{"★".repeat(5 - Math.max(0, Math.min(5, n)))}</i>
  </span>
);

export default function Travellers() {
  const s = useTravel();
  const f = inBrand(s);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<string>(s.focus.travellerId || "tr-brennan");

  useEffect(() => {
    if (!s.focus.travellerId) return;
    setSel(s.focus.travellerId);
    set((x) => ({ focus: { ...x.focus, travellerId: undefined } }));
  }, [s.focus]);

  const all = s.travellers.filter(f);
  const needle = q.trim().toLowerCase();
  // The named stories first, then everyone else by surname.
  const list = all
    .filter((x) => !needle || `${x.name} ${x.town} ${x.email} ${x.trips.map((y) => y.dest).join(" ")}`.toLowerCase().includes(needle))
    .sort((a, b) => Number(/^tr-\d/.test(a.id)) - Number(/^tr-\d/.test(b.id)) || a.last.localeCompare(b.last) || a.first.localeCompare(b.first));

  const t = all.find((x) => x.id === sel) || list[0];
  const repeat = all.filter((x) => x.trips.length > 1).length;
  const consent = all.filter((x) => x.consent.email).length;

  return (
    <div className="ui-page is-wide">
      <PageHead title="Travellers" sub={`${all.length} travellers, ${repeat} repeat customers, ${consent} with email consent`} />
      <div className="sl-tv">
        <aside className="sl-tv-list">
          <SearchField value={q} onChange={setQ} placeholder="Name, town or a place they went" />
          <p className="tv-faint sl-tv-count">{list.length === all.length ? `${all.length} travellers` : `${list.length} of ${all.length}`}</p>
          <ul className="sl-people" aria-label="Travellers">
            {list.map((x) => {
              const lt = lastTrip(x);
              return (
                <li key={x.id}>
                  <button type="button" className={cls("sl-person", x.id === t?.id && "is-on")} aria-current={x.id === t?.id} onClick={() => setSel(x.id)}>
                    <Avatar name={x.name} size={30} />
                    <span className="sl-person-main">
                      <b>{x.name}</b>
                      <small>{x.town}</small>
                    </span>
                    <span className="sl-person-end">
                      <b className="tv-money">{lifetime(x) ? eurK(lifetime(x)) : "New"}</b>
                      <small>{lt ? `${lt.dest.split(" and ")[0]}, ${lt.year}` : "No trips yet"}</small>
                    </span>
                  </button>
                </li>
              );
            })}
            {!list.length && <li><Empty title="Nobody matches" sub="Try a surname, a town or a destination." /></li>}
          </ul>
        </aside>
        <section className="sl-tv-main">{t ? <Profile key={t.id} t={t} s={s} /> : <Card><Empty title="No travellers in this brand" /></Card>}</section>
      </div>
    </div>
  );
}

/* ── the profile ──────────────────────────────────────────────────────── */
function Profile({ t, s }: { t: Traveller; s: TState }) {
  const today = todayISO();
  const enqs = s.enquiries.filter((e) => e.travellerId === t.id);
  const quotes = s.quotes.filter((q) => q.travellerId === t.id);
  const bookings = s.bookings.filter((b) => b.travellerId === t.id);
  const ends = [
    ...bookings.filter((b) => b.status !== "returned").map((b) => b.ret),
    ...quotes.filter((q) => ["draft", "sent", "viewed", "changes", "accepted"].includes(q.status)).map((q) => q.depart),
    ...enqs.filter((e) => e.stage !== "lost" && e.stage !== "booked").map((e) => e.end),
  ].filter((d) => d >= today).sort();
  const lastEnd = ends[ends.length - 1];
  const travelsWith = t.household.length ? `Travels with ${joinList(t.household.map((h) => `${h.name} (${h.rel.toLowerCase()})`))}` : "Travels alone";
  const openEnq = enqs.find((e) => e.stage !== "lost" && e.stage !== "booked");

  return (
    <div className="tv-stack">
      <Card className="sl-prof-head">
        <div className="sl-prof-top">
          <Avatar name={t.name} size={52} />
          <div className="sl-prof-id">
            <h2>{t.name}</h2>
            <p>
              {t.town}, customer since {t.since}. {travelsWith}.
            </p>
            <div className="tv-row">
              <BrandTag brand={t.brand} />
              <span className="sl-cell-who tv-dim">
                <Avatar name={staffName(t.consultant)} size={20} />
                {staffName(t.consultant)}
              </span>
              {t.solo && <Chip tone="accent">Solo traveller</Chip>}
            </div>
          </div>
          <div className="sl-prof-figs">
            <div><span>Lifetime spend</span><b className="tv-money">{eur(lifetime(t))}</b></div>
            <div><span>Trips with us</span><b>{t.trips.length}</b></div>
          </div>
        </div>
        {openEnq && (
          <div className="sl-prof-open">
            <span className="tv-dim">Open now:</span> <b>{openEnq.destination}</b> <StageChip stage={openEnq.stage} />
            <Btn size="sm" variant="ghost" onClick={() => go("Enquiries", { enquiryId: openEnq.id })}>Open enquiry</Btn>
          </div>
        )}
      </Card>

      <WhereNext t={t} s={s} />

      <div className="sl-prof-grid">
        <Card title="Preferences" meta="From past bookings and conversations with the consultant">
          <KV
            items={[
              ["Email", t.email],
              ["Phone", t.phone],
              ["Airports", t.airports.join(", ")],
              ["Airlines", t.airlines.join(", ")],
              ["Cabin", t.cabin],
              ["Room", t.room],
              ["Board", t.board],
              ["Hotel style", t.hotelStyle],
              ["Dietary", t.dietary || "None noted"],
              ["Access", t.access || "None noted"],
              ["Preferred months", t.months.map((m) => MONTHS_LONG[m - 1]).join(", ")],
              ["Budget range", `${eur(t.budget[0])} to ${eur(t.budget[1])}`],
            ]}
          />
          {t.interests.length > 0 && (
            <div className="tv-row sl-tags">
              {t.interests.map((i) => <Chip key={i}>{i}</Chip>)}
            </div>
          )}
        </Card>
        <div className="tv-stack">
          <Card title="Passports" meta={lastEnd ? `Checked against travel up to ${fmtDate(lastEnd)}` : "No upcoming travel to check against"}>
            {t.passport.length ? (
              <ul className="sl-pass">
                {t.passport.map((p) => {
                  const st = passportState(p.expires, today, lastEnd);
                  return (
                    <li key={p.name} className={"is-" + st.tone}>
                      <div>
                        <b>{p.name}</b>
                        <small>{st.text}</small>
                      </div>
                      <span>{fmtDate(p.expires)}</span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="tv-faint">No passport details on file yet.</p>
            )}
          </Card>
          <Card title="Marketing consent">
            <div className="sl-consent">
              {(["email", "sms", "whatsapp"] as const).map((k) => (
                <span key={k} className={cls("sl-consent-pill", t.consent[k] ? "is-yes" : "is-no")}>
                  <Glyph d={t.consent[k] ? "m5 12.5 4.5 4.5L19 7.5" : "M6 6l12 12M18 6 6 18"} size={13} />
                  {k === "sms" ? "SMS" : k === "whatsapp" ? "WhatsApp" : "Email"}
                </span>
              ))}
            </div>
            <p className="tv-faint sl-consent-note">Channels without consent are left out of every campaign audience. Messages about a booking are not marketing and still go.</p>
          </Card>
        </div>
      </div>

      <Timeline t={t} s={s} />

      <div className="sl-prof-grid">
        <Card title="Feedback" meta={t.feedback.length ? `${t.feedback.length} ${t.feedback.length === 1 ? "review" : "reviews"}` : undefined}>
          {t.feedback.length ? (
            <ul className="sl-feed">
              {t.feedback.map((fb, i) => (
                <li key={i}>
                  <div className="tv-row">{stars(fb.score)}<span className="tv-faint">{fmtDate(fb.date)}</span></div>
                  <p>{fb.text}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="tv-faint">No feedback yet.</p>
          )}
        </Card>
        <Card title="Conversations" meta={t.comms.length ? `${t.comms.length} logged` : undefined}>
          {t.comms.length ? (
            <ul className="sl-comms">
              {t.comms.map((c, i) => (
                <li key={i}>
                  <div className="sl-comms-meta">
                    <Chip>{c.channel}</Chip>
                    <b>{c.by}</b>
                    <span className="tv-faint">{fmtDate(c.date)}</span>
                  </div>
                  <p>{c.text}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="tv-faint">Nothing logged yet.</p>
          )}
        </Card>
      </div>
    </div>
  );
}

function passportState(expires: string, today: string, tripEnd?: string): { tone: "ok" | "warn" | "bad"; text: string } {
  if (expires < today) return { tone: "bad", text: "Expired. Renew before any booking." };
  if (tripEnd && expires < tripEnd) return { tone: "bad", text: `Expires before the trip ends on ${fmtDate(tripEnd)}.` };
  if (tripEnd && expires < addDays(tripEnd, 183)) {
    const months = Math.max(0, Math.round((Date.parse(expires) - Date.parse(tripEnd)) / (30.4 * 86400000)));
    return { tone: "warn", text: `Only ${months === 1 ? "one month" : months + " months"} left after the ${monthName(monthOf(tripEnd))} ${yearOf(tripEnd)} trip. Many airlines and countries ask for six. Suggest renewing first.` };
  }
  if (expires < addDays(today, 183)) return { tone: "warn", text: "Expires within six months." };
  return { tone: "ok", text: "Valid for every trip on file." };
}

/* ── travel timeline: what is coming, then where they have been ───────── */
type TL = { key: string; date: string; title: string; sub: string; spend?: number; rating?: number; chip?: ReactNode; future: boolean; open?: () => void; note?: string };

function Timeline({ t, s }: { t: Traveller; s: TState }) {
  const bookings = s.bookings.filter((b) => b.travellerId === t.id);
  const quotes = s.quotes.filter((q) => q.travellerId === t.id && !["expired", "declined"].includes(q.status) && !bookings.some((b) => b.quoteId === q.id));
  const enqs = s.enquiries.filter(
    (e) => e.travellerId === t.id && e.stage !== "lost" && !e.bookingId && !quotes.some((q) => q.id === e.quoteId || q.enquiryId === e.id) && !bookings.some((b) => b.enquiryId === e.id),
  );
  const items: TL[] = [
    ...bookings
      .filter((b) => b.status !== "returned")
      .map((b) => ({ key: b.id, date: b.depart, title: b.title, sub: `${b.ref}, ${b.pax} travelling`, spend: b.sell, chip: <BookingChip status={b.status} />, future: true, open: () => go("Bookings", { bookingId: b.id }) })),
    ...quotes.map((q) => ({ key: q.id, date: q.depart, title: q.title, sub: `Quote ${q.ref}, version ${q.version}`, spend: q.sell, chip: <QuoteChip status={q.status} />, future: true, open: () => go("Quotes", { quoteId: q.id }) })),
    ...enqs.map((e) => ({ key: e.id, date: e.start, title: e.destination, sub: `Enquiry ${e.ref}, budget ${eur(e.budget)}`, chip: <StageChip stage={e.stage} />, future: true, open: () => go("Enquiries", { enquiryId: e.id }) })),
  ].sort((a, b) => a.date.localeCompare(b.date));
  const past: TL[] = [
    ...bookings
      .filter((b) => b.status === "returned")
      .map((b) => ({ key: b.id, date: b.depart, title: b.title, sub: b.items.find((i) => i.kind === "hotel" || i.kind === "cruise")?.title || b.dest, spend: b.sell, future: false, open: () => go("Bookings", { bookingId: b.id }) })),
    ...t.trips.map((x, i) => ({ key: "trip-" + i, date: `${x.year}-${String(x.month).padStart(2, "0")}-01`, title: x.dest, sub: x.hotel, spend: x.spend, rating: x.rating, future: false, note: x.note })),
  ].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <Card title="Travel timeline" meta={`${items.length} coming up, ${past.length} travelled`}>
      {!items.length && !past.length ? (
        <p className="tv-faint">No trips or enquiries yet.</p>
      ) : (
        <>
          {items.length > 0 && <TLList title="Coming up" xs={items} />}
          {past.length > 0 && <TLList title="Travelled with us" xs={past} offset={items.length} />}
        </>
      )}
    </Card>
  );
}

function TLList({ title, xs, offset = 0 }: { title: string; xs: TL[]; offset?: number }) {
  return (
    <>
      <h4 className="tv-h4 sl-tl-h">{title}</h4>
      <ol className="sl-tl">
        {xs.map((x, i) => {
          const y = yearOf(x.date);
          const showYear = i === 0 || yearOf(xs[i - 1].date) !== y;
          return (
            <li key={x.key} className={cls(x.future && "is-future")} style={{ "--i": Math.min(i + offset, 12) } as CSSProperties}>
              <span className="sl-tl-when">
                {showYear && <b>{y}</b>}
                <small>{monthName(monthOf(x.date))}</small>
              </span>
              <div className="sl-tl-body">
                <div className="sl-tl-top">
                  {x.open ? <button type="button" className="tv-link sl-tl-title" onClick={x.open}>{x.title}</button> : <b className="sl-tl-title">{x.title}</b>}
                  {x.chip}
                  {x.rating !== undefined && stars(x.rating)}
                  {x.spend !== undefined && <span className="tv-money sl-tl-spend">{eur(x.spend)}</span>}
                </div>
                <small>{x.sub}</small>
                {x.note && <p className="sl-tl-note">{x.note}</p>}
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}

/* ── Compass: where next ──────────────────────────────────────────────── */
type DestInfo = { tags: string[]; months: number[]; places: string; hotel: string; quiet?: boolean; busy?: boolean };
const DEST_INFO: Record<string, DestInfo> = {
  "Albanian Riviera": { tags: ["Beaches", "Small hotels", "Food and wine", "Walking", "Photography"], months: [6, 7, 8, 9], places: "Ksamil and Sarandë", hotel: "Ksamil Bay Boutique", quiet: true },
  Puglia: { tags: ["Food and wine", "Small hotels", "Beaches", "History", "Walking", "Photography"], months: [5, 6, 9, 10], places: "Polignano a Mare and the Valle d'Itria", hotel: "Masseria Polignano", quiet: true },
  Algarve: { tags: ["Beaches", "Small hotels", "Golf", "Walking"], months: [5, 6, 7, 8, 9, 10], places: "Lagos and Carvoeiro", hotel: "Casa Marinha Beach House" },
  Sicily: { tags: ["History", "Food and wine", "Island hopping", "Walking", "Culture"], months: [4, 5, 9, 10], places: "Palermo, Taormina and the Aeolian Islands", hotel: "Villa Taormina Belvedere" },
  "Lake Como": { tags: ["Small hotels", "Food and wine", "Walking", "Photography", "Art", "Wellness"], months: [5, 6, 9], places: "Bellagio and Varenna", hotel: "Villa Bellagio Lago" },
  Barcelona: { tags: ["Art", "Culture", "Food and wine", "Shopping"], months: [4, 5, 9, 10], places: "the Gothic Quarter and Eixample", hotel: "Hotel Catalonia Ramblas", busy: true },
  Lisbon: { tags: ["History", "Food and wine", "Culture", "Photography"], months: [3, 4, 5, 9, 10], places: "Alfama and Belém", hotel: "Alfama Patio Hotel" },
  Tenerife: { tags: ["Beaches", "Walking", "Wellness", "Golf"], months: [1, 2, 3, 4, 10, 11, 12], places: "Los Gigantes", hotel: "Los Gigantes Ocean Resort" },
  Santorini: { tags: ["Beaches", "Photography", "Food and wine", "Small hotels"], months: [5, 6, 9], places: "Oia and Imerovigli", hotel: "Oia Caldera Suites", busy: true },
  Maldives: { tags: ["Beaches", "Wellness", "Wildlife"], months: [1, 2, 3, 4, 11, 12], places: "Baa Atoll", hotel: "Baa Atoll Water Villas" },
  "New York": { tags: ["Shopping", "Art", "Culture", "Food and wine"], months: [4, 5, 9, 10, 12], places: "Midtown and Brooklyn", hotel: "Midtown Park Hotel", busy: true },
  "Washington DC": { tags: ["History", "Culture", "Art"], months: [4, 5, 9, 10], places: "the National Mall", hotel: "Capitol Hill Townhouse Hotel" },
  "Dubrovnik and Split": { tags: ["History", "Beaches", "Island hopping", "Photography"], months: [5, 6, 9], places: "Dubrovnik, Hvar and Split", hotel: "Villa Old Town Dubrovnik", busy: true },
  Mallorca: { tags: ["Beaches", "Walking", "Golf", "Food and wine"], months: [5, 6, 7, 8, 9, 10], places: "Palma and Deià", hotel: "Palma Old Town Palace" },
  Vietnam: { tags: ["Culture", "Food and wine", "History", "Photography"], months: [2, 3, 11], places: "Hanoi, Ha Long Bay and Hoi An", hotel: "Group hotels" },
  "Greek Isles cruise": { tags: ["Cruising", "Island hopping", "History", "Beaches"], months: [5, 6, 9, 10], places: "Mykonos, Santorini and Rhodes", hotel: "Celebrity Apex" },
  "Mediterranean cruise": { tags: ["Cruising", "History", "Food and wine"], months: [4, 5, 6, 9, 10], places: "Naples, Valletta and Barcelona", hotel: "MSC Seaview" },
  "Norwegian fjords cruise": { tags: ["Cruising", "Photography", "Walking", "Wildlife"], months: [5, 6, 7, 8], places: "Geiranger and Bergen", hotel: "MSC Euribia" },
  "Croatia escorted": { tags: ["History", "Island hopping", "Beaches", "Walking"], months: [5, 6, 9], places: "Split, Hvar and Dubrovnik", hotel: "Group hotels" },
  "Rome and Naples": { tags: ["History", "Art", "Food and wine", "Culture"], months: [4, 5, 6, 9, 10], places: "Rome, Pompeii and Naples", hotel: "Hotel Artemide", busy: true },
};
const QUIET = /quiet|busy|packed|crowd/i;
const THE = new Set(["Algarve", "Greek Isles cruise", "Mediterranean cruise", "Norwegian fjords cruise", "Albanian Riviera"]);
/** "the Algarve", "Puglia", "the Croatia escorted tour". */
const named = (dest: string) => (dest === "Croatia escorted" ? "the Croatia escorted tour" : THE.has(dest) ? "the " + dest : dest);
const country = (c: string) => (c === "United States" ? "the United States" : c.replace(", ", " or "));

type Rec = { dest: string; places: string; hotel: string; photo: string; score: number; evidence: string[]; country: string };

/** Deterministic: the same traveller always gets the same ideas, in the same order. */
function whereNext(t: Traveller, s: TState, today: string): Rec[] {
  const ty = yearOf(today);
  const pax = 1 + t.household.length;
  const solo = t.solo || t.brand === "solo";
  const loved = t.trips.filter((x) => x.rating === 5).sort((a, b) => b.year - a.year);
  const quietFb = t.feedback.find((fb) => QUIET.test(fb.text));
  const quietSrc =
    t.trips.find((x) => x.note && QUIET.test(x.note)) ||
    (quietFb ? t.trips.find((x) => quietFb.text.includes(x.dest.split(" ")[0])) || [...t.trips].sort((a, b) => b.year - a.year)[0] : undefined);
  const wantsQuiet = !!quietFb || !!quietSrc;
  const inProgress = new Set(
    s.enquiries.filter((e) => e.travellerId === t.id && e.stage !== "lost").map((e) => e.destination).concat(s.bookings.filter((b) => b.travellerId === t.id && b.status !== "returned").map((b) => b.dest)),
  );
  const visitedCountries = new Set(t.trips.map((x) => x.country));
  const monthsWord = joinList([...t.months].sort((a, b) => a - b).map((m) => MONTHS_LONG[m - 1]));
  const style = t.hotelStyle.toLowerCase();

  const recs: Rec[] = [];
  DESTS.forEach((d) => {
    const info = DEST_INFO[d.dest];
    if (!info || inProgress.has(d.dest)) return;
    const escorted = d.type === "Escorted";
    if (!solo && escorted) return;
    if (solo && !(escorted || d.region === "Cruise" || d.region === "City break")) return;
    const ev: string[] = [];
    let score = 0;
    const place = info.places.split(/,| and /)[0].trim();

    // Where they have been on this exact holiday.
    const been = [...t.trips].filter((x) => x.dest === d.dest).sort((a, b) => b.year - a.year)[0];
    if (been) {
      if (ty - been.year <= 2) return; // too recent to suggest again
      if (been.rating < 5) score -= 2;
      else ev.push(`Rated ${named(d.dest)} ${been.rating} of 5 in ${been.year}`);
    }

    // A loved trip with the same feel, and any wish for somewhere quieter.
    const like = loved.find((x) => x.dest !== d.dest && (DEST_INFO[x.dest]?.tags || []).filter((g) => info.tags.includes(g)).length >= 2);
    if (like) score += 1;
    if (wantsQuiet && info.quiet) {
      score += 2;
      if (like && !been) ev.push(`Rated ${named(like.dest)} in ${like.year} ${like.rating} of 5 and asked for somewhere quieter`);
      else ev.push(quietSrc ? `Asked for somewhere quieter after ${named(quietSrc.dest)} in ${quietSrc.year}` : "Asked for somewhere quieter");
    } else if (like && !been) {
      ev.push(`Rated ${named(like.dest)} in ${like.year} ${like.rating} of 5, a similar kind of holiday`);
    }
    if (wantsQuiet && info.busy) score -= 2;

    // Months.
    if (t.months.some((m) => info.months.includes(m))) {
      score += 1.5;
      ev.push(`Prefers ${monthsWord}, a good time for ${place}`);
    }

    // Budget: a week for this party, with sole use for one person on an independent trip.
    const est = Math.round((d.pp * pax * (pax === 1 && !escorted ? 1.5 : 1)) / 50) * 50;
    if (est <= t.budget[1]) {
      score += 1.5;
      ev.push(`Budget ${eur(t.budget[0])} to ${eur(t.budget[1])}; a week here is usually about ${eur(est)}`);
    } else if (est > t.budget[1] * 1.3) score -= 2;

    // Interests and hotel style.
    const matched = t.interests.filter((i) => info.tags.includes(i));
    score += Math.min(4, matched.length);
    if (matched.length) ev.push(`Likes ${joinList(matched.map((m) => m.toLowerCase()))}`);
    const styleFit = (/boutique|small|under \d+ rooms/.test(style) && info.tags.includes("Small hotels")) || (/beach/.test(style) && info.tags.includes("Beaches"));
    if (styleFit) score += 0.5;

    // Solo travellers: escorted groups with no single supplement.
    if (solo && escorted) {
      score += 3;
      ev.push("Travels solo, and this departure has no single supplement");
    }
    if (t.interests.includes("Cruising") && d.region === "Cruise") score += 1;

    // Somewhere new.
    if (!been && !d.country.split(", ").some((c) => visitedCountries.has(c))) {
      score += 1.5;
      ev.push(`Has not been to ${country(d.country)} with us yet`);
    }
    if (styleFit) ev.push(`Prefers ${style} hotels`);

    recs.push({ dest: d.dest, places: info.places, hotel: info.hotel, photo: photo(d.photo), score, evidence: ev.slice(0, 5), country: d.country });
  });
  return recs.sort((a, b) => b.score - a.score || a.dest.localeCompare(b.dest)).slice(0, 3);
}

function WhereNext({ t, s }: { t: Traveller; s: TState }) {
  const today = todayISO();
  const recs = whereNext(t, s, today);
  const [draft, setDraft] = useState<{ dest: string; text: string } | null>(null);
  const first = t.first;
  const me = staffName(t.consultant).split(" ")[0];
  const channel: "WhatsApp" | "Email" = t.consent.whatsapp ? "WhatsApp" : "Email";
  const openFor = (dest: string) => s.enquiries.find((e) => e.travellerId === t.id && e.destination === dest && e.stage !== "lost");

  const draftFor = (r: Rec) =>
    `Hi ${first}, I was thinking of you for ${t.months.length ? MONTHS_LONG[t.months[0] - 1] : "next year"}: ${r.dest === "Albanian Riviera" ? "Ksamil on the Albanian Riviera" : r.places + " in " + r.dest} has ${r.hotel === "Group hotels" ? "a small group departure" : "small hotels like the " + r.hotel} and would suit you. Would you like me to put a couple of options together? ${me}`;

  if (!recs.length) return null;
  return (
    <Card className="sl-next-card">
      <div className="sl-compass">
        <AgentFace shape={COMPASS.shape} tint={COMPASS.tint} state="complete" look="hero" size={46} greet={false} />
        <div>
          <b>Where next for {first}?</b>
          <p>
            Compass read {t.trips.length} past {t.trips.length === 1 ? "trip" : "trips"}, {t.feedback.length} {t.feedback.length === 1 ? "review" : "reviews"} and {first}'s preferences. It suggests {joinList(recs.slice(0, 2).map((r) => named(r.dest)))}{recs[2] ? `, then ${named(recs[2].dest)}` : ""}.
          </p>
        </div>
      </div>
      <ol className="sl-recs">
        {recs.map((r, i) => {
          const existing = openFor(r.dest);
          return (
            <li key={r.dest} className={cls("sl-rec", i === 0 && "is-top")} style={{ "--i": i } as CSSProperties}>
              <Photo src={r.photo} alt={r.dest} className="sl-rec-ph" />
              <div className="sl-rec-body">
                <div className="sl-rec-head">
                  <span className="sl-rec-n">{i + 1}</span>
                  <div>
                    <b>{r.dest}</b>
                    <small>{r.places}</small>
                  </div>
                  <Chip tone={i === 0 ? "accent" : "neutral"}>{i === 0 ? "Best fit" : i === 1 ? "Strong fit" : "Worth a mention"}</Chip>
                </div>
                <ul className="sl-evidence">
                  {r.evidence.map((x) => (
                    <li key={x}>
                      <Glyph d="m5 12.5 4.5 4.5L19 7.5" size={13} />
                      {x}
                    </li>
                  ))}
                </ul>
                {draft?.dest === r.dest ? (
                  <div className="sl-draft">
                    <label className="tv-faint" htmlFor={"draft-" + i}>Draft {channel} to {first}, for your approval</label>
                    <textarea id={"draft-" + i} className="tv-input sl-area" rows={3} value={draft.text} onChange={(e) => setDraft({ dest: r.dest, text: e.target.value })} />
                    <div className="tv-row">
                      <Btn size="sm" variant="primary" disabled={!draft.text.trim()} onClick={() => { A.logComm(t.id, draft.text.trim(), channel); setDraft(null); }}>
                        Approve and send
                      </Btn>
                      <Btn size="sm" variant="ghost" onClick={() => setDraft(null)}>Cancel</Btn>
                    </div>
                  </div>
                ) : (
                  <div className="tv-row sl-rec-acts">
                    {existing ? (
                      <Btn size="sm" variant="primary" onClick={() => go("Enquiries", { enquiryId: existing.id })}>Open enquiry</Btn>
                    ) : (
                      <Btn
                        size="sm"
                        variant="primary"
                        onClick={() => {
                          const id = A.recommendFor(t.id, r.dest);
                          if (id) go("Enquiries", { enquiryId: id });
                          else toast("Could not start the enquiry", "warn");
                        }}
                      >
                        Start enquiry
                      </Btn>
                    )}
                    <Menu
                      label={"More for " + r.dest}
                      trigger={(o, toggle) => (
                        <button type="button" className="tv-more" aria-label={"More for " + r.dest} aria-expanded={o} onClick={toggle}>
                          <Glyph d="M5 12h.01M12 12h.01M19 12h.01" />
                        </button>
                      )}
                      items={[
                        { label: "Search suppliers", onSelect: () => go("Suppliers", { tab: "hotels" }) },
                        { label: `Message ${first}`, onSelect: () => setDraft({ dest: r.dest, text: draftFor(r) }) },
                      ]}
                    />
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      {!t.consent.whatsapp && !t.consent.email && (
        <Notice tone="info" title={`${first} has not given marketing consent`}>
          Ideas like these go through {me} in conversation, not in a campaign.
        </Notice>
      )}
    </Card>
  );
}
