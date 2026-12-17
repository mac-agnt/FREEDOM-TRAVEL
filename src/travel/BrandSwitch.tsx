/* The rail's brand block: the mark, and a switch between All Brands, Freedom
   Travel and Solo Travel. Every travel page filters by it. */
import "./travel.css";
import { Menu } from "../components/ui";
import { A, useTravel } from "./store";
import type { BrandFilter } from "./types";

const OPTS: { id: BrandFilter; label: string; mark: string; dark?: boolean }[] = [
  { id: "all", label: "All Brands", mark: "/brand/freedom-mark.png" },
  { id: "freedom", label: "Freedom Travel", mark: "/brand/freedom-mark.png" },
  { id: "solo", label: "Solo Travel", mark: "/brand/solo-mark.png", dark: true },
];

export function BrandMark({ onClick, title }: { onClick?: () => void; title?: string }) {
  const s = useTravel();
  const o = OPTS.find((x) => x.id === s.brand) || OPTS[0];
  return (
    <button type="button" className={"tv-mark" + (o.dark ? " is-dark" : "") + (s.brand === "all" ? " is-all" : "")} onClick={onClick} title={title} aria-label={title}>
      <img src={o.mark} alt="" />
      {s.brand === "all" && <img className="tv-mark-2" src="/brand/solo-mark.png" alt="" />}
    </button>
  );
}

export default function BrandSwitch() {
  const s = useTravel();
  const o = OPTS.find((x) => x.id === s.brand) || OPTS[0];
  return (
    <Menu
      label="Brand"
      trigger={(open, toggle) => (
        <button type="button" className="tv-brandsw" aria-expanded={open} onClick={toggle}>
          <span className="tv-brandsw-name">
            {o.id === "all" ? "Freedom Travel" : o.label}
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m7 10 5 5 5-5" /></svg>
          </span>
          <span className="tv-brandsw-sub">{o.id === "all" ? "All brands · Pulse" : "Pulse · " + (o.id === "solo" ? "Solo only" : "Freedom only")}</span>
        </button>
      )}
      items={OPTS.map((x) => ({
        label: (x.id === s.brand ? "✓ " : "") + x.label,
        icon: <img src={x.mark} alt="" className={"tv-brandsw-ic" + (x.dark ? " is-dark" : "")} />,
        onSelect: () => A.setBrand(x.id),
      }))}
    />
  );
}
