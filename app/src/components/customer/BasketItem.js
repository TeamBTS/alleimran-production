import { formatPrice } from "../../helper/CustomerHelper";

const meta = "mt-0.5 text-[0.78rem] text-muted";

export default function BasketItem({ item, onQty, onRemove }) {
  return (
    <article className="flex gap-3.5 rounded-[20px] border border-line bg-white p-3 shadow-[0_6px_18px_rgba(122,31,43,0.07)]">
      <div className="size-24 flex-none overflow-hidden rounded-[14px] bg-line/40 sm:size-30">
        {item.image ? (
          <img
            src={item.image}
            alt={item.name}
            className="size-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        ) : (
          <div className="grid size-full place-items-center text-xs text-muted">
            No image
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <h3 className="font-display text-[1.3rem] leading-[1.15] font-normal text-burgundy-dark">
          {item.name}
        </h3>

        {item.description && <p className={meta}>{item.description}</p>}

        {item.serves && <p className={meta}>Includes: {item.serves}</p>}

        <div className="mt-auto flex items-end justify-between gap-2.5 pt-2.5">
          <div
            className="inline-flex items-center rounded-full border border-line bg-beige"
            role="group"
            aria-label={`Quantity of ${item.name}`}
          >
            <button
              className="size-[34px] rounded-full text-[1.2rem] text-burgundy hover:bg-line"
              onClick={() => onQty(item.id, item.qty - 1)}
              aria-label="Decrease quantity"
            >
              −
            </button>

            <span className="min-w-6 text-center text-[0.9rem] font-bold">
              {item.qty}
            </span>

            <button
              className="size-[34px] rounded-full text-[1.2rem] text-burgundy hover:bg-line"
              onClick={() => onQty(item.id, item.qty + 1)}
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>

          <div className="text-right">
            {item.original > item.price && (
              <span className="old">
                {formatPrice(item.original * item.qty)}
              </span>
            )}

            <strong className="font-display text-[1.25rem] font-normal text-burgundy-dark">
              {formatPrice(item.price * item.qty)}
            </strong>
          </div>
        </div>

        <button
          className="mt-2 self-start text-[0.78rem] font-semibold text-burgundy underline"
          onClick={() => onRemove(item.id)}
        >
          Remove
        </button>
      </div>
    </article>
  );
}
