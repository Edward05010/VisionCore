import { memo } from "react";
import { Panel } from "./ui";

function DetectionList({ detections }) {
  // stable order (by object, then id) so rows don't jump around every frame
  const rows = [...detections].sort(
    (a, b) => a.label.localeCompare(b.label) || (a.id ?? 1e9) - (b.id ?? 1e9),
  );

  return (
    <Panel title="Detections" meta={detections.length}>
      {rows.length === 0 ? (
        <p className="text-sm text-muted">Nothing in view.</p>
      ) : (
        <div className="max-h-72 overflow-auto">
          <table className="w-full text-sm">
            <caption className="sr-only">Objects currently detected</caption>
            <thead className="text-left text-xs text-muted">
              <tr>
                <th scope="col" className="pb-2 font-medium">ID</th>
                <th scope="col" className="pb-2 font-medium">Object</th>
                <th scope="col" className="pb-2 text-right font-medium">Confidence</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((d, i) => {
                const pct = Math.round(d.confidence * 100);
                return (
                  <tr key={d.id ?? `new-${i}`}>
                    <td className="num py-2 pr-3 text-muted">{d.id ?? "–"}</td>
                    <td className="py-2 pr-3 text-ink">{d.label}</td>
                    <td className="py-2">
                      <div className="flex items-center justify-end gap-3">
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-16 overflow-hidden rounded-full bg-raised"
                        >
                          <span
                            className="block h-full rounded-full bg-signal"
                            style={{ width: `${pct}%` }}
                          />
                        </span>
                        <span className="num w-10 text-right text-ink">{pct}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
}

export default memo(DetectionList);