import { memo } from "react";
import { API } from "../hooks/useVisionStats";
import { shortSource } from "../lib/format";
import { Button } from "./ui";

function Message({ title, action, children }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 text-center">
      <div>
        <p className="text-lg font-medium text-ink">{title}</p>
        <p className="mt-1 max-w-md text-sm text-muted">{children}</p>
      </div>
      {action}
    </div>
  );
}

function VideoPanel({ loading, online, running, videoKey, source, fps, onStart }) {
  const live = online && running;

  return (
    <section
      aria-label="Live video"
      className="relative aspect-video overflow-hidden rounded-2xl border border-line bg-surface"
    >
      {loading && (
        <div aria-hidden="true" className="absolute inset-0 bg-raised motion-safe:animate-pulse" />
      )}

      {!loading && !online && (
        <Message title="Can’t reach the backend">
          Start it with{" "}
          <code className="rounded bg-raised px-1.5 py-0.5 text-ink">uvicorn app.main:app</code> in
          the backend folder. This page reconnects on its own.
        </Message>
      )}

      {!loading && online && !running && (
        <Message
          title="The camera is off"
          action={
            <Button variant="primary" onClick={onStart}>
              Start camera
            </Button>
          }
        >
          Start it to see live detections.
        </Message>
      )}

      {live && (
        <>
          <img
            key={videoKey}
            src={`${API}/video`}
            alt="Live camera feed with detection boxes"
            className="absolute inset-0 h-full w-full object-contain"
          />
          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-3">
            <span className="max-w-[70%] truncate rounded-md bg-page/70 px-2.5 py-1 text-xs text-ink backdrop-blur-sm">
              {shortSource(source)}
            </span>
            <span className="num rounded-md bg-page/70 px-2.5 py-1 text-xs text-ink backdrop-blur-sm">
              {fps} fps
            </span>
          </div>
        </>
      )}
    </section>
  );
}

export default memo(VideoPanel);