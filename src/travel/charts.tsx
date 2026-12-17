/* Small SVG charts for the travel pages. Theme colours only; every mark can be
   clicked when onPick is given, which is how the reports drill down. */
import { useState, type CSSProperties } from "react";
import { cls } from "./util";

export type Series = { key: string; label: string; color: string; values: number[]; dashed?: boolean };

export function LineChart({ labels, series, height = 200, fmt = (n: number) => String(n), onPick, picked }: { labels: string[]; series: Series[]; height?: number; fmt?: (n: number) => string; onPick?: (i: number) => void; picked?: number | null }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 640, H = height, L = 8, R = 8, T = 14, B = 26;
  const max = Math.max(1, ...series.flatMap((s) => s.values)) * 1.1;
  const x = (i: number) => L + (i * (W - L - R)) / Math.max(1, labels.length - 1);
  const y = (v: number) => T + (H - T - B) * (1 - v / max);
  const at = hover ?? picked ?? null;
  return (
    <div className="tv-chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={series.map((s) => s.label).join(" and ")} onMouseLeave={() => setHover(null)}>
        {[0.25, 0.5, 0.75, 1].map((g) => (
          <line key={g} x1={L} x2={W - R} y1={y(max * g / 1.1)} y2={y(max * g / 1.1)} className="tv-grid" />
        ))}
        {series.map((s) => (
          <polyline key={s.key} fill="none" stroke={s.color} strokeWidth={s.dashed ? 1.5 : 2.2} strokeDasharray={s.dashed ? "4 4" : undefined} strokeLinejoin="round" strokeLinecap="round" points={s.values.map((v, i) => `${x(i)},${y(v)}`).join(" ")} />
        ))}
        {labels.map((l, i) => (
          <g key={l + i}>
            <text x={x(i)} y={H - 8} textAnchor="middle" className="tv-axis">{l}</text>
            <rect x={x(i) - (W - L - R) / labels.length / 2} y={T} width={(W - L - R) / labels.length} height={H - T - B} fill="transparent" style={{ cursor: onPick ? "pointer" : "default" }} onMouseEnter={() => setHover(i)} onClick={() => onPick?.(i)} />
          </g>
        ))}
        {at !== null && (
          <g pointerEvents="none">
            <line x1={x(at)} x2={x(at)} y1={T} y2={H - B} className="tv-cursor" />
            {series.map((s) => (
              <circle key={s.key} cx={x(at)} cy={y(s.values[at])} r={4} fill={s.color} stroke="var(--surface)" strokeWidth={2} />
            ))}
          </g>
        )}
      </svg>
      <div className="tv-legend">
        {series.map((s) => (
          <span key={s.key}>
            <i style={{ background: s.color, opacity: s.dashed ? 0.6 : 1 }} />
            {s.label}
            {at !== null && <b>{fmt(s.values[at])}</b>}
          </span>
        ))}
        {at !== null && <em>{labels[at]}</em>}
      </div>
    </div>
  );
}

export type Bar = { key: string; label: string; value: number; sub?: string; color?: string; second?: number };

/** Horizontal bars: one row per thing, value on the right. */
export function BarList({ items, fmt = (n: number) => String(n), onPick, picked, secondLabel }: { items: Bar[]; fmt?: (n: number) => string; onPick?: (k: string) => void; picked?: string | null; secondLabel?: string }) {
  const max = Math.max(1, ...items.map((i) => Math.max(i.value, i.second || 0)));
  return (
    <div className="tv-bars" role="list">
      {items.map((it, i) => (
        <button key={it.key} type="button" role="listitem" className={cls("tv-bar", picked === it.key && "is-on", !onPick && "is-static")} onClick={() => onPick?.(it.key)} style={{ "--i": i } as CSSProperties}>
          <span className="tv-bar-label">
            {it.label}
            {it.sub && <small>{it.sub}</small>}
          </span>
          <span className="tv-bar-track">
            {it.second !== undefined && <i className="is-second" style={{ width: (it.second / max) * 100 + "%" }} title={secondLabel} />}
            <i style={{ width: (it.value / max) * 100 + "%", background: it.color }} />
          </span>
          <b>{fmt(it.value)}</b>
        </button>
      ))}
    </div>
  );
}

/** Vertical columns, for months. */
export function Columns({ labels, values, second, height = 160, fmt = (n: number) => String(n), onPick, picked, colors }: { labels: string[]; values: number[]; second?: number[]; height?: number; fmt?: (n: number) => string; onPick?: (i: number) => void; picked?: number | null; colors?: [string, string] }) {
  const max = Math.max(1, ...values.map((v, i) => v + (second ? second[i] : 0)));
  return (
    <div className="tv-cols" style={{ height }}>
      {labels.map((l, i) => (
        <button key={l + i} type="button" className={cls("tv-col", picked === i && "is-on")} onClick={() => onPick?.(i)} title={`${l}: ${fmt(values[i] + (second ? second[i] : 0))}`}>
          <span className="tv-col-stack">
            {second && <i style={{ height: (second[i] / max) * 100 + "%", background: colors?.[1] }} />}
            <i style={{ height: (values[i] / max) * 100 + "%", background: colors?.[0] }} />
          </span>
          <small>{l}</small>
        </button>
      ))}
    </div>
  );
}

/** Funnel as flow bands, each stage narrower than the last. */
export function Funnel({ stages, onPick, picked }: { stages: { key: string; label: string; value: number }[]; onPick?: (k: string) => void; picked?: string | null }) {
  const max = Math.max(1, stages[0]?.value || 1);
  return (
    <div className="tv-funnel">
      {stages.map((s, i) => {
        const prev = i ? stages[i - 1].value : s.value;
        const conv = prev ? Math.round((s.value / prev) * 100) : 100;
        return (
          <button key={s.key} type="button" className={cls("tv-fun", picked === s.key && "is-on")} onClick={() => onPick?.(s.key)}>
            <span className="tv-fun-band" style={{ width: Math.max(8, (s.value / max) * 100) + "%" }} />
            <span className="tv-fun-text">
              <b>{s.value}</b> {s.label}
              {i > 0 && <small>{conv}% of previous</small>}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function Ring({ value, size = 64, label, color = "var(--accent)" }: { value: number; size?: number; label?: string; color?: string }) {
  const r = (size - 8) / 2, c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label || `${Math.round(value)}%`}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--track)" strokeWidth={6} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeDasharray={`${(Math.min(100, value) / 100) * c} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      <text x="50%" y="50%" dominantBaseline="central" textAnchor="middle" className="tv-ring-t">{label ?? Math.round(value) + "%"}</text>
    </svg>
  );
}

export function Spark({ values, color = "var(--accent)", w = 90, h = 26 }: { values: number[]; color?: string; w?: number; h?: number }) {
  const max = Math.max(1, ...values), min = Math.min(...values);
  const pts = values.map((v, i) => `${(i * w) / Math.max(1, values.length - 1)},${h - 2 - ((v - min) / Math.max(1, max - min)) * (h - 4)}`).join(" ");
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <polyline points={pts} fill="none" stroke={color} strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}
