"use client";

import { useContext } from "react";
import { formatPrice, discountOf } from "../../helper/CustomerHelper";
import AppContext from "../../../appcontext/AppContext";

// Styles for the "top" and "behind" cards (parent still passes className="top" / "behind")
const VARIANTS = {
  top: "z-[2] cursor-grab active:cursor-grabbing",
  behind:
    "z-[1] opacity-85 [transform:translate(16px,10px)_rotate(5deg)_scale(0.95)]",
};

// One swipe card: the deal photo with the details on a small overlay at the bottom.
export default function SwipeCard({
  deal,
  className = "",
  style,
  yes = 0,
  no = 0,
  ...handlers
}) {
  const { baseUrlForFile } = useContext(AppContext);

  const imageUrl = deal.image
    ? deal.image.startsWith("http")
      ? deal.image
      : `${baseUrlForFile}/${deal.image.replace(/^\/+/, "").replace(/^storage\//, "")}`
    : "";

  const variant = className.includes("behind")
    ? VARIANTS.behind
    : className.includes("top")
      ? VARIANTS.top
      : "";

  return (
    <article
      className={`absolute inset-0 touch-none overflow-hidden rounded-3xl bg-[#2c2321] text-white shadow-[0_22px_46px_rgba(0,0,0,0.45)] transition-transform duration-260 ease-[ease] will-change-transform select-none ${variant}`}
      style={style}
      {...handlers}
    >
      {imageUrl && (
        <img
          className="pointer-events-none absolute inset-0"
          src={imageUrl}
          alt={deal.name}
          draggable={false}
          onError={(e) => {
            console.log("Swipe image failed:", e.currentTarget.src);
          }}
        />
      )}

      <span className="absolute top-3.5 left-3.5 z-[1] rounded-full bg-orange px-3 py-1.5 text-[0.75rem] font-bold">
        {discountOf(deal)}% off
      </span>

      <span
        className="pointer-events-none absolute top-14 left-4 z-[3] -rotate-12 rounded-[10px] border-[3px] border-orange bg-white/92 px-3.5 py-1.5 text-[1.15rem] font-extrabold tracking-[0.08em] text-orange uppercase"
        style={{ opacity: yes }}
      >
        Reorder
      </span>

      <span
        className="pointer-events-none absolute top-14 right-4 z-[3] rotate-12 rounded-[10px] border-[3px] border-burgundy bg-white/92 px-3.5 py-1.5 text-[1.15rem] font-extrabold tracking-[0.08em] text-burgundy uppercase"
        style={{ opacity: no }}
      >
        Skip
      </span>

      <div className="absolute inset-x-0 bottom-0 z-[1] bg-[linear-gradient(to_top,rgba(41,37,36,0.94)_0%,rgba(41,37,36,0.78)_55%,rgba(41,37,36,0)_100%)] px-[18px] pt-16 pb-[18px]">
        <h3 className="font-display text-[1.6rem] leading-[1.1] font-normal">
          {deal.name}
        </h3>

        <p className="mt-1.5 flex items-baseline gap-2">
          <strong className="text-[1.2rem] text-golden">
            {formatPrice(deal.deal_price)}
          </strong>
          <s className="text-[0.78rem] text-white/70">
            {formatPrice(deal.original_price)}
          </s>
        </p>

        {deal.description && (
          <ul className="mt-2.5 flex list-none flex-wrap gap-1.5">
            <li className="rounded-full bg-white/18 px-2.5 py-[5px] text-[0.72rem]">
              {deal.description}
            </li>
          </ul>
        )}
      </div>
    </article>
  );
}
