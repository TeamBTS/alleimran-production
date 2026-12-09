"use client";
import { useEffect } from "react";

// Reusable centered dialog.
// `image`  -> picture header with check badge
// `rows`   -> [{ label, value }] details list
// `note`   -> small text under the rows
export default function Dialog({
  onClose,
  image,
  title,
  subtitle,
  rows,
  note,
  children,
  actions,
}) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-80 grid animate-fade place-items-center bg-ink/[.62] p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-[440px] animate-rise overflow-auto rounded-[26px] bg-beige shadow-[0_20px_50px_rgba(0,0,0,0.3)]"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        {image && (
          <div className="relative h-[150px] after:absolute after:inset-0 after:content-[''] after:bg-[linear-gradient(rgba(41,37,36,0.1),rgba(122,31,43,0.55))]">
            <img src={image} alt="" />
            <span
              className="absolute -bottom-[26px] left-1/2 z-[1] grid h-[54px] w-[54px] -translate-x-1/2 place-items-center rounded-full border-4 border-beige bg-orange text-2xl font-bold text-white"
              aria-hidden="true"
            >
              ✓
            </span>
          </div>
        )}
        <div
          className={`px-6 pb-[22px] text-center ${image ? "pt-[38px]" : "pt-[26px]"}`}
        >
          <h2 className="font-display text-[1.8rem] font-normal leading-[1.1] text-burgundy-dark">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-1.5 text-[0.88rem] font-bold uppercase tracking-[0.06em] text-orange">
              {subtitle}
            </p>
          )}

          {rows?.length > 0 && (
            <dl className="mt-4 divide-y divide-ink/10 rounded-2xl bg-white/60 px-4 text-left">
              {rows.map(({ label, value }) => (
                <div
                  key={label}
                  className="flex items-baseline justify-between gap-4 py-2.5"
                >
                  <dt className="shrink-0 text-[0.78rem] font-bold uppercase tracking-[0.05em] text-ink/60">
                    {label}
                  </dt>
                  <dd className="min-w-0 break-words text-right text-[0.95rem] font-semibold text-ink">
                    {value || "—"}
                  </dd>
                </div>
              ))}
            </dl>
          )}

          {note && <p className="mt-3 text-[0.85rem] text-ink/70">{note}</p>}

          {children}

          <div className="mt-[18px] grid gap-2.5">{actions}</div>
        </div>
      </div>
    </div>
  );
}
