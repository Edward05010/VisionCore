import { Fragment, memo, useEffect, useState } from "react";
import { ago, shortSource } from "../lib/format";
import { Panel } from "./ui";

function SystemStatus({ online, running, source, fps, lastUpdate, error }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const rows = [
    ["Backend", online ? "Reachable" : "Unreachable", online ? "text-ok" : "text-danger"],
    [
      "Pipeline",
      !online ? "Unknown" : running ? "Running" : "Stopped",
      !online ? "text-muted" : running ? "text-ok" : "text-warn",
    ],
    ["Source", shortSource(source), "text-ink"],
    ["Frame rate", `${fps ?? 0} fps`, "text-ink"],
    ["Last update", ago(lastUpdate ? now - lastUpdate : null), "text-ink"],
  ];

  return (
    <Panel title="System" collapsible>
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-2 text-sm">
        {rows.map(([name, value, tone]) => (
          <Fragment key={name}>
            <dt className="text-muted">{name}</dt>
            <dd className={`num truncate text-right ${tone}`}>{value}</dd>
          </Fragment>
        ))}
      </dl>
      {error && (
        <p role="alert" className="mt-4 text-sm text-danger">
          {error}. Check the source path or camera, then choose Start camera.
        </p>
      )}
    </Panel>
  );
}

export default memo(SystemStatus);