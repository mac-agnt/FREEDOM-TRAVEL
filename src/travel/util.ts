/* Dates, money and small helpers for the travel workspace. Irish formats, Dublin time. */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Today in Dublin as YYYY-MM-DD. */
export function todayISO(): string {
  const p = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Dublin", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const get = (t: string) => p.find((x) => x.type === t)?.value || "01";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export function dublinHour(): number {
  return Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Dublin", hour: "2-digit", hour12: false }).format(new Date())) % 24;
}

const parse = (iso: string) => {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(y, (m || 1) - 1, d || 1));
};
const iso = (d: Date) => d.toISOString().slice(0, 10);

export const addDays = (s: string, n: number) => {
  const d = parse(s);
  d.setUTCDate(d.getUTCDate() + n);
  return iso(d);
};
export const daysBetween = (a: string, b: string) => Math.round((parse(b).getTime() - parse(a).getTime()) / 86400000);
export const monthOf = (s: string) => parse(s).getUTCMonth() + 1;
export const yearOf = (s: string) => parse(s).getUTCFullYear();

/** 4 Jun 2027 */
export const fmtDate = (s?: string, withYear = true) => {
  if (!s) return "";
  const d = parse(s);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}${withYear ? " " + d.getUTCFullYear() : ""}`;
};
/** Fri 4 Jun */
export const fmtDay = (s: string) => {
  const d = parse(s);
  return `${DAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
};
export const fmtRange = (a: string, b: string) => {
  const da = parse(a), db = parse(b);
  if (da.getUTCFullYear() === db.getUTCFullYear() && da.getUTCMonth() === db.getUTCMonth()) return `${da.getUTCDate()} to ${fmtDate(b)}`;
  if (da.getUTCFullYear() === db.getUTCFullYear()) return `${fmtDate(a, false)} to ${fmtDate(b)}`;
  return `${fmtDate(a)} to ${fmtDate(b)}`;
};
export const monthName = (m: number) => MONTHS[(m - 1 + 12) % 12];

export const eur = (n: number, dp = 0) =>
  "€" + (Math.round(n * 10 ** dp) / 10 ** dp).toLocaleString("en-IE", { minimumFractionDigits: dp, maximumFractionDigits: dp });
export const eurK = (n: number) => (Math.abs(n) >= 1000 ? "€" + (n / 1000).toLocaleString("en-IE", { maximumFractionDigits: n >= 100000 ? 0 : 1 }) + "k" : eur(n));
export const pct = (n: number, dp = 1) => (Number.isFinite(n) ? n.toFixed(dp) + "%" : "0%");

/** Relative words for a date compared to today. */
export function rel(s: string, today: string): string {
  const n = daysBetween(today, s);
  if (n === 0) return "today";
  if (n === 1) return "tomorrow";
  if (n === -1) return "yesterday";
  if (n > 1 && n < 14) return `in ${n} days`;
  if (n < -1 && n > -14) return `${-n} days ago`;
  return fmtDate(s, yearOf(s) !== yearOf(today));
}

export function mulberry(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const uid = (p: string) => p + "-" + Math.random().toString(36).slice(2, 8);
export const cls = (...xs: (string | false | null | undefined)[]) => xs.filter(Boolean).join(" ");
export const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter((w) => /^[A-ZÁÉÍÓÚ]/.test(w))
    .map((w) => w[0])
    .slice(0, 2)
    .join("");
