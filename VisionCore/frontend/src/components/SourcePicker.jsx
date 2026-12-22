import { memo, useState } from "react";
import { shortSource } from "../lib/format";
import { Button, Panel } from "./ui";

function SourcePicker({ source, online, onSelect }) {
  const [value, setValue] = useState("");
  const isWebcam = /^\d+$/.test(String(source ?? ""));
  const canSubmit = online && value.trim().length > 0;
  const submit = () => {
    if (canSubmit) onSelect(value);
  };

  return (
    <Panel title="Source">
      <div className="space-y-4">
        <Button
          variant="secondary"
          className="w-full"
          aria-pressed={isWebcam}
          disabled={!online}
          onClick={() => onSelect("0")}
        >
          Webcam
        </Button>

        <div>
          <label htmlFor="source-input" className="text-sm text-ink">
            Video file or stream
          </label>
          <div className="mt-2 flex gap-2">
            <input
              id="source-input"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submit()}
              placeholder="C:\Videos\walk.mp4 or rtsp://…"
              autoComplete="off"
              spellCheck={false}
              className="min-h-11 min-w-0 flex-1 rounded-lg border border-line-strong bg-page px-3 text-sm text-ink placeholder:text-muted"
            />
            <Button variant="secondary" onClick={submit} disabled={!canSubmit}>
              Use
            </Button>
          </div>
          <p className="mt-2 text-xs text-muted">
            Paste a file path or an rtsp:// address, then press Enter.
          </p>
        </div>

        <p className="text-sm text-muted">
          Now watching <span className="text-ink">{shortSource(source)}</span>
        </p>
      </div>
    </Panel>
  );
}

export default memo(SourcePicker);