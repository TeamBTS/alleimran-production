"use client";
// Location: app/(guest-user)/restaurant/[slug]/orders/page.js

import {
  ArrowLeft,
  Clock,
  ChefHat,
  UtensilsCrossed,
  Check,
  Receipt,
  Armchair,
  StickyNote,
  ShoppingBag,
  Star,
  X,
  ChevronRight,
  MessageSquareText,
  Gift,
  Soup,
  Pizza,
  Sandwich,
} from "lucide-react";
import { useEffect, useState, useContext } from "react";
import axios from "axios";
import AppContext from "../../../../appcontext/AppContext";
import BottomNav from "../../../../src/components/customer/home/BottomNav";
import {
  formatPrice,
  fallbackImg,
} from "../../../../src/components/customer/home/homeUtils";

/* ------------------------------------------------------------------ */
/*  STATUS (restaurant side se change hota hai, customer sirf dekhta)  */
/*  pending -> preparing -> served -> completed                         */
/* ------------------------------------------------------------------ */
const STEPS = ["pending", "preparing", "served", "completed"];

const STATUS = {
  pending: {
    label: "Pending",
    icon: Clock,
    text: "Waiting for the restaurant to confirm your order.",
    badge: "bg-orange/15 text-orange-dark",
    tint: "bg-orange/10 text-orange-dark",
  },
  preparing: {
    label: "Preparing",
    icon: ChefHat,
    text: "Your food is being prepared.",
    badge: "bg-burgundy/10 text-burgundy",
    tint: "bg-burgundy/10 text-burgundy",
  },
  served: {
    label: "Served",
    icon: UtensilsCrossed,
    text: "Your order is served. Enjoy your meal!",
    badge: "bg-golden/25 text-amber-800",
    tint: "bg-golden/20 text-amber-800",
  },
  completed: {
    label: "Completed",
    icon: Check,
    text: "Order completed. Thank you for dining with us!",
    badge: "bg-emerald-100 text-emerald-700",
    tint: "bg-emerald-50 text-emerald-700",
  },
};

const FILTERS = [
  { key: "all", label: "All" },
  ...STEPS.map((s) => ({ key: s, label: STATUS[s].label })),
];

const RATING_LABELS = ["Poor", "Fair", "Good", "Very good", "Excellent"];

// har deal ke liye alag chhota icon (cycle hota rehta hai)
const DEAL_ICONS = [UtensilsCrossed, Soup, Pizza, Sandwich];

const subtotalOf = (o) => o.deals.reduce((s, d) => s + d.qty * d.price, 0);
const totalOf = (o) =>
  Number(o.total_amount ?? subtotalOf(o) - (o.discount || 0));
const countOf = (o) => o.deals.reduce((s, d) => s + d.qty, 0);

// cashback: complete hone par mila (ya milne wala) hissa, aur review ho chuka ho to uska bonus bhi
const earnedOf = (o) => o.cashback + (o.review ? o.reviewBonus : 0);

const cashbackText = (o) =>
  o.status !== "completed"
    ? "You will get cashback on this order"
    : o.review
      ? "You earned cashback, including your review bonus"
      : "You earned cashback on this order";

const reviewLabel = (o) =>
  o.reviewBonus > 0
    ? `Give review & earn ${formatPrice(o.reviewBonus)} more`
    : "Give review";

/* ------------------------------------------------------------------ */
/*  small pieces (isi file mein)                                       */
/* ------------------------------------------------------------------ */

// 4-step progress tracker
function Tracker({ status }) {
  const idx = STEPS.indexOf(status);
  const allDone = status === "completed";
  return (
    <ol className="flex items-start justify-between">
      {STEPS.map((s, i) => {
        const done = allDone || i < idx;
        const current = !allDone && i === idx;
        const lineFilled = allDone || i <= idx;
        return (
          <li
            key={s}
            className="relative flex flex-1 flex-col items-center text-center"
          >
            {i > 0 && (
              <span
                className={`absolute top-3.5 right-1/2 h-0.5 w-full -translate-y-1/2 ${lineFilled ? "bg-burgundy" : "bg-line"}`}
              />
            )}
            <span
              className={`relative z-10 grid size-7 place-items-center rounded-full border-2 ${
                done
                  ? "border-burgundy bg-burgundy text-beige"
                  : current
                    ? "border-burgundy bg-white"
                    : "border-line bg-white"
              }`}
            >
              {done && <Check className="size-3.5" strokeWidth={3.2} />}
              {current && (
                <>
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-burgundy/30" />
                  <span className="relative size-2.5 rounded-full bg-burgundy" />
                </>
              )}
            </span>
            <span
              className={`mt-1.5 text-[0.62rem] font-semibold sm:text-[0.72rem] ${
                current
                  ? "text-burgundy"
                  : done
                    ? "text-burgundy-dark"
                    : "text-stone-400"
              }`}
            >
              {STATUS[s].label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

// deal ke items: har item ke saath chota check box
function CheckItems({ items }) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5">
      {items.map((it, i) => (
        <li
          key={i}
          className="flex items-start gap-1.5 text-[0.72rem] leading-tight text-stone-600"
        >
          <span className="mt-px grid size-4 flex-none place-items-center rounded-[5px] bg-burgundy text-beige">
            <Check className="size-3" strokeWidth={3.5} />
          </span>
          <span>{it}</span>
        </li>
      ))}
    </ul>
  );
}

// 5 stars (sirf dikhane ke liye)
function Stars({ value, size = "size-4" }) {
  return (
    <span className="inline-flex gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`${size} ${n <= value ? "fill-golden text-golden" : "text-line"}`}
          strokeWidth={1.8}
        />
      ))}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  ORDER DETAIL MODAL (scroll nahi, sari detail ek hi view mein)      */
/* ------------------------------------------------------------------ */
function OrderModal({ order: o, onClose, onReview }) {
  const st = STATUS[o.status];
  const StIcon = st.icon;
  const completed = o.status === "completed";
  const cashback = earnedOf(o);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Order ${o.id}`}
    >
      <div onClick={onClose} className="absolute inset-0 bg-black/60" />

      <div className="relative flex max-h-[94dvh] w-full animate-rise flex-col overflow-y-auto rounded-t-[26px] bg-white shadow-2xl sm:max-w-md sm:rounded-[26px]">
        {/* header (burgundy) */}
        <div className="relative flex-none bg-burgundy px-5 pt-4 pb-4 text-beige">
          <div className="pointer-events-none absolute -top-8 -right-6 size-28 rounded-full bg-white/10" />
          <div className="relative flex items-start justify-between gap-3">
            <div>
              <h3 className="font-display text-[1.6rem] leading-none">
                Order #{o.id}
              </h3>
              <p className="mt-1.5 text-[0.72rem] text-beige/75">
                {o.placedAt}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="grid size-9 flex-none place-items-center rounded-xl bg-white/15 transition hover:bg-white/25"
            >
              <X className="size-5" strokeWidth={2.2} />
            </button>
          </div>

          <div className="relative mt-3 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-beige px-3 py-1 text-[0.72rem] font-bold text-burgundy">
              <StIcon className="size-3.5" strokeWidth={2.4} />
              {st.label}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[0.72rem] font-semibold">
              <Armchair className="size-3.5" strokeWidth={2} />
              Table {o.table}
            </span>
          </div>
        </div>

        {/* tracker */}
        <div className="flex-none px-5 pt-4">
          <Tracker status={o.status} />
        </div>

        {/* deals */}
        <ul className="flex-none divide-y divide-line px-5 pt-3">
          {o.deals.map((d, i) => (
            <li key={i} className="py-3">
              <div className="flex gap-3">
                <div className="size-[60px] flex-none overflow-hidden rounded-xl bg-line/40">
                  <img
                    src={d.image}
                    alt={d.name}
                    className="size-full object-cover"
                    onError={fallbackImg}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="font-display text-[1.05rem] leading-tight text-burgundy-dark">
                    {d.name}
                  </h4>
                  <p className="mt-1 text-[0.72rem] text-stone-500">
                    {formatPrice(d.price)} × {d.qty}
                  </p>
                </div>
              </div>
              <div className="mt-2.5">
                <CheckItems items={d.items} />
              </div>
            </li>
          ))}
        </ul>

        {/* totals */}
        <div className="mx-5 mt-1 flex-none space-y-1 rounded-2xl bg-beige px-4 py-3 text-[0.8rem]">
          <div className="flex justify-between text-stone-600">
            <span>Subtotal</span>
            <span>{formatPrice(subtotalOf(o))}</span>
          </div>
          {o.discount > 0 && (
            <div className="flex justify-between text-emerald-700">
              <span>Discount</span>
              <span>- {formatPrice(o.discount)}</span>
            </div>
          )}
          <div className="flex justify-between border-t border-line pt-1.5 text-[1rem] font-bold text-burgundy">
            <span>Total</span>
            <span>{formatPrice(totalOf(o))}</span>
          </div>
        </div>

        {/* cashback */}
        {cashback > 0 && (
          <div className="mx-5 mt-2 flex flex-none items-center justify-between gap-3 rounded-xl border border-golden/40 bg-golden/15 px-3.5 py-2.5 text-[0.78rem] font-semibold text-amber-800">
            <span className="inline-flex items-center gap-2">
              <Gift className="size-4" strokeWidth={2.2} />
              {completed ? "Cashback earned" : "Cashback you will get"}
            </span>
            <span className="text-[0.95rem] font-bold text-burgundy">
              {formatPrice(cashback)}
            </span>
          </div>
        )}

        {/* note */}
        {o.note && (
          <p className="mx-5 mt-3 flex flex-none items-start gap-2 text-[0.75rem] text-stone-600">
            <StickyNote
              className="mt-0.5 size-4 flex-none text-burgundy"
              strokeWidth={2}
            />
            <span>
              <span className="font-semibold text-burgundy-dark">Note: </span>
              {o.note}
            </span>
          </p>
        )}

        {/* footer */}
        <div className="flex-none px-5 pt-4 pb-5">
          {completed && !o.review && (
            <button
              type="button"
              onClick={onReview}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-burgundy py-3.5 text-[0.92rem] font-bold text-beige shadow-[0_8px_20px_rgba(122,31,43,0.35)] transition hover:bg-burgundy-dark active:scale-[0.98]"
            >
              <Star
                className="size-4 fill-golden text-golden"
                strokeWidth={2}
              />
              {reviewLabel(o)}
            </button>
          )}

          {completed && o.review && (
            <div className="rounded-2xl border border-line bg-white px-4 py-3">
              <div className="flex items-center justify-between">
                <p className="text-[0.72rem] font-bold tracking-wide text-burgundy uppercase">
                  Your review
                </p>
                <Stars value={o.review.rating} />
              </div>
              {o.review.comment && (
                <p className="mt-1.5 text-[0.8rem] text-stone-600">
                  {o.review.comment}
                </p>
              )}
            </div>
          )}

          {!completed && (
            <p
              className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-[0.76rem] font-semibold ${st.tint}`}
            >
              <StIcon className="size-4 flex-none" strokeWidth={2.2} />
              {st.text}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  REVIEW MODAL (order complete hone par)                             */
/*  onSubmit promise deta hai: fail ho to error yahin dikhta hai       */
/* ------------------------------------------------------------------ */
function ReviewModal({ order: o, onClose, onSubmit }) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const shown = hover || rating;

  const submit = async () => {
    if (!rating || submitting) return;

    setSubmitting(true);
    setError("");

    try {
      await onSubmit({ rating, comment: comment.trim() });
      setSent(true);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to submit your review.");
      setSubmitting(false);
    }
  };

  // thank you dikha kar khud band
  useEffect(() => {
    if (!sent) return;
    const t = setTimeout(onClose, 1600);
    return () => clearTimeout(t);
  }, [sent]);

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Review order"
    >
      <div onClick={onClose} className="absolute inset-0 bg-black/60" />

      <div className="relative w-full animate-rise overflow-hidden rounded-t-[26px] bg-white shadow-2xl sm:max-w-md sm:rounded-[26px]">
        {sent ? (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <span className="grid size-16 place-items-center rounded-full bg-emerald-100 text-emerald-700">
              <Check className="size-8" strokeWidth={3} />
            </span>
            <h3 className="mt-4 font-display text-[1.6rem] text-burgundy-dark">
              Thank you!
            </h3>
            <p className="mt-1 text-[0.85rem] text-stone-500">
              {o.reviewBonus > 0
                ? `Your review helps us serve you better. ${formatPrice(o.reviewBonus)} cashback was added to your wallet.`
                : "Your review helps us serve you better."}
            </p>
          </div>
        ) : (
          <>
            <div className="relative bg-burgundy px-5 pt-4 pb-4 text-beige">
              <div className="pointer-events-none absolute -top-8 -right-6 size-28 rounded-full bg-white/10" />
              <div className="relative flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-[1.5rem] leading-none">
                    Rate your order
                  </h3>
                  <p className="mt-1.5 text-[0.72rem] text-beige/75">
                    Order #{o.id}
                  </p>
                  {o.reviewBonus > 0 && (
                    <p className="mt-1 inline-flex items-center gap-1.5 text-[0.72rem] font-semibold text-golden">
                      <Gift className="size-3.5" strokeWidth={2.2} />
                      Review to earn {formatPrice(o.reviewBonus)} more cashback
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close"
                  className="grid size-9 flex-none place-items-center rounded-xl bg-white/15 transition hover:bg-white/25"
                >
                  <X className="size-5" strokeWidth={2.2} />
                </button>
              </div>

              {/* deals ki chhoti images */}
              <div className="relative mt-3 flex -space-x-2">
                {o.deals.slice(0, 4).map((d, i) => (
                  <span
                    key={i}
                    className="size-9 overflow-hidden rounded-lg ring-2 ring-burgundy"
                  >
                    <img
                      src={d.image}
                      alt={d.name}
                      className="size-full object-cover"
                      onError={fallbackImg}
                    />
                  </span>
                ))}
              </div>
            </div>

            <div className="px-5 pt-5 pb-5">
              {/* stars */}
              <div className="flex flex-col items-center">
                <div className="flex gap-1.5" onMouseLeave={() => setHover(0)}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      aria-label={`${n} star`}
                      onMouseEnter={() => setHover(n)}
                      onClick={() => setRating(n)}
                      className="transition-transform hover:scale-110 active:scale-90"
                    >
                      <Star
                        className={`size-10 transition-colors ${n <= shown ? "fill-golden text-golden" : "text-line"}`}
                        strokeWidth={1.6}
                      />
                    </button>
                  ))}
                </div>
                <p className="mt-2 h-5 text-[0.85rem] font-semibold text-burgundy">
                  {shown ? RATING_LABELS[shown - 1] : "Tap a star to rate"}
                </p>
              </div>

              {/* comment */}
              <label className="mt-4 block">
                <span className="mb-1.5 flex items-center gap-1.5 text-[0.72rem] font-bold tracking-wide text-burgundy uppercase">
                  <MessageSquareText className="size-3.5" strokeWidth={2.2} />
                  Your comment (optional)
                </span>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Tell us what you liked..."
                  className="w-full resize-none rounded-xl border border-line bg-beige px-3.5 py-3 text-[0.85rem] text-stone-800 outline-none placeholder:text-stone-400 focus:border-burgundy"
                />
              </label>

              {error && (
                <p className="mt-3 text-[0.8rem] font-semibold text-red-700">
                  {error}
                </p>
              )}

              <button
                type="button"
                onClick={submit}
                disabled={!rating || submitting}
                className="mt-4 w-full rounded-xl bg-burgundy py-3.5 text-[0.92rem] font-bold text-beige shadow-[0_8px_20px_rgba(122,31,43,0.35)] transition hover:bg-burgundy-dark active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
              >
                {submitting ? "Submitting..." : "Submit review"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  PAGE                                                               */
/* ------------------------------------------------------------------ */
export default function OrdersPage() {
  const { baseUrl, baseUrlForFile, customerToken } = useContext(AppContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [filter, setFilter] = useState("all");
  const [detailsId, setDetailsId] = useState(null); // detail modal wala order
  const [reviewId, setReviewId] = useState(null); // review modal wala order

  const detailsOrder = orders.find((o) => o.id === detailsId);
  const reviewOrder = orders.find((o) => o.id === reviewId);

  const list = orders.filter((o) => filter === "all" || o.status === filter);
  const active = orders.filter((o) => o.status !== "completed").length;
  const countFor = (key) =>
    key === "all"
      ? orders.length
      : orders.filter((o) => o.status === key).length;

  const getToken = () => customerToken || localStorage.getItem("customerToken");
  const authHeaders = () => ({
    Authorization: `Bearer ${getToken()}`,
    Accept: "application/json",
  });

  // modal khula ho to page scroll band
  useEffect(() => {
    document.body.style.overflow = detailsOrder || reviewOrder ? "hidden" : "";
    return () => (document.body.style.overflow = "");
  }, [detailsOrder, reviewOrder]);

  const fetchOrders = async () => {
    try {
      if (!getToken()) {
        setError("Please login first.");
        setLoading(false);
        return;
      }

      const res = await axios.get(`${baseUrl}/customer/view-order`, {
        headers: authHeaders(),
      });

      if (res.data.success) {
        const formattedOrders = res.data.orders.map((order) => ({
          id: order.id,
          status: order.status,
          table: order.amqrcode?.table_no || "N/A",
          placedAt: order.created_at
            ? new Date(order.created_at).toLocaleString()
            : "",
          note: order.note || "",
          discount: Number(order.discount || 0),
          total_amount: Number(order.total_amount || 0),

          // backend ne hissay alag alag bheje hain: abhi ka (75%) aur review par milne wala baqi (25%)
          cashback: Number(order.cashback_now || 0),
          reviewBonus: Number(order.cashback_review || 0),
          review: order.amreview
            ? {
                rating: order.amreview.rating,
                comment: order.amreview.review_text || "",
              }
            : null,

          deals: (order.ampicks || []).map((pick) => {
            const deal = pick.amdeals || {};

            let items = deal.items || [];

            if (typeof items === "string") {
              items = items.split(",").map((item) => item.trim());
            }

            return {
              id: deal.id || pick.id,
              name: deal.name || "Deal",

              image: deal.image
                ? deal.image.startsWith("http")
                  ? deal.image
                  : `${baseUrlForFile.replace(/\/$/, "")}/${deal.image.replace(/^\/+/, "")}`
                : "",

              price: Number(deal.price || 0),
              qty: Number(pick.quantity || 1),
              items: Array.isArray(items) ? items : [],
            };
          }),
        }));

        setOrders(formattedOrders);
        setError("");
      }
    } catch (error) {
      console.log("ORDERS API ERROR:", error.response?.data || error);

      setError(error.response?.data?.message || "Unable to load orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [baseUrl, customerToken]);

  // Escape: pehle review modal, phir detail modal band
  useEffect(() => {
    if (!detailsOrder && !reviewOrder) return;
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      if (reviewOrder) setReviewId(null);
      else setDetailsId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [detailsOrder, reviewOrder]);

  // fail hone par error ReviewModal dikhata hai, success par orders dobara aate hain (cashback aur "Reviewed")
  const handleReviewSubmit = async (review) => {
    await axios.post(
      `${baseUrl}/customer/review-order`,
      { order_id: reviewId, ...review },
      { headers: authHeaders() },
    );
    fetchOrders();
  };

  return (
    <div className="min-h-screen w-full bg-beige pb-28 lg:pb-10">
      {/* ============ TOP BAR ============ */}
      <header className="sticky top-0 z-30 border-b border-line/70 bg-beige/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => window.history.back()}
            aria-label="Back"
            className="grid size-10 place-items-center rounded-xl border border-line bg-white text-burgundy-dark shadow-sm transition-colors hover:bg-burgundy hover:text-beige lg:size-11"
          >
            <ArrowLeft className="size-5" strokeWidth={2} />
          </button>
          <h1 className="font-display text-[1.3rem] text-burgundy-dark lg:text-2xl">
            My orders
          </h1>
          <span className="size-10 lg:size-11" aria-hidden="true" />
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl space-y-5 px-4 pt-4 sm:px-6 lg:space-y-7 lg:px-8 lg:pt-8">
        {/* ============ SUMMARY ============ */}
        <section className="relative overflow-hidden rounded-[22px] bg-burgundy px-5 py-5 text-beige shadow-[0_14px_30px_rgba(122,31,43,0.25)] lg:rounded-[28px] lg:px-8 lg:py-7">
          <div className="pointer-events-none absolute -top-10 -right-8 size-36 rounded-full bg-white/10 lg:size-56" />
          <div className="pointer-events-none absolute -bottom-12 right-1/4 size-28 rounded-full bg-white/5 lg:size-44" />

          <div className="relative z-10 flex items-center justify-between gap-4">
            <div>
              <p className="text-[0.75rem] font-semibold text-beige/75 lg:text-sm">
                Active orders
              </p>
              <p className="mt-1 font-display text-[2.4rem] leading-none lg:text-6xl">
                {active}
              </p>
              <p className="mt-2 inline-flex items-center gap-2 text-[0.72rem] text-beige/80 lg:text-sm">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-orange opacity-75" />
                  <span className="relative inline-flex size-2 rounded-full bg-orange" />
                </span>
                Status updates come from the restaurant
              </p>
            </div>

            <span className="grid size-16 flex-none place-items-center rounded-2xl bg-beige text-burgundy lg:size-20">
              <Receipt className="size-8 lg:size-10" strokeWidth={1.8} />
            </span>
          </div>
        </section>

        {/* ============ STATUS FILTER ============ */}
        <div className="no-scrollbar -mx-4 flex gap-2.5 overflow-x-auto px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0">
          {FILTERS.map((f) => {
            const on = filter === f.key;
            return (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={`flex flex-none items-center gap-2 rounded-xl border px-4 py-2.5 text-[0.82rem] font-bold transition-all active:scale-95 lg:px-5 lg:text-[0.9rem] ${
                  on
                    ? "border-burgundy bg-burgundy text-beige shadow-[0_6px_16px_rgba(122,31,43,0.35)]"
                    : "border-line bg-white text-burgundy-dark hover:border-burgundy"
                }`}
              >
                {f.label}
                <span className="grid min-w-5 place-items-center rounded-md bg-beige px-1 text-[0.65rem] font-bold text-burgundy">
                  {countFor(f.key)}
                </span>
              </button>
            );
          })}
        </div>

        {/* ============ ORDERS ============ */}
        {loading ? (
          <div className="py-16 text-center text-burgundy">
            Loading your orders...
          </div>
        ) : error ? (
          <div className="py-16 text-center text-red-600">
            <p>{error}</p>
            <button
              onClick={fetchOrders}
              className="mt-3 rounded-lg bg-burgundy px-5 py-2 text-white"
            >
              Try Again
            </button>
          </div>
        ) : list.length === 0 ? (
          <div className="py-16 text-center text-burgundy">
            You haven't placed any orders yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:items-start">
            {list.map((o, n) => {
              const st = STATUS[o.status];
              const StIcon = st.icon;
              const completed = o.status === "completed";
              const extra = o.deals.length - 3;

              return (
                <article
                  key={o.id}
                  style={{ animationDelay: `${Math.min(n, 6) * 70}ms` }}
                  className="group relative animate-rise overflow-hidden rounded-[22px] border border-line bg-white shadow-[0_8px_24px_rgba(122,31,43,0.08)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_38px_rgba(122,31,43,0.16)]"
                >
                  <div className="p-4 sm:p-5">
                    {/* top: left = deals ki images, right = status + date */}
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex flex-none -space-x-5">
                        {o.deals.slice(0, 3).map((d, i) => (
                          <span
                            key={i}
                            style={{ zIndex: 3 - i }}
                            className={`size-[64px] overflow-hidden rounded-2xl bg-line/40 shadow-[0_6px_14px_rgba(0,0,0,0.18)] ring-[3px] ring-white transition-transform duration-300 group-hover:rotate-0 sm:size-[76px] ${
                              i % 2 === 0 ? "-rotate-3" : "rotate-3"
                            }`}
                          >
                            <img
                              src={d.image}
                              alt={d.name}
                              loading="lazy"
                              className="size-full object-cover"
                              onError={fallbackImg}
                            />
                          </span>
                        ))}
                        {extra > 0 && (
                          <span className="relative grid size-[64px] place-items-center rounded-2xl bg-burgundy text-[0.9rem] font-bold text-beige shadow-[0_6px_14px_rgba(0,0,0,0.18)] ring-[3px] ring-white sm:size-[76px]">
                            +{extra}
                          </span>
                        )}
                      </div>

                      <div className="flex min-w-0 flex-col items-end gap-2 text-right">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[0.7rem] font-bold sm:text-[0.78rem] ${st.badge}`}
                        >
                          <StIcon className="size-3.5" strokeWidth={2.4} />
                          {st.label}
                        </span>
                        <p className="text-[0.72rem] text-stone-500 sm:text-[0.8rem]">
                          {o.placedAt}
                        </p>
                      </div>
                    </div>

                    {/* deal names: har deal alag line mein, apne icon ke saath */}
                    <ul className="mt-4 space-y-1.5">
                      {o.deals.map((d, i) => {
                        const DealIcon = DEAL_ICONS[i % DEAL_ICONS.length];
                        return (
                          <li key={i} className="flex items-center gap-2.5">
                            <span className="grid size-7 flex-none place-items-center rounded-lg bg-burgundy/10 text-burgundy">
                              <DealIcon className="size-4" strokeWidth={2} />
                            </span>
                            <span className="min-w-0 flex-1 truncate text-[0.88rem] font-semibold text-burgundy-dark">
                              {d.name}
                            </span>
                            {d.qty > 1 && (
                              <span className="flex-none rounded-md bg-beige px-1.5 py-0.5 text-[0.7rem] font-bold text-burgundy">
                                ×{d.qty}
                              </span>
                            )}
                          </li>
                        );
                      })}
                    </ul>

                    {/* chips */}
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-beige px-2.5 py-1 text-[0.7rem] font-semibold text-burgundy-dark sm:text-[0.78rem]">
                        <Armchair
                          className="size-3.5 text-burgundy"
                          strokeWidth={2}
                        />
                        Table {o.table}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-beige px-2.5 py-1 text-[0.7rem] font-semibold text-burgundy-dark sm:text-[0.78rem]">
                        <ShoppingBag
                          className="size-3.5 text-burgundy"
                          strokeWidth={2}
                        />
                        {countOf(o)} {countOf(o) === 1 ? "deal" : "deals"}
                      </span>
                    </div>

                    {/* progress tracker */}
                    <div className="mt-5">
                      <Tracker status={o.status} />
                    </div>

                    {/* status message */}
                    <p
                      className={`mt-4 flex items-center gap-2 rounded-xl px-3 py-2.5 text-[0.76rem] font-semibold sm:text-[0.84rem] ${st.tint}`}
                    >
                      <StIcon className="size-4 flex-none" strokeWidth={2.2} />
                      {st.text}
                    </p>

                    {/* cashback */}
                    {earnedOf(o) > 0 && (
                      <div className="mt-3 flex items-center gap-3 rounded-2xl border border-golden/40 bg-linear-to-r from-golden/25 via-golden/10 to-transparent px-3.5 py-3">
                        <span className="grid size-10 flex-none place-items-center rounded-xl bg-golden text-burgundy-dark shadow-sm">
                          <Gift className="size-5" strokeWidth={2.2} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-[0.66rem] font-bold tracking-wide text-amber-800 uppercase">
                            Cashback
                          </p>
                          <p className="text-[0.76rem] leading-tight text-stone-600">
                            {cashbackText(o)}
                          </p>
                        </div>
                        <span className="flex-none font-display text-[1.35rem] leading-none text-burgundy">
                          {formatPrice(earnedOf(o))}
                        </span>
                      </div>
                    )}

                    {/* total + buttons */}
                    <div className="mt-4 flex items-center justify-between gap-3 border-t border-dashed border-line pt-3.5">
                      <div>
                        <p className="text-[0.68rem] font-semibold tracking-wide text-stone-500 uppercase">
                          Total
                        </p>
                        <p className="font-display text-[1.5rem] leading-none text-burgundy">
                          {formatPrice(totalOf(o))}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setDetailsId(o.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-burgundy px-4 py-2.5 text-[0.78rem] font-bold text-burgundy transition hover:bg-burgundy hover:text-beige active:scale-95"
                      >
                        View details
                        <ChevronRight className="size-4" strokeWidth={2.4} />
                      </button>
                    </div>

                    {/* complete order: review */}
                    {completed && !o.review && (
                      <button
                        type="button"
                        onClick={() => setReviewId(o.id)}
                        className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-burgundy py-3 text-[0.85rem] font-bold text-beige shadow-[0_8px_20px_rgba(122,31,43,0.3)] transition hover:bg-burgundy-dark active:scale-[0.98]"
                      >
                        <Star
                          className="size-4 fill-golden text-golden"
                          strokeWidth={2}
                        />
                        {reviewLabel(o)}
                      </button>
                    )}

                    {completed && o.review && (
                      <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-emerald-50 px-3.5 py-2.5">
                        <span className="inline-flex items-center gap-1.5 text-[0.76rem] font-bold text-emerald-700">
                          <Check className="size-4" strokeWidth={3} />
                          Reviewed
                        </span>
                        <Stars value={o.review.rating} />
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* ============ BOTTOM BAR (mobile only) ============ */}
      <BottomNav tab="orders" setTab={() => {}} />

      {/* ============ MODALS ============ */}
      {detailsOrder && (
        <OrderModal
          order={detailsOrder}
          onClose={() => setDetailsId(null)}
          onReview={() => setReviewId(detailsOrder.id)}
        />
      )}
      {reviewOrder && (
        <ReviewModal
          key={reviewOrder.id}
          order={reviewOrder}
          onClose={() => setReviewId(null)}
          onSubmit={handleReviewSubmit}
        />
      )}
    </div>
  );
}
