/// <reference types="vite/client" />
/* The travel workspace: picks the page the rail opened. Pages are found by
   file name in ./pages (System.tsx holds Automations and Integrations). */
import "./travel.css";
import type { ComponentType } from "react";

type Mod = { default?: ComponentType; Automations?: ComponentType; Integrations?: ComponentType };
const mods = import.meta.glob<Mod>("./pages/*.tsx", { eager: true });

const PAGES: Record<string, ComponentType> = {};
for (const [path, m] of Object.entries(mods)) {
  const name = path.replace(/^.*\/|\.tsx$/g, "");
  if (m.default) PAGES[name] = m.default;
  if (m.Automations) PAGES.Automations = m.Automations;
  if (m.Integrations) PAGES.Integrations = m.Integrations;
}

export default function TravelRoot({ page }: { page: string }) {
  const P = PAGES[page];
  return P ? <P key={page} /> : null;
}
