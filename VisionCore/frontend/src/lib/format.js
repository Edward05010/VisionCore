/** Friendly name for a source. Hides credentials in stream URLs. */
export function shortSource(source) {
  const s = source == null ? "" : String(source);
  if (!s || s === "-") return "No source";
  if (/^\d+$/.test(s)) return "Webcam";
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) return s.replace(/\/\/[^@/]*@/, "//");
  return s.split(/[\\/]/).pop() || s;
}

export function clock(date) {
  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function ago(ms) {
  if (ms == null) return "never";
  const s = Math.max(0, Math.round(ms / 1000));
  return s < 2 ? "just now" : `${s}s ago`;
}