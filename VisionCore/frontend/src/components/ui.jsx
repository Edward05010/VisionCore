import { useId, useState } from "react";

const BUTTON_BASE =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-40";

const BUTTON_VARIANTS = {
  primary: "bg-signal text-page enabled:hover:bg-signal-hover",
  secondary:
    "border border-line-strong bg-raised text-ink enabled:hover:bg-raised-hover aria-pressed:border-signal aria-pressed:text-signal",
  ghost: "text-muted enabled:hover:bg-raised enabled:hover:text-ink",
};

/** One place for button styling: pick a variant, don't override classes. */
export function Button({ variant = "secondary", className = "", type = "button", ...props }) {
  return (
    <button
      type={type}
      className={`${BUTTON_BASE} ${BUTTON_VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}

/** A titled surface. With `collapsible`, it starts closed on small screens. */
export function Panel({ title, meta, action, collapsible = false, children }) {
  const [open, setOpen] = useState(
    () => !collapsible || window.matchMedia("(min-width: 1024px)").matches,
  );
  const bodyId = useId();

  const label = (
    <>
      {title}
      {meta !== undefined && <span className="num ml-2 text-muted">{meta}</span>}
    </>
  );

  return (
    <section className="rounded-2xl border border-line bg-surface">
      <div className="flex min-h-12 items-center justify-between gap-3 px-4 sm:px-6">
        <h2 className="flex-1 text-sm font-medium text-ink">
          {collapsible ? (
            <button
              type="button"
              aria-expanded={open}
              aria-controls={bodyId}
              onClick={() => setOpen((o) => !o)}
              className="flex min-h-11 w-full items-center gap-2 rounded-md text-left"
            >
              <span>{label}</span>
              <svg
                viewBox="0 0 16 16"
                aria-hidden="true"
                className={`h-4 w-4 text-muted transition-transform duration-150 ${open ? "rotate-180" : ""}`}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 6l4 4 4-4" />
              </svg>
            </button>
          ) : (
            label
          )}
        </h2>
        {action}
      </div>
      {open && (
        <div id={bodyId} className="border-t border-line px-4 py-4 sm:px-6">
          {children}
        </div>
      )}
    </section>
  );
}