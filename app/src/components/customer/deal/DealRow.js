import { Star, Eye } from "lucide-react";
import ItemChecks from "../home/ItemChecks";
import { formatPrice, fallbackImg } from "../home/homeUtils";

export default function DealRow({ deal, onView }) {
  const items = Array.isArray(deal.items)
    ? deal.items
    : typeof deal.items === "string"
      ? deal.items
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean)
      : [];

  return (
    <article className="group flex animate-[rise-in_0.5s_ease-out_both] gap-3 rounded-[16px] border border-line bg-white p-2.5 shadow-[0_8px_20px_rgba(122,31,43,0.08)] transition-shadow hover:shadow-[0_14px_30px_rgba(122,31,43,0.16)] sm:gap-4 sm:rounded-[22px] sm:p-3">
      {/* IMAGE */}
      <div className="relative size-[116px] flex-none overflow-hidden rounded-xl bg-line/40 sm:size-[170px] sm:rounded-2xl">
        <div className="size-full transition-transform duration-500 ease-out group-hover:scale-110">
          <img
            src={deal.image}
            alt={deal.name || "Deal"}
            loading="lazy"
            className="size-full animate-[kenburns_7s_ease-in-out_infinite_alternate] object-cover"
            onError={fallbackImg}
          />
        </div>
      </div>

      {/* DETAILS */}
      <div className="flex min-w-0 flex-1 flex-col py-0.5">
        <div className="flex items-start justify-between gap-2">
          <h4 className="font-display text-[1.05rem] leading-[1.1] text-burgundy-dark sm:text-[1.4rem]">
            {deal.name}
          </h4>
        </div>

        <div className="mt-2">
          <ItemChecks items={items} limit={2} />
        </div>

        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <span className="text-[1rem] font-bold text-burgundy sm:text-[1.25rem]">
            {formatPrice(deal.price)}
          </span>

          <button
            type="button"
            onClick={onView}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-burgundy px-4 py-2.5 text-[0.75rem] font-bold text-beige shadow-[0_6px_16px_rgba(122,31,43,0.3)] transition hover:bg-burgundy-dark active:scale-95 sm:text-[0.85rem]"
          >
            <Eye className="size-4" strokeWidth={2.2} />
            View detail
          </button>
        </div>
      </div>
    </article>
  );
}
