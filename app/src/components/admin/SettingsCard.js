"use client";
import { useEffect, useId, useRef, useState } from "react";

// Line icons used on the Settings page (24 x 24 grid)
const ICONS = {
  user: "M20 21v-1a5 5 0 00-5-5H9a5 5 0 00-5 5v1M12 11a4 4 0 100-8 4 4 0 000 8z",
  wallet:
    "M3 7h15a2 2 0 012 2v10a1 1 0 01-1 1H5a2 2 0 01-2-2V7zm0 0V6a2 2 0 012-2h11M16 14h.01",
  bank: "M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 21h18",
  lock: "M6 11h12v9H6zM8 11V8a4 4 0 118 0v3",
  history: "M3 12a9 9 0 109-9 9 9 0 00-6.4 2.6L3 8M3 3v5h5M12 7v5l3 2",
  pencil: "M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4",
  logout: "M9 21H5V3h4M16 17l5-5-5-5M21 12H9",
  alert:
    "M12 9v4M12 17h.01M10.3 3.9L2.4 17.5a2 2 0 001.7 3h15.8a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z",
};

// The stroke look is set here once. A parent or a className can still change colour and size.
export function Icon({ name, className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d={ICONS[name]} />
    </svg>
  );
}

// Full class names are written out (not joined), so Tailwind can find each one.
// Only one font size is used per value, so the classes never fight each other.
const VALUE = {
  default: "text-[0.94rem] font-semibold",
  big: "text-[1.88rem] leading-[1.1] font-semibold text-burgundy-dark",
  mono: "text-[0.94rem] font-semibold tracking-[0.03em] tabular-nums",
  long: "text-[0.9rem] leading-[1.6] font-medium",
};

// A grid of "label / value" pairs. An empty value shows a dash (and "Not added yet" for screen readers).
// cols={2} keeps exactly two columns, otherwise the columns fit the width.
// Use `wide` for a full row, and style "big" | "mono" | "long" for the value.
export function Details({ items, cols }) {
  return (
    <dl
      className={`grid gap-x-6 ${
        cols === 2
          ? "grid-cols-2 gap-y-[22px]"
          : "grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-y-5"
      }`}
    >
      {items.map((i) => (
        <div key={i.label} className={`min-w-0 ${i.wide ? "col-span-full" : ""}`}>
          <dt className="text-[0.69rem] font-semibold tracking-[0.08em] text-muted uppercase">
            {i.label}
          </dt>
          <dd className={`mt-1.5 [overflow-wrap:anywhere] ${VALUE[i.style] ?? VALUE.default}`}>
            {i.value || (
              <>
                <span aria-hidden="true">—</span>
                <span className="sr-only">Not added yet</span>
              </>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

// Save / Cancel row at the bottom of every edit form
export function FormFoot({
  onCancel,
  saveLabel = "Save changes",
  disabled,
  dirty,
}) {
  return (
    <div className="flex items-center gap-3.5 pt-1">
      <button
        type="submit"
        className="btn px-[26px] py-3 text-[0.875rem] disabled:cursor-not-allowed disabled:opacity-45"
        disabled={disabled}
      >
        {saveLabel}
      </button>
      <button
        type="button"
        className="rounded-full px-3 py-2 text-[0.875rem] font-semibold text-burgundy underline"
        onClick={onCancel}
      >
        Cancel
      </button>
      {dirty && <span className="text-[0.8rem] text-muted">Unsaved changes</span>}
    </div>
  );
}

// White card with an icon, a title and an Edit button.
// `lead` always shows at the top (the profile picture and name). Under it, `view` shows normally and
// `form` (a function that gets close()) replaces it while editing. Cancel closes the form, so unsaved
// typing is dropped. Focus moves into the form, then back to the Edit button.
export default function SettingsCard({
  icon,
  title,
  subtitle,
  editLabel = "Edit",
  editName,
  lead,
  view,
  form,
  children,
}) {
  const id = useId();
  const [editing, setEditing] = useState(false);
  const bodyRef = useRef(null);
  const editRef = useRef(null);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (editing)
      bodyRef.current?.querySelector("input,select,textarea")?.focus();
    else editRef.current?.focus();
  }, [editing]);

  const content = editing && form ? form(() => setEditing(false)) : view;

  return (
    <section
      className="min-w-0 rounded-[22px] border border-line bg-white font-body shadow-[0_8px_24px_rgba(122,31,43,0.07)]"
      aria-labelledby={id}
    >
      <header className="flex flex-wrap items-center gap-x-3.5 gap-y-3 px-6 pt-[22px]">
        <span
          className="grid size-11 flex-none place-items-center rounded-xl bg-[#FDF0E0]"
          aria-hidden="true"
        >
          <Icon name={icon} className="size-[22px] stroke-orange" />
        </span>
        <div className="min-w-0 flex-[1_1_140px]">
          <h2
            id={id}
            className="text-[1.19rem] leading-[1.25] font-semibold text-burgundy"
          >
            {title}
          </h2>
          {subtitle && (
            <p className="mt-0.5 text-[0.78rem] text-muted">{subtitle}</p>
          )}
        </div>
        {form && !editing && (
          <button
            ref={editRef}
            type="button"
            aria-label={editName}
            onClick={() => setEditing(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-orange bg-white px-[18px] py-2.5 text-[0.875rem] font-semibold text-[#B8620A] transition-colors duration-200 hover:bg-[#FDF0E0]"
          >
            <Icon name="pencil" className="size-4" />
            {editLabel}
          </button>
        )}
      </header>
      <div ref={bodyRef} className="px-6 pt-[22px] pb-[26px]">
        {lead}
        {lead ? (
          <div className="mt-6 border-t border-line pt-6">{content}</div>
        ) : (
          content
        )}
        {children}
      </div>
    </section>
  );
}