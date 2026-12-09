import { Percent } from "lucide-react";
import Icon from "./Icon";
import ItemChecks from "./ItemChecks";
import { formatPrice, discountOf, fallbackImg } from "./homeUtils";

export default function DealModal({ deal, onClose, onAdd, loading = false }) {
  const off = discountOf(deal);
  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={deal.name}
    >
      <div onClick={onClose} className="absolute inset-0 bg-black/60" />

      <div className="relative flex max-h-[90vh] w-full animate-[rise-in_0.35s_ease-out_both] flex-col overflow-hidden rounded-t-[26px] bg-white shadow-2xl sm:max-w-lg sm:rounded-[26px] lg:max-h-none lg:max-w-4xl lg:flex-row">
        {/* image (desktop: left) */}
        <div className="relative aspect-[16/10] flex-none overflow-hidden bg-line/40 lg:aspect-auto lg:min-h-[420px] lg:w-1/2">
          <img
            src={deal.image}
            alt={deal.name}
            className="size-full object-cover lg:absolute lg:inset-0"
            onError={fallbackImg}
          />
          {off > 0 && deal.old > 0 && (
            <span className="absolute top-0 left-0 inline-flex items-center gap-1 rounded-br-[12px] bg-burgundy px-3.5 py-2 text-[0.75rem] font-bold text-beige">
              <Percent className="size-3.5" strokeWidth={2.5} />
              {off}% off
            </span>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute top-3 right-3 grid size-9 place-items-center rounded-xl bg-beige text-burgundy shadow-md transition hover:bg-white lg:hidden"
          >
            <Icon name="close" className="size-5" stroke={2.2} />
          </button>
        </div>

        {/* text (desktop: right) */}
        <div className="relative flex min-h-0 flex-1 flex-col lg:w-1/2">
          {/* desktop close button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute top-3 right-3 z-10 hidden size-9 place-items-center rounded-xl bg-beige text-burgundy shadow-md transition hover:bg-line lg:grid"
          >
            <Icon name="close" className="size-5" stroke={2.2} />
          </button>

          <div className="flex-1 overflow-y-auto px-5 pt-4 pb-3 sm:px-6 lg:overflow-visible lg:px-8 lg:pt-8">
            <h3 className="font-display text-[1.7rem] leading-[1.1] text-burgundy-dark lg:pr-10 lg:text-[2rem]">
              {deal.name}
            </h3>

            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-burgundy">
                {formatPrice(deal.price)}
              </span>
              {deal.old > 0 && (
                <span className="text-sm text-stone-400 line-through">
                  {formatPrice(deal.old)}
                </span>
              )}
            </div>

            {deal.description && (
              <p className="mt-3 text-[0.9rem] text-stone-600">
                {deal.description}
              </p>
            )}

            {deal.items.length > 0 && (
              <div className="mt-4">
                <p className="mb-2 text-[0.78rem] font-bold tracking-wide text-burgundy uppercase">
                  What&apos;s included
                </p>
                <ItemChecks items={deal.items} big />
              </div>
            )}
          </div>

          {/* add to order */}
          <div className="border-t border-line bg-white px-5 py-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => onAdd(deal)}
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-burgundy py-3.5 text-[0.95rem] font-bold text-beige shadow-[0_8px_20px_rgba(122,31,43,0.35)] transition hover:bg-burgundy-dark active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <span className="size-4 animate-spin rounded-full border-2 border-beige/40 border-t-beige" />
                  Adding...
                </>
              ) : (
                "Add to order"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
