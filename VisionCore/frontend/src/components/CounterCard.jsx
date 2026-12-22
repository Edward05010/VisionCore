import { memo } from "react";

const TONES = {
  ink: "text-ink",
  ok: "text-ok",
  warn: "text-warn",
  signal: "text-signal",
};

function CounterCard({ label, value, tone = "ink", wide = false }) {
  return (
    <div
      className={`rounded-2xl border border-line bg-surface p-4 ${wide ? "col-span-2" : ""}`}
    >
      <p className="text-sm text-muted">{label}</p>
      <p className={`num mt-1 text-4xl font-semibold leading-none tracking-tight ${TONES[tone]}`}>
        <span key={value} className="tick inline-block">
          {value}
        </span>
      </p>
    </div>
  );
}

export default memo(CounterCard);