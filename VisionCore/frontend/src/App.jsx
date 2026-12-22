import { useCallback } from "react";
import { useVisionStats } from "./hooks/useVisionStats";
import StatusPill from "./components/StatusPill";
import VideoPanel from "./components/VideoPanel";
import CounterCard from "./components/CounterCard";
import ControlBar from "./components/ControlBar";
import SourcePicker from "./components/SourcePicker";
import DetectionList from "./components/DetectionList";
import EventLog from "./components/EventLog";
import SystemStatus from "./components/SystemStatus";

const NO_DETECTIONS = [];

function Logo() {
  return (
    <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden="true">
      <rect width="32" height="32" rx="8" className="fill-signal" />
      <circle cx="16" cy="16" r="8.5" fill="none" strokeWidth="2.5" className="stroke-page" />
      <circle cx="16" cy="16" r="3.2" className="fill-page" />
    </svg>
  );
}

export default function App() {
  const { stats, online, loading, lastUpdate, events, videoKey, control, changeSource, clearEvents } =
    useVisionStats();

  const running = Boolean(stats?.running);
  const detections = stats?.detections ?? NO_DETECTIONS;
  const people = detections.filter((d) => d.label === "person").length;
  // in_zone only exists when the backend has the zone module
  const hasZone = typeof stats?.in_zone === "number";

  const start = useCallback(() => control("start"), [control]);
  const stop = useCallback(() => control("stop"), [control]);

  return (
    <div className="min-h-screen bg-page pb-24 text-ink lg:pb-0">
      <a
        href="#live"
        className="sr-only rounded-lg bg-signal px-4 py-2 font-medium text-page focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-30"
      >
        Skip to live video
      </a>

      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Logo />
            <h1 className="text-base font-semibold tracking-tight">VisionCore</h1>
            <span className="hidden text-sm text-muted sm:inline">Build once. See everything.</span>
          </div>
          <StatusPill online={online} running={running} />
        </div>
      </header>

      <main className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-6 lg:py-6">
        {/* left column on desktop; on phones the children are ordered individually */}
        <div className="contents lg:flex lg:min-w-0 lg:flex-col lg:gap-6">
          <div id="live" tabIndex={-1} className="max-lg:order-1">
            <VideoPanel
              loading={loading}
              online={online}
              running={running}
              videoKey={videoKey}
              source={stats?.source}
              fps={stats?.fps ?? 0}
              onStart={start}
            />
          </div>

          <div className="contents lg:grid lg:grid-cols-2 lg:items-start lg:gap-6">
            <div className="max-lg:order-4">
              <DetectionList detections={detections} />
            </div>
            <div className="max-lg:order-5">
              <EventLog events={events} onClear={clearEvents} />
            </div>
          </div>
        </div>

        {/* right column on desktop */}
        <div className="contents lg:flex lg:flex-col lg:gap-6">
          <div role="group" aria-label="Counts" className="grid grid-cols-2 gap-4 max-lg:order-2">
            <CounterCard label="In" value={stats?.in ?? 0} tone="ok" />
            <CounterCard label="Out" value={stats?.out ?? 0} tone="warn" />
            <CounterCard
              label="People in frame"
              value={people}
              tone="signal"
              wide={!hasZone}
            />
            {hasZone && <CounterCard label="In zone" value={stats.in_zone} />}
          </div>

          <ControlBar online={online} running={running} onStart={start} onStop={stop} />

          <div className="max-lg:order-3">
            <SourcePicker source={stats?.source} online={online} onSelect={changeSource} />
          </div>

          <div className="max-lg:order-6">
            <SystemStatus
              online={online}
              running={running}
              source={stats?.source}
              fps={stats?.fps}
              lastUpdate={lastUpdate}
              error={stats?.error}
            />
          </div>
        </div>
      </main>
    </div>
  );
}