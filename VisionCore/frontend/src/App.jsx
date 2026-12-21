import { useEffect, useState } from "react";

const API = "http://127.0.0.1:8000";

export default function App() {
  const [stats, setStats] = useState(null);
  const [online, setOnline] = useState(false);
  const [videoKey, setVideoKey] = useState(0);
  const [sourceInput, setSourceInput] = useState("");

  // ask the backend for fresh numbers twice a second
  useEffect(() => {
    let alive = true;
    const poll = async () => {
      try {
        const res = await fetch(`${API}/stats`);
        const data = await res.json();
        if (alive) {
          setStats(data);
          setOnline(true);
        }
      } catch {
        if (alive) setOnline(false);
      }
    };
    poll();
    const timer = setInterval(poll, 500);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, []);

  const control = async (action) => {
    try {
      await fetch(`${API}/${action}`, { method: "POST" });
      // reconnect the video stream after a restart
      if (action === "start") setTimeout(() => setVideoKey((k) => k + 1), 1500);
    } catch {
      /* backend offline, status badge already shows it */
    }
  };

  const changeSource = async (value) => {
    if (!value.trim()) return;
    try {
      await fetch(`${API}/source`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source: value }),
      });
      setTimeout(() => setVideoKey((k) => k + 1), 1500);
    } catch {
      /* backend offline, status badge already shows it */
    }
  };

  const running = stats?.running;

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 p-6">
      <header className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">VisionCore</h1>
          <p className="text-neutral-400 text-sm">Build once. See everything.</p>
        </div>
        <span
          className={`px-3 py-1 rounded-full text-sm ${
            !online
              ? "bg-red-900 text-red-200"
              : running
              ? "bg-green-900 text-green-200"
              : "bg-yellow-900 text-yellow-200"
          }`}
        >
          {!online ? "Backend offline" : running ? "Live" : "Stopped"}
        </span>
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* video */}
        <div className="lg:col-span-2 bg-neutral-900 rounded-xl overflow-hidden aspect-video flex items-center justify-center">
          {online && running ? (
            <img
              key={videoKey}
              src={`${API}/video`}
              alt="Live feed"
              className="w-full h-full object-contain"
            />
          ) : (
            <p className="text-neutral-500">
              {online ? "Camera stopped" : "Start the backend server"}
            </p>
          )}
        </div>

        {/* side panel */}
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-neutral-900 rounded-xl p-4">
              <p className="text-neutral-400 text-sm">IN</p>
              <p className="text-4xl font-bold text-green-400">{stats?.in ?? 0}</p>
            </div>
            <div className="bg-neutral-900 rounded-xl p-4">
              <p className="text-neutral-400 text-sm">OUT</p>
              <p className="text-4xl font-bold text-red-400">{stats?.out ?? 0}</p>
            </div>
          </div>

          <div className="bg-neutral-900 rounded-xl p-4 flex justify-between">
            <span className="text-neutral-400">FPS</span>
            <span className="font-mono">{stats?.fps ?? 0}</span>
          </div>

          <div className="bg-neutral-900 rounded-xl p-4 space-y-3">
            <p className="text-neutral-400 text-sm">
              Source:{" "}
              <span className="font-mono text-neutral-200">
                {stats?.source ?? "-"}
              </span>
            </p>
            <button
              onClick={() => changeSource("0")}
              className="w-full bg-neutral-800 hover:bg-neutral-700 rounded-lg py-2 text-sm"
            >
              Use webcam
            </button>
            <div className="flex gap-2">
              <input
                value={sourceInput}
                onChange={(e) => setSourceInput(e.target.value)}
                placeholder="Video file path or RTSP URL"
                className="flex-1 min-w-0 bg-neutral-800 rounded-lg px-3 py-2 text-sm outline-none"
              />
              <button
                onClick={() => changeSource(sourceInput)}
                className="bg-blue-700 hover:bg-blue-600 rounded-lg px-4 text-sm"
              >
                Use
              </button>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => control("start")}
              className="flex-1 bg-green-700 hover:bg-green-600 rounded-lg py-2 font-medium"
            >
              Start
            </button>
            <button
              onClick={() => control("stop")}
              className="flex-1 bg-red-700 hover:bg-red-600 rounded-lg py-2 font-medium"
            >
              Stop
            </button>
          </div>

          <div className="bg-neutral-900 rounded-xl p-4">
            <p className="text-neutral-400 text-sm mb-2">
              Detected now ({stats?.detections?.length ?? 0})
            </p>
            <ul className="space-y-1 max-h-48 overflow-auto text-sm font-mono">
              {(stats?.detections ?? []).map((d, i) => (
                <li key={i} className="flex justify-between">
                  <span>
                    {d.id !== null ? `#${d.id} ` : ""}
                    {d.label}
                  </span>
                  <span className="text-neutral-400">{d.confidence}</span>
                </li>
              ))}
            </ul>
          </div>

          {stats?.error && (
            <p className="text-red-400 text-sm">Error: {stats.error}</p>
          )}
        </div>
      </div>
    </div>
  );
}