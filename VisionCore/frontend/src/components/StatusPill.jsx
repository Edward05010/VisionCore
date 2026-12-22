import { memo } from "react";

const STATES = {
  live: { label: "Live", dot: "bg-ok motion-safe:animate-pulse", text: "text-ok" },
  paused: { label: "Paused", dot: "bg-warn", text: "text-warn" },
  offline: { label: "Offline", dot: "bg-danger", text: "text-danger" },
};

function StatusPill({ online, running }) {
  const state = STATES[!online ? "offline" : running ? "live" : "paused"];
  return (
    <span
      role="status"
      className="inline-flex min-h-8 items-center gap-2 rounded-full border border-line bg-raised px-3 text-sm font-medium"
    >
      <span aria-hidden="true" className={`h-2 w-2 rounded-full ${state.dot}`} />
      <span className={state.text}>{state.label}</span>
    </span>
  );
}

export default memo(StatusPill);