"use client";

import { useContext } from "react";
import { formatPrice, discountOf } from "../../helper/CustomerHelper";
import { AppContext } from "../../../appcontext/AppContext";

export default function DealCard({ deal, onOpen }) {
  const { baseUrlForFile } = useContext(AppContext);

  const image = deal.image
    ? deal.image.startsWith("http")
      ? deal.image
      : `${baseUrlForFile}/${deal.image.replace(/^\/+/, "")}`
    : "";
  const discount = discountOf(deal);

  return (
    <article className="group flex flex-col overflow-hidden rounded-[16px] border border-line bg-white shadow-[0_8px_24px_rgba(122,31,43,0.08)] sm:rounded-[22px]">
      {/* Image: mobile pe chhoti (aspect 4/3), bari screen pe 16/10 */}
      <div className="relative aspect-[4/3] overflow-hidden bg-line/40 sm:aspect-[16/10]">
        {image && (
          <img
            src={image}
            alt={deal.name}
            loading="lazy"
            className="size-full animate-[kenburns_6s_ease-in-out_infinite_alternate] object-cover transition-transform duration-500 group-hover:scale-110"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        )}

        {/* Shine sweep effect (hamesha chalta rahe ga) */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 animate-[shine_3.5s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/40 to-transparent"
        />

        {discount > 0 && (
          <span className="absolute top-0 left-0 rounded-br-[12px] bg-orange px-2.5 py-1.5 text-[0.65rem] font-bold text-white sm:rounded-br-[14px] sm:px-3.5 sm:py-2 sm:text-[0.75rem]">
            {discount}% off
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col px-3 pt-3 pb-3.5 sm:px-5 sm:pt-[18px] sm:pb-5">
        {deal.tag && (
          <p className="text-[0.65rem] font-bold tracking-[0.08em] text-burgundy uppercase sm:text-[0.75rem]">
            {deal.tag}
          </p>
        )}

        <h3 className="mt-1.5 mb-1.5 font-display text-[1.1rem] leading-[1.1] font-normal text-burgundy-dark sm:mt-2.5 sm:mb-2 sm:text-[1.7rem]">
          {deal.name}
        </h3>

        <div className="mt-auto flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between sm:gap-3">
          <span className="price block">{formatPrice(deal.price)}</span>


          {onOpen && (
            <button
              className="btn px-3 py-2 text-[0.72rem] font-bold whitespace-nowrap sm:px-[22px] sm:py-3 sm:text-[0.82rem]"
              onClick={() => onOpen(deal)}
            >
              View details →
            </button>
          )}
        </div>
      </div>
    </article>
  );
}