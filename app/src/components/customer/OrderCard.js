"use client";
import { formatPrice } from "../../helper/CustomerHelper";

const STEPS = ["Pending", "Preparing", "Served", "Completed"];

// One style per step: Pending, Preparing, Served, Completed
const PILL_STYLES = [
  "bg-golden text-burgundy-dark",
  "bg-orange text-white",
  "bg-white text-burgundy",
  "bg-green-700 text-white",
];

const TRACK_STYLES = {
  done: "text-burgundy before:bg-burgundy after:bg-burgundy",
  now: "text-orange before:bg-orange before:shadow-[0_0_0_5px_rgba(242,140,40,0.25)] after:bg-burgundy",
  todo: "text-muted before:bg-line after:bg-line",
};

// Cashback: order total ka 20%, aur us ka 10% (yani total ka 2%)
const CASHBACK_BASE_PERCENT = 20;
const CASHBACK_PERCENT = 10;
const cashbackOf = (total) =>
  Math.round(
    ((Number(total) || 0) * CASHBACK_BASE_PERCENT * CASHBACK_PERCENT) / 100,
  ) / 100;

export default function OrderCard({
  order,
  step,
  onReorder,
  showCashback = true,
}) {
  // Order completed hone tak customer ko restaurant mein pay karna hai
  const active = order.status !== "completed";

  // Cashback line sirf completed order par, aur sirf customer ko (seller ko nahi)
  const cashback =
    showCashback && order.status === "completed" ? cashbackOf(order.total) : 0;

  const currentStep =
    {
      pending: 0,
      preparing: 1,
      served: 2,
      completed: 3,
    }[String(order.status || "pending").toLowerCase()] ?? 0;

  const saved = (order.items || []).reduce(
    (s, i) => s + ((i.original || 0) - (i.price || 0)) * (i.qty || 0),
    0,
  );

  const when =
    order.placedLabel ??
    new Date(order.placedAt).toLocaleString("en-PK", {
      day: "numeric",
      month: "short",
      hour: "numeric",
      minute: "2-digit",
    });

  return (
    <article className="relative overflow-hidden rounded-3xl border border-line bg-white shadow-[0_10px_28px_rgba(122,31,43,0.1)]">
      <header
        className={`flex items-start justify-between gap-3 bg-[linear-gradient(135deg,var(--burgundy),var(--burgundy-dark))] px-[18px] py-4 text-white ${
          active ? "border-b-4 border-golden" : ""
        }`}
      >
        <div>
          <h3 className="font-display text-[1.55rem] leading-[1.1] font-normal">
            Order #{order.number}
          </h3>

          <p className="mt-[3px] text-[0.78rem] opacity-85">
            {when}
            {order.table ? ` · Table ${order.table}` : ""}
          </p>
        </div>

        <span
          className={`rounded-full px-3 py-1.5 text-[0.7rem] font-bold tracking-[0.07em] whitespace-nowrap uppercase ${PILL_STYLES[currentStep]}`}
        >
          {STEPS[currentStep]}
        </span>
      </header>

      <ol className="flex px-[18px] pt-5 pb-1" aria-label="Order progress">
        {STEPS.map((label, i) => {
          // Last step (Completed) par pohanch kar saare steps done dikhte hain
          const state =
            i < currentStep || currentStep === STEPS.length - 1
              ? "done"
              : i === currentStep
                ? "now"
                : "todo";
          return (
            <li
              key={label}
              className={`relative flex-1 text-center text-[0.72rem] font-semibold before:relative before:z-[1] before:mx-auto before:mb-1.5 before:block before:h-3.5 before:w-3.5 before:rounded-full before:content-[''] after:absolute after:top-1.5 after:-left-1/2 after:h-0.5 after:w-full after:content-[''] first:after:hidden ${TRACK_STYLES[state]}`}
            >
              {label}
            </li>
          );
        })}
      </ol>

      <ul className="grid gap-3 px-[18px] py-4">
        {(order.items || []).map((i) => (
          <li key={i.id} className="flex items-center gap-3">
            <div className="relative h-[54px] w-[54px] flex-none">
              <img src={i.image} alt={i.name} className="rounded-[14px]" />
              <span className="absolute -right-1.5 -bottom-1.5 min-w-6 rounded-full border-2 border-white bg-burgundy px-1.5 py-0.5 text-center text-[0.68rem] font-bold text-white">
                {i.qty}×
              </span>
            </div>

            <span className="min-w-0 flex-1 font-display text-[1.08rem] leading-[1.2] text-burgundy-dark">
              {i.name}
              <small className="mt-0.5 block font-body text-[0.72rem] text-muted">
                {i.serves ? `Serves ${i.serves}` : ""}
              </small>
            </span>

            {/* <strong className="text-[0.9rem] font-semibold whitespace-nowrap">
              {formatPrice((i.price || 0) * (i.qty || 0))}
            </strong> */}
          </li>
        ))}
      </ul>

      <div className="relative flex items-center justify-between gap-3 border-t-2 border-dashed border-line bg-white p-[18px] before:absolute before:-top-[11px] before:-left-[11px] before:h-5 before:w-5 before:rounded-full before:border before:border-line before:bg-beige before:content-[''] after:absolute after:-top-[11px] after:-right-[11px] after:h-5 after:w-5 after:rounded-full after:border after:border-line after:bg-beige after:content-['']">
        <div>
          <small className="block text-[0.7rem] font-bold tracking-[0.06em] text-orange uppercase">
            {active ? "To pay at the restaurant" : "Total"}
          </small>

          <span className="price text-[1.55rem]">
            {formatPrice(order.total)}
          </span>

          {saved > 0 && (
            <em className="mt-0.5 inline-block rounded-full border border-golden bg-[#fdf1d4] px-2 py-0.5 text-[0.7rem] font-semibold text-[#8a5a00] not-italic">
              You saved {formatPrice(saved)}
            </em>
          )}
        </div>

        {/* {order.items?.length > 0 && (
          <button
            className="btn px-4 py-2 text-[0.8rem]"
            onClick={() => onReorder(order)}
          >
            Order again
          </button>
        )} */}
      </div>

      {cashback > 0 && (
        <p
          role="status"
          className="border-t border-line bg-green-700/10 px-[18px] py-3 text-[0.82rem] font-semibold text-green-700"
        >
          Cashback of {formatPrice(cashback)} has been added to your wallet.
        </p>
      )}
    </article>
  );
}
