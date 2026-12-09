
"use client";

/* eslint-disable @next/next/no-img-element */

export default function Thumb({ src, name, className = "" }) {
  return (
    <div
      className={`grid h-full w-full place-items-center text-[26px] text-[var(--seller-primary)] ${className}`}
    >
      {src ? (
        <img
          src={src}
          alt={name || "Deal"}
          loading="lazy"
          className="block h-full w-full object-cover"
        />
      ) : (
        <span>🎁</span>
      )}
    </div>
  );
}
