import { Menu, Seg } from "../components/ui";
import { A, useTravel } from "../travel/store";
import type { Role } from "../travel/types";
import { usePersist } from "../components/usePersist";
import type { Ev } from "./pages/work/calendar/model";
import * as M from "./topbar/model";
import "../styles/me.css";

/* The signed-in card at the foot of the rail: who you are and how reachable you
   are. Available lets everything through; Focus holds anything that isn't urgent
   until the next meeting (or an hour); Away hands approvals to your delegate.
   The top-bar island and Team today read the same status. */

const MODES = [
  { id: "available", label: "Available" },
  { id: "focus", label: "Focus" },
  { id: "away", label: "Away" },
];

function useStatus() {
  const [status, setStatus] = usePersist<M.Status>("me:status", { mode: "available" });
  const [calEvents] = usePersist<Ev[]>("cal:events", []);
  const [filled] = usePersist<string[]>("cal:filled", []);
  const pick = (id: string) => {
    const now = Date.now();
    if (id === "focus") setStatus({ mode: "focus", until: M.focusUntil(M.myMeetings(M.eventsToday(calEvents, filled), now), now) });
    else setStatus({ mode: id as M.Mode });
  };
  return { status, pick };
}

const WORD: Record<M.Mode, string> = { available: "Available", focus: "Focus", away: "Away" };

/* Change view: the same workspace as the owner, a consultant, operations, or a
   customer on their phone. Lives here, under the status, on purpose. */
const VIEWS: { id: Role; label: string; who: string; role: string; initials: string }[] = [
  { id: "md", label: "Managing Director", who: "", role: "", initials: "" },
  { id: "consultant", label: "Travel consultant", who: "Niamh Kelly", role: "Senior travel consultant", initials: "NK" },
  { id: "ops", label: "Operations", who: "Orla Quinn", role: "Operations coordinator", initials: "OQ" },
  { id: "traveller", label: "Traveller Portal", who: "", role: "", initials: "" },
];
function useView() {
  const s = useTravel();
  const v = VIEWS.find((x) => x.id === s.role) || VIEWS[0];
  return { role: s.role, view: v, name: v.who || M.ME.name, initials: v.initials || M.ME.initials, sub: v.who ? `${M.ME.org} · ${v.role}` : `${M.ME.org} · ${M.ME.role}` };
}

/** Avatar, name and role. The dot on the avatar is your status. */
export function MeRow() {
  const { status } = useStatus();
  const me = useView();
  return (
    <div className="me-row">
      <div className={"me-avatar is-" + status.mode} title={WORD[status.mode]}>
        {me.initials}
      </div>
      <div className="me-who">
        <div className="me-name">{me.name}</div>
        <div className="me-role">
          {me.sub}
        </div>
      </div>
    </div>
  );
}

/** Available, Focus or Away, and one line on what that does right now. */
export function MeStatus() {
  const { status, pick } = useStatus();
  const note =
    status.mode === "focus"
      ? "Holding updates until " + M.clock(status.until || Date.now()) + ". Urgent still gets through."
      : status.mode === "away"
        ? M.ME.delegate + " has your approvals. Urgent still gets through."
        : "Everything reaches you as it lands.";
  return (
    <div className="me-status">
      <Seg size="sm" label="Your status" value={status.mode} onPick={pick} items={MODES} />
      <p className="me-status-note" key={status.mode}>
        {note}
      </p>
      <ChangeView />
    </div>
  );
}

function ChangeView() {
  const { role, view } = useView();
  return (
    <Menu
      label="Change view"
      align="start"
      trigger={(open, toggle) => (
        <button type="button" className="me-view" aria-expanded={open} onClick={toggle}>
          <span>View</span>
          <b>{view.label}</b>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m7 10 5 5 5-5" /></svg>
        </button>
      )}
      items={VIEWS.map((x) => ({ label: (x.id === role ? "✓ " : "") + x.label + (x.who ? ", " + x.who : x.id === "md" ? ", " + M.ME.name : ""), onSelect: () => A.setRole(x.id) }))}
    />
  );
}

/** The collapsed rail's avatar, with the same status dot. */
export function MeMini() {
  const { status } = useStatus();
  return (
    <div className={"me-avatar is-mini is-" + status.mode} title={M.ME.name + ", " + WORD[status.mode]}>
      {useView().initials}
    </div>
  );
}
