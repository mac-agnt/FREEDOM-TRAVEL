/* Marketing: campaigns carried through to bookings and gross profit,
   attribution by channel, consented audiences and the social calendar.
   Muse is the marketing agent. Nothing here is published or sent. */
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Btn, Card, Chip, Drawer, Empty, Menu, PageHead, Seg, type Tone } from "../../components/ui";
import { AgentSteps } from "../../components/agent";
import { A, go, inBrand, set, toast, useTravel, type TState } from "../store";
import { albaniaFits } from "../ai";
import { BRANDS, photo, staffName } from "../catalog";
import { DESTS, destByName } from "../seed";
import { BarList, Funnel } from "../charts";
import { BookingChip, BrandTag, Field, Glyph, Notice, Photo, StageChip } from "../kit";
import { addDays, cls, daysBetween, eur, eurK, fmtDate, fmtRange, MONTHS_LONG, pct, todayISO } from "../util";
import type { Audience, AudienceFilter, Booking, BrandFilter, BrandId, Campaign, Enquiry, Quote, SocialPost } from "../types";
import { Face } from "./System";
import "./growth.css";

type Tab = "campaigns" | "attribution" | "audiences" | "social";
const TABS: Tab[] = ["campaigns", "attribution", "audiences", "social"];
const CHANNELS: Campaign["channel"][] = ["Instagram", "Email", "Facebook", "Google", "WhatsApp", "Event"];
const DOTS = "M5 12h.01M12 12h.01M19 12h.01";

/* ── attribution maths, from the records ──────────────────────────────── */
type Stats = { enq: Enquiry[]; quotes: Quote[]; bookings: Booking[]; revenue: number; gp: number; roi: number | null };

function statsFor(s: TState, c: Campaign): Stats {
  const enq = s.enquiries.filter((e) => e.campaignId === c.id);
  const quotes = enq.map((e) => s.quotes.find((q) => q.id === e.quoteId)).filter((q): q is Quote => !!q);
  const bookings = enq.map((e) => s.bookings.find((b) => b.id === e.bookingId)).filter((b): b is Booking => !!b);
  const revenue = bookings.reduce((n, b) => n + b.sell, 0);
  const gp = bookings.reduce((n, b) => n + b.sell - b.cost, 0);
  return { enq, quotes, bookings, revenue, gp, roi: c.spend ? gp / c.spend : null };
}

const roiText = (r: number | null) => (r === null ? "No spend" : r.toFixed(1) + "x");

/* ── audience matching ────────────────────────────────────────────────── */
type Match = { id: string; name: string; town: string; why: string[]; consent: boolean };

export function matchAudience(s: TState, f: AudienceFilter): { inc: Match[]; excluded: number } {
  const today = todayISO();
  const ty = Number(today.slice(0, 4)), tm = Number(today.slice(5, 7));
  const out: Match[] = [];
  for (const t of s.travellers) {
    const why: string[] = [];
    if (f.brand && f.brand !== "all" && t.brand !== f.brand) continue;
    if (f.dest) {
      const enq = s.enquiries.find((e) => e.travellerId === t.id && e.destination === f.dest);
      const trip = t.trips.find((x) => x.dest === f.dest);
      const fav = t.favourites.some((x) => x.toLowerCase().includes((f.dest as string).toLowerCase().split(" ")[0]));
      if (enq) why.push(`enquired about ${f.dest} on ${fmtDate(enq.created, false)}`);
      else if (trip) why.push(`went to ${trip.dest} in ${trip.year}`);
      else if (fav) why.push(`saved ${f.dest} as a favourite`);
      else continue;
    }
    if (f.minSpend) {
      const top = Math.max(t.budget[1], ...t.trips.map((x) => x.spend));
      if (top < f.minSpend) continue;
      why.push(`spends up to ${eur(top)}`);
    }
    if (f.month) {
      if (!t.months.includes(f.month)) continue;
      why.push(`travels in ${MONTHS_LONG[f.month - 1]}`);
    }
    if (f.cruise) {
      const c = t.trips.find((x) => x.type === "Cruise");
      if (!c && !t.interests.includes("Cruising")) continue;
      why.push(c ? `cruised in ${c.year}` : "likes cruising");
    }
    if (f.solo) {
      if (!t.solo) continue;
      why.push("travels solo");
    }
    if (f.interest) {
      if (!t.interests.includes(f.interest)) continue;
      why.push(`likes ${f.interest.toLowerCase()}`);
    }
    if (f.sinceMonths) {
      const lastTrip = Math.max(0, ...t.trips.map((x) => x.year * 12 + x.month));
      if (!lastTrip) continue;
      const n = ty * 12 + tm - lastTrip;
      if (n < f.sinceMonths) continue;
      why.push(`last trip ${n} months ago`);
    }
    if (f.returnedWithinDays) {
      const b = s.bookings.find((x) => x.travellerId === t.id && x.status === "returned" && x.ret >= addDays(today, -(f.returnedWithinDays as number)));
      if (!b) continue;
      why.push(`home from ${b.dest} on ${fmtDate(b.ret, false)}`);
    }
    if (f.unconverted) {
      const e = s.enquiries.find((x) => x.travellerId === t.id && !x.bookingId && x.stage !== "booked" && (!f.dest || x.destination === f.dest));
      if (!e) continue;
      why.push(`${e.ref} not booked`);
    }
    if (!why.length) why.push(`customer since ${t.since}`);
    out.push({ id: t.id, name: t.name, town: t.town, why, consent: t.consent.email });
  }
  return { inc: out.filter((m) => m.consent), excluded: out.filter((m) => !m.consent).length };
}

/* Muse writes plain copy from the audience. Deterministic, so a demo repeats. */
function museCopy(name: string, a: Audience | undefined, channel: Campaign["channel"], brand: BrandId): string {
  const dest = a?.filter.dest || (/albania/i.test(name) ? "Albanian Riviera" : "");
  const month = a?.filter.month ? MONTHS_LONG[a.filter.month - 1] : "";
  const lines: string[] = [];
  if (dest) lines.push(`${dest}${month ? " in " + month : ""}: small hotels, clear water and a consultant who has been.`);
  else lines.push(`${name}, planned by people who have been there.`);
  if (a?.filter.solo || brand === "solo") lines.push("Escorted from Dublin, single rooms and no single supplement.");
  if (a?.filter.cruise) lines.push("A cruise with a few nights either side, flights and transfers arranged.");
  if (a?.filter.unconverted) lines.push("You asked us about this before. The 2027 dates are open and we have kept your notes.");
  if (a?.filter.returnedWithinDays) lines.push("Welcome home. When you are ready, we have a few ideas for next year.");
  lines.push(channel === "Email" ? "Reply to this email or ring the office to talk it through." : channel === "Instagram" || channel === "Facebook" ? "Fill in the form and a consultant will ring you within a day." : "Talk to a consultant to hold a place.");
  return lines.join(" ");
}

/* ══ page ═════════════════════════════════════════════════════════════════ */
type Draft = { open: boolean; audienceId?: string };

export default function Marketing() {
  const s = useTravel();
  const f = inBrand(s);
  const [tab, setTab] = useState<Tab>(TABS.includes(s.focus.tab as Tab) ? (s.focus.tab as Tab) : "campaigns");
  const [draft, setDraft] = useState<Draft>({ open: false });
  // go("Marketing", { tab }) sets a new focus each time, so this follows every hand-off.
  useEffect(() => {
    if (TABS.includes(s.focus.tab as Tab)) setTab(s.focus.tab as Tab);
  }, [s.focus]);
  const camps = s.campaigns.filter(f);
  const live = camps.filter((c) => c.status === "live").length;
  const enq = s.enquiries.filter(f).filter((e) => e.campaignId).length;
  return (
    <div className="ui-page is-wide">
      <PageHead
        title="Marketing"
        sub={`${camps.length} campaigns, ${live} live · ${enq} enquiries traced to a campaign · ${s.audiences.length} saved audiences`}
        actions={
          <Btn variant="solid" onClick={() => setDraft({ open: true })}>
            New campaign
          </Btn>
        }
      >
        <Seg
          label="Marketing view"
          value={tab}
          onPick={(v) => setTab(v as Tab)}
          items={[
            { id: "campaigns", label: "Campaigns" },
            { id: "attribution", label: "Attribution" },
            { id: "audiences", label: "Audiences", count: String(s.audiences.length) },
            { id: "social", label: "Social calendar" },
          ]}
        />
        <span className="tv-head-note">Muse traces each enquiry from the post that brought it in to the booking and its profit</span>
      </PageHead>
      {tab === "campaigns" && <Campaigns />}
      {tab === "attribution" && <Attribution />}
      {tab === "audiences" && <Audiences onUse={(id) => setDraft({ open: true, audienceId: id })} />}
      {tab === "social" && <Social />}
      <NewCampaign draft={draft} onClose={() => setDraft({ open: false })} />
    </div>
  );
}

/* ── campaigns ────────────────────────────────────────────────────────── */
const C_TONE: Record<Campaign["status"], Tone> = { live: "ok", scheduled: "info", draft: "neutral", ended: "neutral" };
const C_LABEL: Record<Campaign["status"], string> = { live: "Live", scheduled: "Scheduled", draft: "Draft", ended: "Ended" };
const C_ORDER: Record<Campaign["status"], number> = { live: 0, scheduled: 1, draft: 2, ended: 3 };

function Campaigns() {
  const s = useTravel();
  const f = inBrand(s);
  const [open, setOpen] = useState<string | null>(s.focus.campaignId || null);
  useEffect(() => {
    if (s.focus.campaignId) setOpen(s.focus.campaignId);
  }, [s.focus]);
  const close = () => {
    setOpen(null);
    if (s.focus.campaignId) set((x) => ({ focus: { ...x.focus, campaignId: undefined } }));
  };
  const list = s.campaigns.filter(f).sort((a, b) => C_ORDER[a.status] - C_ORDER[b.status] || b.start.localeCompare(a.start));
  const c = s.campaigns.find((x) => x.id === open) || null;
  if (!list.length) return <Card><Empty title="No campaigns for this brand" sub="Start one with New campaign." /></Card>;
  return (
    <>
      <div className="gr-camps">
        {list.map((x, i) => {
          const st = statsFor(s, x);
          return (
            <button key={x.id} type="button" className={cls("gr-camp", x.id === "cmp-albania" && "is-lead")} onClick={() => setOpen(x.id)} style={{ "--i": i } as CSSProperties}>
              <Photo src={x.photo} alt={x.name} className="gr-camp-ph" />
              <span className="gr-camp-body">
                <span className="tv-row gr-camp-tags">
                  <BrandTag brand={x.brand} />
                  <Chip>{x.channel}</Chip>
                  <Chip tone={C_TONE[x.status]} dot>{C_LABEL[x.status]}</Chip>
                </span>
                <b className="gr-camp-name">{x.name}</b>
                <span className="tv-dim gr-camp-when">{fmtRange(x.start, x.end)} · {staffName(x.owner)}</span>
                <span className="gr-nums">
                  <span><small>Spend</small><b>{eur(x.spend)}</b></span>
                  <span><small>Reach</small><b>{x.reach.toLocaleString("en-IE")}</b></span>
                  <span><small>Clicks</small><b>{x.clicks.toLocaleString("en-IE")}</b></span>
                  <span><small>Enquiries</small><b>{st.enq.length}</b></span>
                  <span><small>Bookings</small><b>{st.bookings.length}</b></span>
                  <span><small>Revenue</small><b>{eurK(st.revenue)}</b></span>
                  <span><small>Gross profit</small><b>{eur(st.gp)}</b></span>
                  <span><small>Return</small><b className={st.roi !== null && st.roi >= 1 ? "is-ok" : ""}>{roiText(st.roi)}</b></span>
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <CampaignDrawer c={c} onClose={close} />
    </>
  );
}

function CampaignDrawer({ c, onClose }: { c: Campaign | null; onClose: () => void }) {
  const s = useTravel();
  const [stage, setStage] = useState<string | null>(null);
  if (!c) return null;
  const st = statsFor(s, c);
  const traveller = (id: string) => s.travellers.find((t) => t.id === id);
  const dests = st.enq.map((e) => e.destination);
  const topDest = dests.sort((a, b) => dests.filter((x) => x === b).length - dests.filter((x) => x === a).length)[0];
  const unconverted = st.enq.filter((e) => !e.bookingId && e.stage !== "booked");
  const consented = unconverted.filter((e) => traveller(e.travellerId)?.consent.email).length;
  const followUp = () => {
    if (!topDest) return;
    A.createAudience(`${topDest} enquirers who have not booked`, { dest: topDest, unconverted: true, consent: true }, `From ${c.name}. ${consented} with marketing consent.`);
    onClose();
    go("Marketing", { tab: "audiences" });
  };
  const showEnq = !stage || stage === "enquiries" || stage === "quotes";
  const enqList = stage === "quotes" ? st.enq.filter((e) => e.quoteId) : st.enq;
  return (
    <Drawer
      open={!!c}
      onClose={onClose}
      title={c.name}
      sub={`${c.channel} · ${fmtRange(c.start, c.end)} · ${staffName(c.owner)}`}
      width={660}
      actions={unconverted.length > 0 && topDest ? <Btn variant="primary" onClick={followUp}>Follow up the {unconverted.length} who did not book</Btn> : undefined}
    >
      <div className="gr-hero"><Photo src={c.photo} alt={c.name} /></div>
      <p className="gr-prose">{c.blurb}</p>
      <div className="tv-big is-3">
        <div><span>Revenue</span><b>{eur(st.revenue)}</b><small>{st.bookings.length} booking{st.bookings.length === 1 ? "" : "s"}</small></div>
        <div><span>Gross profit</span><b>{eur(st.gp)}</b><small>{st.revenue ? pct((st.gp / st.revenue) * 100) + " margin" : "No bookings yet"}</small></div>
        <div><span>Return on spend</span><b>{roiText(st.roi)}</b><small>{eur(c.spend)} spent</small></div>
      </div>
      <h4 className="tv-h4">From reach to booking</h4>
      <Funnel
        picked={stage}
        onPick={(k) => setStage(stage === k ? null : k)}
        stages={[
          { key: "reach", label: "reached", value: c.reach },
          { key: "clicks", label: "clicked", value: c.clicks },
          { key: "enquiries", label: "enquired", value: st.enq.length },
          { key: "quotes", label: "were quoted", value: st.quotes.length },
          { key: "bookings", label: "booked", value: st.bookings.length },
        ]}
      />
      {showEnq && (
        <>
          <h4 className="tv-h4">{stage === "quotes" ? "Quoted enquiries" : "Enquiries from this campaign"}</h4>
          {enqList.length ? (
            <ul className="gr-list">
              {enqList.map((e) => (
                <li key={e.id}>
                  <button type="button" onClick={() => go("Enquiries", { enquiryId: e.id })}>
                    <span><b>{traveller(e.travellerId)?.name}</b><small>{e.ref} · {e.destination} · {fmtDate(e.created)}</small></span>
                    <StageChip stage={e.stage} />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="tv-dim">No enquiries traced to this campaign yet.</p>
          )}
        </>
      )}
      {(!stage || stage === "bookings") && (
        <>
          <h4 className="tv-h4">Bookings from this campaign</h4>
          {st.bookings.length ? (
            <ul className="gr-list">
              {st.bookings.map((b) => (
                <li key={b.id}>
                  <button type="button" onClick={() => go("Bookings", { bookingId: b.id })}>
                    <span><b>{b.paxNames[0]}</b><small>{b.ref} · {b.dest} · {fmtDate(b.depart)}</small></span>
                    <span className="gr-list-end"><b className="tv-money">{eur(b.sell)}</b><small>{eur(b.sell - b.cost)} profit</small></span>
                    <BookingChip status={b.status} />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="tv-dim">No bookings yet.</p>
          )}
        </>
      )}
      {(stage === "reach" || stage === "clicks") && <p className="tv-dim">Reach and clicks come from the {c.channel} campaign report (demo figures). Enquiries onwards are counted from Pulse records.</p>}
      {unconverted.length > 0 && (
        <Notice tone="info" title={`${unconverted.length} enquirers have not booked`}>
          {consented} of them gave marketing consent, so Muse can add them to a follow-up audience. The rest are left out.
        </Notice>
      )}
    </Drawer>
  );
}

/* ── new campaign: Muse drafts the copy ───────────────────────────────── */
const MUSE_STEPS = ["Reading the audience", "Checking what they booked before", "Drafting the copy", "Checking the voice"];

function NewCampaign({ draft, onClose }: { draft: Draft; onClose: () => void }) {
  const s = useTravel();
  const today = todayISO();
  const blank = () => ({ name: "", brand: (s.brand === "solo" ? "solo" : "freedom") as BrandId, channel: "Instagram" as Campaign["channel"], start: addDays(today, 7), end: addDays(today, 35), spend: 800, audienceId: draft.audienceId || "", status: "draft" as "draft" | "scheduled", blurb: "" });
  const [v, setV] = useState(blank);
  const [at, setAt] = useState(-1);
  const timers = useRef<number[]>([]);
  useEffect(() => {
    if (draft.open) {
      const aud = s.audiences.find((a) => a.id === draft.audienceId);
      setV({ ...blank(), name: aud ? aud.name : "" });
      setAt(-1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft.open, draft.audienceId]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const aud = s.audiences.find((a) => a.id === v.audienceId);
  const count = aud ? matchAudience(s, aud.filter).inc.length : 0;
  const write = () => {
    setAt(0);
    MUSE_STEPS.forEach((_, k) => timers.current.push(window.setTimeout(() => setAt(k), k * 260)));
    timers.current.push(window.setTimeout(() => { setV((x) => ({ ...x, blurb: museCopy(x.name || "This campaign", aud, x.channel, x.brand) })); setAt(-1); }, MUSE_STEPS.length * 260 + 150));
  };
  const save = () => {
    if (!v.name.trim()) return toast("Give the campaign a name first", "warn");
    if (v.end < v.start) return toast("The end date is before the start", "warn");
    const dest = aud?.filter.dest || (/albania/i.test(v.name) ? "Albanian Riviera" : "");
    const id = A.createCampaign({
      name: v.name.trim(), brand: v.brand, channel: v.channel, owner: "darragh", start: v.start, end: v.end, spend: Math.max(0, Number(v.spend) || 0), reach: 0, clicks: 0, status: v.status,
      audienceId: v.audienceId || undefined, blurb: v.blurb || museCopy(v.name, aud, v.channel, v.brand), photo: dest ? photo(destByName(dest).photo) : photo(v.brand === "solo" ? "aeolian" : "dublin"),
    });
    onClose();
    go("Marketing", { tab: "campaigns", campaignId: id });
  };
  const put = <K extends keyof ReturnType<typeof blank>>(k: K, x: ReturnType<typeof blank>[K]) => setV((p) => ({ ...p, [k]: x }));
  return (
    <Drawer
      open={draft.open}
      onClose={onClose}
      title="New campaign"
      sub="Muse drafts the copy for the audience you pick. Darragh approves it."
      width={600}
      actions={<Btn variant="primary" onClick={save}>{v.status === "scheduled" ? "Schedule" : "Save draft"}</Btn>}
    >
      <div className="tv-form">
        <Field label="Name">
          <input value={v.name} onChange={(e) => put("name", e.target.value)} placeholder="For example, Puglia in May" />
        </Field>
        <div className="tv-form-2">
          <Field label="Brand">
            <select value={v.brand} onChange={(e) => put("brand", e.target.value as BrandId)}>
              {(["freedom", "solo"] as BrandId[]).map((b) => <option key={b} value={b}>{BRANDS[b].name}</option>)}
            </select>
          </Field>
          <Field label="Channel">
            <select value={v.channel} onChange={(e) => put("channel", e.target.value as Campaign["channel"])}>
              {CHANNELS.map((c) => <option key={c}>{c}</option>)}
            </select>
          </Field>
        </div>
        <div className="tv-form-2">
          <Field label="Starts">
            <input type="date" value={v.start} onChange={(e) => put("start", e.target.value)} />
          </Field>
          <Field label="Ends">
            <input type="date" value={v.end} onChange={(e) => put("end", e.target.value)} />
          </Field>
          <Field label="Spend, EUR">
            <input type="number" min={0} step={50} value={v.spend} onChange={(e) => put("spend", Number(e.target.value))} />
          </Field>
        </div>
        <Field label="Audience" hint={aud ? `${count} people with marketing consent` : "Pick a saved audience so Muse can write for them"}>
          <select value={v.audienceId} onChange={(e) => put("audienceId", e.target.value)}>
            <option value="">No audience</option>
            {s.audiences.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        </Field>
        <div className="gr-muse">
          <Face name="Muse" state={at >= 0 ? "working" : v.blurb ? "complete" : "idle"} size={34} hero />
          <div className="gr-muse-body">
            <b>Muse</b>
            {at >= 0 ? <AgentSteps steps={MUSE_STEPS} at={at} /> : <span className="tv-dim">{v.blurb ? "Drafted. Edit it as you like." : "Drafts copy in the brand's voice for the audience above."}</span>}
          </div>
          <Btn size="sm" onClick={write} disabled={at >= 0}>{v.blurb ? "Draft again" : "Draft copy"}</Btn>
        </div>
        <Field label="Copy">
          <textarea value={v.blurb} onChange={(e) => put("blurb", e.target.value)} rows={5} placeholder="Muse's draft appears here" />
        </Field>
        <Field label="Status">
          <select value={v.status} onChange={(e) => put("status", e.target.value as "draft" | "scheduled")}>
            <option value="draft">Draft</option>
            <option value="scheduled">Scheduled</option>
          </select>
        </Field>
        <Notice tone="info" title="Nothing is published">
          Saving keeps a draft or a schedule inside this demo. No post, email or ad goes out.
        </Notice>
      </div>
    </Drawer>
  );
}

/* ── attribution ──────────────────────────────────────────────────────── */
type ChanRow = { channel: string; enquiries: number; bookings: Booking[]; revenue: number; gp: number; spend: number };

function channelRows(s: TState): ChanRow[] {
  const f = inBrand(s);
  const by: Record<string, ChanRow> = {};
  const name = (c: string) => (c === "Event" ? "Holiday show" : c);
  const row = (k: string) => (by[k] = by[k] || { channel: k, enquiries: 0, bookings: [], revenue: 0, gp: 0, spend: 0 });
  s.enquiries.filter(f).forEach((e) => {
    const c = e.campaignId ? s.campaigns.find((x) => x.id === e.campaignId) : undefined;
    const r = row(name(c ? c.channel : e.source));
    r.enquiries++;
    const b = s.bookings.find((x) => x.id === e.bookingId);
    if (b) {
      r.bookings.push(b);
      r.revenue += b.sell;
      r.gp += b.sell - b.cost;
    }
  });
  s.campaigns.filter(f).forEach((c) => {
    if (c.status === "draft" || c.status === "scheduled") return;
    row(name(c.channel)).spend += c.spend;
  });
  return Object.values(by).sort((a, b) => b.gp - a.gp || b.enquiries - a.enquiries);
}

function Attribution() {
  const s = useTravel();
  const rows = useMemo(() => channelRows(s), [s]);
  const [pick, setPick] = useState<string | null>(rows[0]?.channel || null);
  const p = rows.find((r) => r.channel === pick);
  const total = rows.reduce((n, r) => n + r.gp, 0);
  return (
    <>
      <div className="gr-attr">
        <Card title="Gross profit by channel" meta={`${eur(total)} from bookings traced back to the enquiry that started them. A booking counts once.`}>
          <BarList
            items={rows.map((r) => ({ key: r.channel, label: r.channel, sub: `${r.bookings.length} of ${r.enquiries} enquiries booked`, value: r.gp }))}
            fmt={eur}
            picked={pick}
            onPick={(k) => setPick(k)}
          />
        </Card>
        <Card title={p ? `${p.channel} bookings` : "Bookings"} meta={p ? `${p.bookings.length} booking${p.bookings.length === 1 ? "" : "s"}, ${eur(p.revenue)} revenue, ${eur(p.gp)} gross profit` : "Pick a channel"}>
          {p && p.bookings.length ? (
            <ul className="gr-list">
              {p.bookings.map((b) => (
                <li key={b.id}>
                  <button type="button" onClick={() => go("Bookings", { bookingId: b.id })}>
                    <span><b>{b.paxNames[0]}</b><small>{b.ref} · {b.dest}</small></span>
                    <span className="gr-list-end"><b className="tv-money">{eur(b.sell)}</b><small>{eur(b.sell - b.cost)} profit</small></span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <Empty title="No bookings from this channel yet" sub={p ? `${p.enquiries} enquir${p.enquiries === 1 ? "y" : "ies"} still open or lost.` : undefined} action={p ? <Btn size="sm" onClick={() => go("Enquiries")}>Open enquiries</Btn> : undefined} />
          )}
        </Card>
      </div>
      <Card pad={false} className="gr-table-card">
        <div className="ui-table" style={{ "--cols": "minmax(120px,1.3fr) repeat(7, minmax(70px,1fr))" } as CSSProperties}>
          <div className="ui-tr is-head">
            <span className="ui-td">Channel</span>
            <span className="ui-td is-end">Enquiries</span>
            <span className="ui-td is-end">Bookings</span>
            <span className="ui-td is-end">Conversion</span>
            <span className="ui-td is-end">Revenue</span>
            <span className="ui-td is-end">Gross profit</span>
            <span className="ui-td is-end">Spend</span>
            <span className="ui-td is-end">Cost per booking</span>
          </div>
          {rows.map((r) => (
            <div key={r.channel} className={cls("ui-tr is-click", pick === r.channel && "is-selected")} onClick={() => setPick(r.channel)}>
              <span className="ui-td"><b className="gr-strong">{r.channel}</b></span>
              <span className="ui-td is-end">{r.enquiries}</span>
              <span className="ui-td is-end">{r.bookings.length}</span>
              <span className="ui-td is-end">{pct(r.enquiries ? (r.bookings.length / r.enquiries) * 100 : 0, 0)}</span>
              <span className="ui-td is-end">{eur(r.revenue)}</span>
              <span className="ui-td is-end tv-money">{eur(r.gp)}</span>
              <span className="ui-td is-end">{r.spend ? eur(r.spend) : "None"}</span>
              <span className="ui-td is-end">{r.spend ? (r.bookings.length ? eur(r.spend / r.bookings.length) : "No bookings") : "No spend"}</span>
            </div>
          ))}
        </div>
      </Card>
      <p className="tv-faint gr-foot">Spend counts live and ended campaigns. Reach and clicks are demo figures; every enquiry, quote and booking is a Pulse record.</p>
    </>
  );
}

/* ── audiences ────────────────────────────────────────────────────────── */
const EMPTY: AudienceFilter = { consent: true };

function describe(fl: AudienceFilter): string {
  const p: string[] = [];
  if (fl.dest) p.push(fl.dest);
  if (fl.month) p.push("travels in " + MONTHS_LONG[fl.month - 1]);
  if (fl.minSpend) p.push("spends " + eur(fl.minSpend) + " or more");
  if (fl.cruise) p.push("cruisers");
  if (fl.solo) p.push("solo travellers");
  if (fl.interest) p.push("likes " + fl.interest.toLowerCase());
  if (fl.sinceMonths) p.push(`no trip for ${fl.sinceMonths} months`);
  if (fl.returnedWithinDays) p.push(`home in the last ${fl.returnedWithinDays} days`);
  if (fl.unconverted) p.push("enquired, not booked");
  if (fl.brand && fl.brand !== "all") p.push(BRANDS[fl.brand].name);
  return p.length ? p.join(", ") : "Everyone with consent";
}

function Audiences({ onUse }: { onUse: (id: string) => void }) {
  const s = useTravel();
  const [fl, setFl] = useState<AudienceFilter>(EMPTY);
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const res = useMemo(() => matchAudience(s, fl), [s, fl]);
  const interests = useMemo(() => Array.from(new Set(s.travellers.flatMap((t) => t.interests))).sort(), [s.travellers]);
  const fits = useMemo(() => albaniaFits(s.travellers), [s.travellers]);
  const put = <K extends keyof AudienceFilter>(k: K, x: AudienceFilter[K]) => setFl((p) => ({ ...p, [k]: x || undefined, consent: true }));
  const save = () => {
    const n = name.trim() || describe(fl);
    const clean = Object.fromEntries(Object.entries(fl).filter(([, x]) => x !== undefined && x !== "" && x !== 0)) as AudienceFilter;
    A.createAudience(n, { ...clean, consent: true }, note.trim() || `${res.inc.length} people with marketing consent. Built by hand.`);
    setName("");
    setNote("");
  };
  const num = (x: string) => (x ? Math.max(0, Number(x)) : undefined);
  return (
    <>
      <div className="gr-aud">
        <Card title="Build an audience" meta="Pick any mix. The count updates as you go." actions={<Btn size="sm" variant="ghost" onClick={() => setFl(EMPTY)}>Clear</Btn>}>
          <div className="tv-form">
            <div className="tv-form-2">
              <Field label="Destination interest">
                <select value={fl.dest || ""} onChange={(e) => put("dest", e.target.value)}>
                  <option value="">Any destination</option>
                  {DESTS.map((d) => <option key={d.dest}>{d.dest}</option>)}
                </select>
              </Field>
              <Field label="Usually travels in">
                <select value={fl.month || ""} onChange={(e) => put("month", e.target.value ? Number(e.target.value) : undefined)}>
                  <option value="">Any month</option>
                  {MONTHS_LONG.map((m, k) => <option key={m} value={k + 1}>{m}</option>)}
                </select>
              </Field>
              <Field label="Interest">
                <select value={fl.interest || ""} onChange={(e) => put("interest", e.target.value)}>
                  <option value="">Any interest</option>
                  {interests.map((x) => <option key={x}>{x}</option>)}
                </select>
              </Field>
              <Field label="Brand">
                <select value={fl.brand || "all"} onChange={(e) => put("brand", e.target.value === "all" ? undefined : (e.target.value as BrandFilter))}>
                  <option value="all">Both brands</option>
                  <option value="freedom">Freedom Travel</option>
                  <option value="solo">Solo Travel</option>
                </select>
              </Field>
              <Field label="Spends at least, EUR">
                <input type="number" min={0} step={250} value={fl.minSpend || ""} onChange={(e) => put("minSpend", num(e.target.value))} placeholder="Any" />
              </Field>
              <Field label="Months since last trip, at least">
                <input type="number" min={0} value={fl.sinceMonths || ""} onChange={(e) => put("sinceMonths", num(e.target.value))} placeholder="Any" />
              </Field>
              <Field label="Returned home within, days">
                <input type="number" min={0} value={fl.returnedWithinDays || ""} onChange={(e) => put("returnedWithinDays", num(e.target.value))} placeholder="Any" />
              </Field>
            </div>
            <div className="gr-checks">
              <label className="tv-toggle"><input type="checkbox" checked={!!fl.cruise} onChange={(e) => put("cruise", e.target.checked)} /><span>Has cruised or likes cruising</span></label>
              <label className="tv-toggle"><input type="checkbox" checked={!!fl.solo} onChange={(e) => put("solo", e.target.checked)} /><span>Travels solo</span></label>
              <label className="tv-toggle"><input type="checkbox" checked={!!fl.unconverted} onChange={(e) => put("unconverted", e.target.checked)} /><span>Enquired and did not book</span></label>
            </div>
            <label className="gr-consent">
              <input type="checkbox" checked readOnly disabled aria-describedby="gr-consent-why" />
              <span>
                <b>Marketing consent</b>
                <small id="gr-consent-why">Only travellers who consented to marketing are included. This cannot be turned off.</small>
              </span>
            </label>
          </div>
        </Card>
        <Card title={`${res.inc.length} ${res.inc.length === 1 ? "traveller matches" : "travellers match"}`} meta={`${describe(fl)} · ${res.excluded} left out for no marketing consent`}>
          <div className="gr-count">
            <b>{res.inc.length}</b>
            <span>included</span>
            <b className="tv-dim">{res.excluded}</b>
            <span>excluded, no consent</span>
          </div>
          {res.inc.length ? (
            <ul className="gr-list is-tight">
              {res.inc.slice(0, 8).map((m) => (
                <li key={m.id}>
                  <button type="button" onClick={() => go("Travellers", { travellerId: m.id })}>
                    <span><b>{m.name}</b><small>{m.why.slice(0, 2).join(", ")}</small></span>
                    <span className="tv-faint">{m.town}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <Empty title="Nobody matches yet" sub="Loosen a filter." />
          )}
          {res.inc.length > 8 && <p className="tv-faint">and {res.inc.length - 8} more</p>}
          <div className="gr-save">
            <Field label="Audience name">
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder={describe(fl)} />
            </Field>
            <Field label="Note">
              <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="What it is for" />
            </Field>
            <Btn variant="primary" onClick={save} disabled={!res.inc.length}>Save audience</Btn>
          </div>
        </Card>
      </div>

      <div className="gr-sec">
        <h2>Saved audiences</h2>
        <span>{s.audiences.length + 1} audiences · counts are live and only include consented travellers</span>
      </div>
      <Card pad={false}>
        <div className="gr-aud-row is-prebuilt">
          <Face name="Compass" state="complete" size={30} />
          <span className="gr-aud-text">
            <b>Albania fits <Chip tone="accent">Prebuilt by Compass</Chip></b>
            <small>Freedom Travel customers who travel in September, like beach and small hotels and rated a similar Mediterranean trip highly. {fits.slice(0, 3).map((x) => x.t.name).join(", ")}{fits.length > 3 ? ` and ${fits.length - 3} more` : ""}.</small>
          </span>
          <span className="gr-aud-n"><b>{fits.length}</b><small>with consent</small></span>
          <Btn size="sm" variant="primary" onClick={() => A.createAudience("Albania fits, from Compass", { dest: "Albanian Riviera", month: 9, interest: "Beaches", consent: true }, `${fits.length} customers matched by Compass`)}>Save as audience</Btn>
          <span />
        </div>
        {s.audiences.map((a) => {
          const r = matchAudience(s, a.filter);
          return (
            <div key={a.id} className="gr-aud-row">
              <Face name="Muse" size={30} />
              <span className="gr-aud-text">
                <b>{a.name}</b>
                <small>{a.note} · {describe(a.filter)} · saved {fmtDate(a.created)}</small>
              </span>
              <span className="gr-aud-n"><b>{r.inc.length}</b><small>{r.excluded} left out</small></span>
              <Btn size="sm" variant="primary" onClick={() => onUse(a.id)}>Use in a campaign</Btn>
              <Menu
                label={"More for " + a.name}
                align="end"
                trigger={(o, toggle) => (
                  <button type="button" className="tv-more" aria-label={"More for " + a.name} aria-expanded={o} onClick={toggle}>
                    <Glyph d={DOTS} />
                  </button>
                )}
                items={[{ label: "Load into the builder", onSelect: () => setFl({ ...a.filter, consent: true }) }]}
              />
            </div>
          );
        })}
      </Card>
    </>
  );
}

/* ── social calendar ──────────────────────────────────────────────────── */
const P_TONE: Record<SocialPost["status"], Tone> = { draft: "neutral", scheduled: "info", posted: "ok" };
const P_LABEL: Record<SocialPost["status"], string> = { draft: "Draft", scheduled: "Scheduled", posted: "Posted" };
const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

type PostEdit = { id?: string; brand: BrandId; date: string; channel: SocialPost["channel"]; title: string; status: SocialPost["status"] };

function monthDays(y: number, m: number): (string | null)[] {
  const first = new Date(Date.UTC(y, m - 1, 1));
  const lead = (first.getUTCDay() + 6) % 7;
  const n = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const cells: (string | null)[] = Array.from({ length: lead }, () => null);
  for (let d = 1; d <= n; d++) cells.push(`${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`);
  while (cells.length % 7) cells.push(null);
  return cells;
}

const MUSE_POSTS: Record<BrandId, string[]> = {
  freedom: [
    "Ksamil in September: four small hotels we would send our own families to",
    "Rome, Naples and a cruise home via Barcelona, planned in one go",
    "Puglia for people who found the Algarve too busy",
    "What a consultant checks before your travel pack leaves the office",
  ],
  solo: [
    "Sicily with Tomás: the September dates have places left",
    "No single supplement on any 2027 departure, and what that covers",
    "A day on Lipari, from the group's own photos",
    "Vietnam in November: six places taken, fourteen to go",
  ],
};

function Social() {
  const s = useTravel();
  const f = inBrand(s);
  const today = todayISO();
  const [edit, setEdit] = useState<PostEdit | null>(null);
  const y = Number(today.slice(0, 4)), m = Number(today.slice(5, 7));
  const months: [number, number][] = [[y, m], m === 12 ? [y + 1, 1] : [y, m + 1]];
  const posts = s.social.filter(f);
  const inView = posts.filter((p) => months.some(([yy, mm]) => p.date.startsWith(`${yy}-${String(mm).padStart(2, "0")}`)));
  const add = (date = addDays(today, 1)) => setEdit({ brand: s.brand === "solo" ? "solo" : "freedom", date, channel: "Instagram", title: "", status: "draft" });
  return (
    <>
      <div className="tv-toolbar gr-toolbar">
        <span className="tv-dim">
          {inView.length} posts across {MONTHS_LONG[months[0][1] - 1]} and {MONTHS_LONG[months[1][1] - 1]} · {inView.filter((p) => p.status === "draft").length} drafts waiting for Darragh
        </span>
        <div className="ui-spacer" />
        <Btn size="sm" onClick={() => add()}>Add post</Btn>
      </div>
      <div className="gr-cals">
        {months.map(([yy, mm]) => (
          <Card key={`${yy}-${mm}`} title={`${MONTHS_LONG[mm - 1]} ${yy}`} className="gr-cal-card">
            <div className="gr-cal" role="grid" aria-label={`${MONTHS_LONG[mm - 1]} ${yy}`}>
              {WEEK.map((d) => (
                <span key={d} className="gr-cal-wd" role="columnheader">{d}</span>
              ))}
              {monthDays(yy, mm).map((d, k) =>
                d ? (
                  <div key={d} className={cls("gr-day", d === today && "is-today", d < today && "is-past")} role="gridcell">
                    <span className="gr-day-n">{Number(d.slice(8))}</span>
                    <button type="button" className="gr-day-add" aria-label={`Add a post on ${fmtDate(d)}`} onClick={() => add(d)}>+</button>
                    {posts.filter((p) => p.date === d).map((p) => (
                      <button key={p.id} type="button" className={cls("gr-post", "is-" + p.status, "is-" + p.brand)} onClick={() => setEdit({ ...p })} title={p.title}>
                        <span className="gr-post-t">{p.title}</span>
                        <span className="gr-post-m">
                          <Chip>{p.channel}</Chip>
                          <Chip tone={P_TONE[p.status]} dot>{P_LABEL[p.status]}</Chip>
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <span key={"e" + k} className="gr-day is-blank" aria-hidden="true" />
                ),
              )}
            </div>
          </Card>
        ))}
      </div>
      <PostDrawer edit={edit} onClose={() => setEdit(null)} />
    </>
  );
}

function PostDrawer({ edit, onClose }: { edit: PostEdit | null; onClose: () => void }) {
  const [v, setV] = useState<PostEdit | null>(edit);
  const [at, setAt] = useState(-1);
  const timers = useRef<number[]>([]);
  useEffect(() => {
    setV(edit);
    setAt(-1);
  }, [edit]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  if (!edit || !v) return null;
  const draft = () => {
    setAt(0);
    MUSE_STEPS.forEach((_, k) => timers.current.push(window.setTimeout(() => setAt(k), k * 240)));
    timers.current.push(
      window.setTimeout(() => {
        setV((x) => {
          if (!x) return x;
          const pool = MUSE_POSTS[x.brand];
          const i = (daysBetween("2026-01-01", x.date) + pool.indexOf(x.title) + 1 + pool.length * 4) % pool.length;
          return { ...x, title: pool[i] };
        });
        setAt(-1);
      }, MUSE_STEPS.length * 240 + 120),
    );
  };
  const save = () => {
    if (!v.title.trim()) return toast("Give the post a title, or let Muse draft one", "warn");
    const { id, ...rest } = v;
    if (id) {
      A.updatePost(id, { ...rest, title: rest.title.trim() });
      toast("Post updated. Nothing was published.");
    } else {
      A.addPost({ ...rest, title: rest.title.trim() });
      toast(`Post added for ${fmtDate(rest.date)}. Nothing was published.`);
    }
    onClose();
  };
  const put = <K extends keyof PostEdit>(k: K, x: PostEdit[K]) => setV((p) => (p ? { ...p, [k]: x } : p));
  return (
    <Drawer open={!!edit} onClose={onClose} title={edit.id ? "Edit post" : "New post"} sub={`${BRANDS[v.brand].name} · ${fmtDate(v.date)}`} width={520} actions={<Btn variant="primary" onClick={save}>Save</Btn>}>
      <div className="tv-form">
        <div className="gr-muse">
          <Face name="Muse" state={at >= 0 ? "working" : "idle"} size={30} hero />
          <div className="gr-muse-body">
            <b>Muse</b>
            {at >= 0 ? <AgentSteps steps={MUSE_STEPS} at={at} solo /> : <span className="tv-dim">Drafts a post title in the brand's voice.</span>}
          </div>
          <Btn size="sm" onClick={draft} disabled={at >= 0}>Draft with Muse</Btn>
        </div>
        <Field label="Title">
          <input value={v.title} onChange={(e) => put("title", e.target.value)} placeholder="What the post is about" />
        </Field>
        <div className="tv-form-2">
          <Field label="Date">
            <input type="date" value={v.date} onChange={(e) => put("date", e.target.value)} />
          </Field>
          <Field label="Status">
            <select value={v.status} onChange={(e) => put("status", e.target.value as SocialPost["status"])}>
              <option value="draft">Draft</option>
              <option value="scheduled">Scheduled</option>
              <option value="posted">Posted</option>
            </select>
          </Field>
          <Field label="Channel">
            <select value={v.channel} onChange={(e) => put("channel", e.target.value as SocialPost["channel"])}>
              <option>Instagram</option>
              <option>Facebook</option>
              <option>TikTok</option>
            </select>
          </Field>
          <Field label="Brand">
            <select value={v.brand} onChange={(e) => put("brand", e.target.value as BrandId)}>
              <option value="freedom">Freedom Travel</option>
              <option value="solo">Solo Travel</option>
            </select>
          </Field>
        </div>
        <Notice tone="info" title="Nothing is posted">The calendar plans posts inside this demo. Publishing stays with Darragh in each platform.</Notice>
      </div>
    </Drawer>
  );
}
