"use client";

import { useEffect, useContext } from "react";
import { formatPrice, discountOf } from "../../helper/CustomerHelper";
import AppContext from "../../../appcontext/AppContext";

// items: array, JSON string, ya comma / new line / | / " + " separated string
function parseItems(value) {
  if (Array.isArray(value)) {
    return value
      .map((x) => (typeof x === "object" && x ? (x.name ?? "") : String(x)))
      .map((s) => s.trim())
      .filter(Boolean);
  }
  if (typeof value === "string") {
    const t = value.trim();
    if (!t) return [];
    if (t.startsWith("[")) {
      try {
        const arr = JSON.parse(t);
        if (Array.isArray(arr)) return parseItems(arr);
      } catch {}
    }
    return t
      .split(/\r?\n|,|\||\s\+\s/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

export default function DealModal({ deal, onClose, onAdd }) {
  const { baseUrlForFile } = useContext(AppContext);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const imageUrl = deal.image
    ? deal.image.startsWith("http")
      ? deal.image
      : `${baseUrlForFile}/${deal.image
          .replace(/^\/+/, "")
          .replace(/^storage\//, "")}`
    : "";

  const items = parseItems(deal.items);
  const discount = discountOf(deal);
  const saving =
    Number(deal.original_price || 0) - Number(deal.deal_price || 0);

  return (
    <div
      className="fixed inset-0 z-[60] flex animate-fade items-center justify-center bg-ink/60 p-4 md:p-6"
      onClick={onClose}
    >
      <div
        className="relative max-h-[calc(100dvh-32px)] w-full max-w-[420px] animate-pop overflow-auto rounded-[26px] bg-beige md:grid md:max-w-[920px] md:grid-cols-2"
        role="dialog"
        aria-modal="true"
        aria-label={deal.name || "Deal details"}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="absolute top-3 right-3 z-[2] size-[38px] rounded-full bg-white text-[1.3rem] leading-none shadow-[0_2px_8px_rgba(0,0,0,0.2)]"
          onClick={onClose}
          aria-label="Close"
        >
          ×
        </button>

        <div className="relative h-[210px] bg-line/40 after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-[35%] after:bg-linear-to-b after:from-transparent after:to-ink/55 after:content-[''] md:h-full md:min-h-[500px]">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={deal.name}
              className="block size-full object-cover"
            />
          ) : (
            <div className="grid size-full place-items-center text-5xl">🍽️</div>
          )}

          {discount > 0 && (
            <small className="absolute bottom-3.5 left-[18px] z-[1] text-[0.74rem] font-bold tracking-[0.08em] text-white uppercase">
              {discount}% off today
            </small>
          )}
        </div>

        <div className="px-5 pt-5 pb-[22px] md:flex md:flex-col md:justify-center md:px-9 md:py-10">
          <span className="block text-[0.72rem] font-bold tracking-widest text-orange uppercase">
            Today&apos;s deal
          </span>

          <h2 className="mt-2 mb-3 font-display text-[1.9rem] leading-[1.05] font-normal text-burgundy-dark md:text-[2.2rem]">
            {deal.name}
          </h2>

          {/* <p className="text-[0.9rem] leading-[1.6] break-words whitespace-pre-line text-muted">
            {deal.description || "No description available."}
          </p> */}

          {items.length > 0 && (
            <ul className="my-[18px] grid list-none gap-3 border-y border-line py-4 text-[0.93rem]">
              {items.map((item, i) => (
                <li
                  key={i}
                  className="flex items-center gap-3 before:grid before:size-6 before:flex-none before:place-items-center before:rounded-full before:bg-orange before:text-[0.78rem] before:font-bold before:text-white before:content-['✓']"
                >
                  {item}
                </li>
              ))}
            </ul>
          )}

          <div className="flex items-center justify-between gap-3">
            <div>
              {/* <span className="old">{formatPrice(deal.original_price)}</span> */}
              <span className="price block text-[1.8rem] leading-[1.1] md:text-[2rem]">
                {formatPrice(deal.price)}
              </span>
              {saving > 0 && (
                <small className="mt-1 block text-[0.75rem] text-muted">
                  You save {formatPrice(saving)}
                </small>
              )}
            </div>

            <button
              className="btn btn-orange px-5 py-3.5 text-[0.9rem] font-bold whitespace-nowrap shadow-[0_8px_18px_rgba(242,140,40,0.35)] transition active:scale-[0.97] md:px-[26px] md:py-4 md:text-[0.95rem]"
              onClick={() => onAdd(deal)}
            >
              + Add to order
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
