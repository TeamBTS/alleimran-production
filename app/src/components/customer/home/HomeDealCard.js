import { Percent, Crown, Flame, Sparkles } from "lucide-react";
import ItemChecks from "./ItemChecks";
import { formatPrice, discountOf, fallbackImg } from "./homeUtils";

// deal badges ke icons
const BADGE_ICONS = {
  "Best seller": Crown,
  "Hot deal": Flame,
  New: Sparkles,
};

export default function HomeDealCard({ deal, onView }) {
  const off = discountOf(deal);
  const BadgeIcon = BADGE_ICONS[deal.badge];
  return (
    <article className="group flex flex-col overflow-hidden rounded-[16px] border border-line bg-white shadow-[0_8px_20px_rgba(122,31,43,0.08)] transition-shadow hover:shadow-[0_14px_30px_rgba(122,31,43,0.16)] sm:rounded-[22px]">
      <div className="relative aspect-[4/3] overflow-hidden bg-line/40">
        <img
          src={deal.image}
          alt={deal.name}
          loading="lazy"
          className="size-full animate-[kenburns_7s_ease-in-out_infinite_alternate] object-cover transition-transform duration-500 group-hover:scale-110"
          onError={fallbackImg}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 animate-[shine_3.5s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/40 to-transparent"
        />
        {off > 0 && deal.old > 0 && (
          <span className="absolute top-0 left-0 inline-flex items-center gap-1 rounded-br-[12px] bg-burgundy px-2.5 py-1.5 text-[0.62rem] font-bold text-beige sm:px-3.5 sm:py-2 sm:text-[0.75rem]">
            <Percent className="size-3 sm:size-3.5" strokeWidth={2.5} />
            {off}% off
          </span>
        )}

        {/* price badge: image ke top right corner par */}
        <span className="absolute top-2 right-2 rounded-full bg-beige px-2.5 py-1 text-[0.7rem] font-bold text-burgundy shadow-[0_4px_12px_rgba(0,0,0,0.25)] sm:top-3 sm:right-3 sm:px-3.5 sm:py-1.5 sm:text-[0.9rem]">
          {formatPrice(deal.price)}
        </span>

        {deal.badge && (
          <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-md bg-beige px-2 py-1 text-[0.58rem] font-bold text-burgundy sm:text-[0.7rem]">
            {BadgeIcon && <BadgeIcon className="size-3 sm:size-3.5" strokeWidth={2.5} />}
            {deal.badge}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col px-3 pt-3 pb-3 sm:px-5 sm:pt-4 sm:pb-4">
        <h4 className="font-display text-[1.05rem] leading-[1.1] text-burgundy-dark sm:text-[1.5rem]">{deal.name}</h4>

        {/* sirf pehle 3 items */}
        <div className="mt-2 flex-1">
          <ItemChecks items={deal.items} limit={3} />
        </div>

        {/* button right corner par */}
        <div className="mt-3 flex justify-end sm:mt-4">
          <button
            type="button"
            onClick={onView}
            className="rounded-xl bg-burgundy px-4 py-2 text-[0.72rem] font-bold text-beige transition hover:bg-burgundy-dark active:scale-95 sm:px-5 sm:py-2.5 sm:text-sm"
          >
            View detail
          </button>
        </div>
      </div>
    </article>
  );
}
