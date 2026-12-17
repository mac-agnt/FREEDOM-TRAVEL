/* Small travel-specific building blocks on top of components/ui.tsx. */
import { useState, type CSSProperties, type ReactNode } from "react";
import { Chip, type Tone } from "../components/ui";
import { BRANDS } from "./catalog";
import type { BookingStatus, BrandId, Kind, QuoteStatus, Stage } from "./types";
import { cls } from "./util";
import { STAGE_LABEL } from "./store";

export const KIND_ICON: Record<Kind, string> = {
  flight: "M2.5 19h19M3.5 13.5l3 .8 3.8-3.6-6.4-4.3 1.9-.6 8.3 2.8 3.6-1.9c1-.5 2.2-.1 2.6.9.4.9-.1 2-1 2.4L8 16.6 3.5 13.5Z",
  hotel: "M3 20V5h10v15M13 9h8v11M6.5 8.5h3M6.5 12h3M6.5 15.5h3M16.5 13h1.5M16.5 16.5h1.5M2 20h20",
  rail: "M6 4h12a2 2 0 0 1 2 2v9a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V6a2 2 0 0 1 2-2ZM4 11h16M8 18l-2 3M16 18l2 3M8.5 14.5h.01M15.5 14.5h.01",
  transfer: "M5 17h14M5 17v2M19 17v2M3.5 12l2-5.5A2 2 0 0 1 7.4 5h9.2a2 2 0 0 1 1.9 1.5l2 5.5M3.5 12h17v5h-17zM7 14.5h.01M17 14.5h.01",
  cruise: "M3 15l1.5 4.5h15L21 15H3ZM5.5 15V10h13v5M9 10V6h6v4M12 3v3M2 21.5c1.5 0 1.5-1 3-1s1.5 1 3 1 1.5-1 3-1 1.5 1 3 1 1.5-1 3-1 1.5 1 3 1",
  car: "M5 17h14M3.5 12l2-5.5A2 2 0 0 1 7.4 5h9.2a2 2 0 0 1 1.9 1.5l2 5.5v5h-17zM7 14.5h.01M17 14.5h.01",
  excursion: "M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21ZM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  insurance: "M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6l8-3ZM9 12l2 2 4-4",
  custom: "M12 5v14M5 12h14",
};

export function Glyph({ d, size = 16, style }: { d: string; size?: number; style?: CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={style}>
      <path d={d} />
    </svg>
  );
}

/** A photo that degrades to a quiet tinted block if the file is missing. */
/* A photo for a destination named in free text, for records with no hotel photo of their own. */
const DEST_PHOTO: [RegExp, string][] = [
  [/washington|maryland/i, "washington"], [/new york|manhattan/i, "newyork"], [/rome/i, "rome"], [/naples|amalfi/i, "naples"],
  [/sicil|taormina/i, "sicily"], [/palermo/i, "palermo"], [/albania|ksamil|riviera/i, "ksamil"], [/saranda/i, "saranda"],
  [/puglia/i, "puglia"], [/algarve|portugal/i, "algarve"], [/lisbon/i, "lisbon"], [/barcelona/i, "barcelona"],
  [/cruise|seaview/i, "cruise-ship"], [/santorini|greece/i, "santorini"], [/dubrovnik/i, "dubrovnik"], [/split|croatia/i, "croatia-split"],
  [/tenerife|canar/i, "tenerife"], [/maldives/i, "maldives"], [/vienna/i, "vienna"], [/malta|valletta/i, "valletta"],
  [/iceland|fjord|norway/i, "iceland"], [/kenya|safari/i, "kenya"], [/vietnam|thailand|asia/i, "thailand"], [/turkey|cappadocia/i, "cappadocia"],
  [/como|lake/i, "lakecomo"], [/aeolian|lipari/i, "aeolian"], [/majorca|mallorca|palma/i, "palma"],
];
export const destPhoto = (text?: string) => {
  const hit = text ? DEST_PHOTO.find(([re]) => re.test(text)) : undefined;
  return hit ? `/img/${hit[1]}.jpg` : undefined;
};

export function Photo({ src, alt, className, style }: { src?: string; alt: string; className?: string; style?: CSSProperties }) {
  const [bad, setBad] = useState(false);
  if (!src || bad) return <div className={cls("tv-photo is-empty", className)} style={style} role="img" aria-label={alt} />;
  return <img className={cls("tv-photo", className)} style={style} src={src} alt={alt} loading="lazy" onError={() => setBad(true)} />;
}

export function BrandTag({ brand }: { brand: BrandId }) {
  return (
    <span className={cls("tv-brand", "is-" + brand)} title={BRANDS[brand].name}>
      {BRANDS[brand].short}
    </span>
  );
}

export function BrandLogo({ brand, height = 28, tile = true }: { brand: BrandId; height?: number; tile?: boolean }) {
  const src = brand === "freedom" ? "/brand/freedom-wordmark.png" : "/brand/solo-travel.png";
  return (
    <span className={cls("tv-logo", tile && "is-tile", "is-" + brand)}>
      <img src={src} alt={BRANDS[brand].name} style={{ height }} />
    </span>
  );
}

const STAGE_TONE: Record<Stage, Tone> = { new: "info", consult: "neutral", sourcing: "accent", quoted: "accent", followup: "warn", deposit: "ok", booked: "ok", lost: "bad" };
export const StageChip = ({ stage }: { stage: Stage }) => (
  <Chip tone={STAGE_TONE[stage]} dot>
    {STAGE_LABEL[stage]}
  </Chip>
);

export const BOOKING_LABEL: Record<BookingStatus, string> = {
  provisional: "Provisional",
  deposit: "Deposit paid",
  supplier: "Supplier confirmation",
  balance: "Balance due",
  docs: "Documents check",
  ready: "Ready to travel",
  travelling: "Travelling",
  returned: "Returned",
};
const BOOKING_TONE: Record<BookingStatus, Tone> = { provisional: "neutral", deposit: "info", supplier: "info", balance: "warn", docs: "accent", ready: "ok", travelling: "ok", returned: "neutral" };
export const BookingChip = ({ status }: { status: BookingStatus }) => (
  <Chip tone={BOOKING_TONE[status]} dot>
    {BOOKING_LABEL[status]}
  </Chip>
);

const Q_LABEL: Record<QuoteStatus, string> = { draft: "Draft", sent: "Sent", viewed: "Viewed", changes: "Changes asked", accepted: "Accepted", expired: "Expired", declined: "Declined" };
const Q_TONE: Record<QuoteStatus, Tone> = { draft: "neutral", sent: "info", viewed: "accent", changes: "warn", accepted: "ok", expired: "neutral", declined: "bad" };
export const QuoteChip = ({ status }: { status: QuoteStatus }) => (
  <Chip tone={Q_TONE[status]} dot>
    {Q_LABEL[status]}
  </Chip>
);

export function KV({ items, cols = 2 }: { items: [ReactNode, ReactNode][]; cols?: number }) {
  return (
    <dl className="tv-kv" style={{ "--kv-cols": cols } as CSSProperties}>
      {items.map(([k, v], i) => (
        <div key={i}>
          <dt>{k}</dt>
          <dd>{v || <span className="tv-faint">Not given</span>}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A thin labelled meter with no filled track behind it. */
export function Meter({ value, max, tone = "accent" }: { value: number; max: number; tone?: "accent" | "ok" | "warn" | "bad" }) {
  const w = Math.max(0, Math.min(100, (value / (max || 1)) * 100));
  return (
    <span className={cls("tv-meter", "is-" + tone)}>
      <i style={{ width: w + "%" }} />
    </span>
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="tv-field">
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}

export function Notice({ tone = "warn", title, children, action }: { tone?: "warn" | "bad" | "ok" | "info"; title: ReactNode; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className={cls("tv-notice", "is-" + tone)} role={tone === "bad" ? "alert" : "status"}>
      <div>
        <b>{title}</b>
        {children && <div className="tv-notice-body">{children}</div>}
      </div>
      {action && <div className="tv-notice-act">{action}</div>}
    </div>
  );
}
