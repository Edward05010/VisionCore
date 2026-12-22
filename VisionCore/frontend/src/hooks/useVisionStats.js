import { useCallback, useEffect, useRef, useState } from "react";
import { shortSource } from "../lib/format";

export const API = "http://127.0.0.1:8000";

const POLL_MS = 500;
const MAX_EVENTS = 50;
const RELOAD_VIDEO_MS = 1500;

/**
 * Polls the backend and exposes its real state.
 * Events are derived in the browser by comparing consecutive /stats
 * responses, so they only last for this session.
 */
export function useVisionStats() {
  const [stats, setStats] = useState(null);
  const [online, setOnline] = useState(false);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(null);
  const [videoKey, setVideoKey] = useState(0);
  const [events, setEvents] = useState([]);

  const last = useRef({ online: null, stats: null });
  const nextId = useRef(1);

  const pushEvent = useCallback((kind, text) => {
    const entry = { id: nextId.current++, kind, text, at: new Date() };
    setEvents((list) => [entry, ...list].slice(0, MAX_EVENTS));
  }, []);

  useEffect(() => {
    let alive = true;

    const apply = (data) => {
      const prev = last.current;
      const ok = data !== null;

      if (ok !== prev.online) {
        if (ok) {
          pushEvent("ok", prev.online === null ? "Connected to backend" : "Connection restored");
        } else {
          pushEvent("error", prev.online === null ? "Backend is not reachable" : "Connection lost");
        }
      }

      if (ok) {
        const before = prev.stats;
        if (before) {
          if (data.running !== before.running) {
            pushEvent(data.running ? "ok" : "info", data.running ? "Pipeline started" : "Pipeline stopped");
          }
          if (data.source !== before.source) {
            pushEvent("info", `Source changed to ${shortSource(data.source)}`);
          }
          if (data.in > before.in) pushEvent("in", `IN +${data.in - before.in} (total ${data.in})`);
          if (data.out > before.out) pushEvent("out", `OUT +${data.out - before.out} (total ${data.out})`);
          if (data.error && data.error !== before.error) pushEvent("error", data.error);
        } else if (data.error) {
          pushEvent("error", data.error);
        }
        prev.stats = data;
        setStats(data);
        setLastUpdate(Date.now());
      }

      prev.online = ok;
      setOnline(ok);
      setLoading(false);
    };

    const poll = async () => {
      if (document.visibilityState === "hidden") return; // save work in background tabs
      try {
        const res = await fetch(`${API}/stats`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (alive) apply(data);
      } catch {
        if (alive) apply(null);
      }
    };

    poll();
    const timer = setInterval(poll, POLL_MS);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, [pushEvent]);

  const reloadVideo = useCallback(() => {
    setTimeout(() => setVideoKey((k) => k + 1), RELOAD_VIDEO_MS);
  }, []);

  /** action: "start" or "stop" */
  const control = useCallback(
    async (action) => {
      try {
        await fetch(`${API}/${action}`, { method: "POST" });
        if (action === "start") reloadVideo();
      } catch {
        pushEvent("error", `Couldn’t send “${action}” to the backend`);
      }
    },
    [pushEvent, reloadVideo],
  );

  const changeSource = useCallback(
    async (value) => {
      const source = String(value).trim();
      if (!source) return;
      try {
        await fetch(`${API}/source`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ source }),
        });
        reloadVideo();
      } catch {
        pushEvent("error", "Couldn’t change the source: backend not reachable");
      }
    },
    [pushEvent, reloadVideo],
  );

  const clearEvents = useCallback(() => setEvents([]), []);

  return { stats, online, loading, lastUpdate, events, videoKey, control, changeSource, clearEvents };
}