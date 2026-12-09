"use client";
import { useState } from "react";

export default function ReadMore({ text, limit = 90 }) {
  const [open, setOpen] = useState(false);

  if (!text)
    return (
      <span className="text-[13px] text-[var(--seller-muted)]">
        No description added.
      </span>
    );

  const long = text.length > limit;

  return (
    <div>
      <p
        className={`whitespace-pre-line break-words text-[13px] leading-normal text-[var(--seller-muted)] ${
          open || !long ? "" : "line-clamp-3"
        }`}
      >
        {text}
      </p>
      {long && (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="mt-1.5 cursor-pointer text-xs font-bold text-[var(--seller-primary)] hover:text-[var(--seller-orange)]"
        >
          {open ? "Show less ▲" : "Read more ▼"}
        </button>
      )}
    </div>
  );
}