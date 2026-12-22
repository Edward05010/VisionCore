import { memo } from "react";
import { clock } from "../lib/format";
import { Button, Panel } from "./ui";

const MARKERS = {
  in: "bg-ok",
  out: "bg-warn",
  ok: "bg-ok",
  error: "bg-danger",
  info: "bg-signal",
};

function EventLog({ events, onClear }) {
  return (
    <Panel
      title="Events"
      meta={events.length || undefined}
      collapsible
      action={
        events.length > 0 && (
          <Button variant="ghost" onClick={onClear}>
            Clear
          </Button>
        )
      }
    >
      {events.length === 0 && (
        <p className="text-sm text-muted">
          Line crossings, starts, stops and errors appear here as they happen.
        </p>
      )}
      <ol
        role="log"
        aria-live="polite"
        aria-label="Event log"
        className="max-h-72 space-y-1 overflow-auto"
      >
        {events.map((e) => (
          <li key={e.id} className="flex items-start gap-3 py-1 text-sm">
            <time dateTime={e.at.toISOString()} className="num shrink-0 text-xs leading-5 text-muted">
              {clock(e.at)}
            </time>
            <span
              aria-hidden="true"
              className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${MARKERS[e.kind] ?? "bg-signal"}`}
            />
            <span className="text-ink">{e.text}</span>
          </li>
        ))}
      </ol>
    </Panel>
  );
}

export default memo(EventLog);