"use client";

import {
  ArrowLeft,
  Minus,
  Plus,
  Trash2,
  Check,
  ShoppingBag,
  Armchair,
  StickyNote,
  ArrowRight,
  Percent,
  // Heart,
} from "lucide-react";
import {
  formatPrice,
  fallbackImg,
} from "../../../../src/components/customer/home/homeUtils";
import { useEffect, useState, useContext } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import AppContext from "../../../../appcontext/AppContext";
import BottomNav from "../../../../src/components/customer/home/BottomNav";
import { useParams } from "next/navigation";

const SHOW_ITEMS = 3; // cart card mein pehle itne items dikhte hain, baaki "+N more"

export default function CartPage() {
  const { baseUrl, baseUrlForFile } = useContext(AppContext);
  const { slug } = useParams();

  const [items, setItems] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [qrCode, setQrCode] = useState("");
  const [expanded, setExpanded] = useState({}); // { [dealId]: true } -> sab items dikhao
  const [note, setNote] = useState("");
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const [placed, setPlaced] = useState(null); // order place hone ke baad { id, total }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tableCode = params.get("table");

    setQrCode(tableCode || "");
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("customerToken");

    axios
      .get(`${baseUrl}/customer/viewMyPick`, {
        params: {
          table: new URLSearchParams(window.location.search).get("table"),
        },
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      .then((res) => {
        console.log("MY PICKS DATA:", res.data);

        const data = res.data.picks || [];

        const formatted = data.map((pick) => {
          const deal = pick.amdeals || {};

          let dealItems = deal.items || [];

          if (typeof dealItems === "string") {
            try {
              dealItems = JSON.parse(dealItems);
            } catch {
              dealItems = [];
            }
          }

          return {
            id: pick.id,
            dealId: deal.id,
            name: deal.name || "Deal",
            items: Array.isArray(dealItems) ? dealItems : [],
            description: deal.description || "",
            price: Number(deal.price ?? deal.deal_price ?? 0),
            old: Number(deal.original_price || 0),
            qty: Number(pick.quantity || 1),
            image: deal.image
              ? deal.image.startsWith("http")
                ? deal.image
                : `${baseUrlForFile.replace(/\/$/, "")}/${deal.image.replace(/^\//, "")}`
              : "",
          };
        });

        setItems(formatted);
      })
      .catch((error) => {
        console.log("MY PICKS ERROR:", error.response?.data || error);
        setItems([]);
      })
      .finally(() => {
        setLoaded(true);
      });
  }, [baseUrl, baseUrlForFile]);

  const setQty = (id, quantity) => {
    if (quantity < 1) return;

    const token = localStorage.getItem("customerToken");

    axios
      .post(
        `${baseUrl}/customer/updateMyPick`,
        {
          id: id,
          quantity: quantity,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        },
      )
      .then((res) => {
        console.log("QUANTITY UPDATED:", res.data);

        setItems((prev) =>
          prev.map((item) =>
            item.id === id ? { ...item, qty: quantity } : item,
          ),
        );
      })
      .catch((error) => {
        console.log("UPDATE PICK ERROR:", error.response?.data || error);
        setError("Unable to update quantity. Please try again.");
      });
  };

  const removeFromCart = (id) => {
    const token = localStorage.getItem("customerToken");

    axios
      .post(
        `${baseUrl}/customer/removeMyPick`,
        { id: id },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        },
      )
      .then((res) => {
        console.log("PICK REMOVED:", res.data);

        setItems((prev) => prev.filter((item) => item.id !== id));
      })
      .catch((error) => {
        console.log("REMOVE PICK ERROR:", error.response?.data || error);
        setError("Unable to remove pick. Please try again.");
      });
  };

  const clearCart = async () => {
    const token = localStorage.getItem("customerToken");

    try {
      await Promise.all(
        items.map((item) =>
          axios.post(
            `${baseUrl}/customer/removeMyPick`,
            { id: item.id },
            {
              headers: {
                Authorization: `Bearer ${token}`,
                Accept: "application/json",
              },
            },
          ),
        ),
      );

      setItems([]);
      setExpanded({});
      setError("");

      console.log("ALL PICKS CLEARED");
    } catch (error) {
      console.log("CLEAR PICKS ERROR:", error.response?.data || error);
      setError("Unable to clear all picks.");
    }
  };

  // success modal khula ho to page scroll band
  useEffect(() => {
    document.body.style.overflow = placed ? "hidden" : "";
    return () => (document.body.style.overflow = "");
  }, [placed]);

  const totalQty = items.reduce((total, item) => total + item.qty, 0);
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const saved = items.reduce(
    (s, i) => s + (i.old > i.price ? (i.old - i.price) * i.qty : 0),
    0,
  );
  const total = subtotal; // price pehle se deal ki qeemat hai (discounted)

  const handlePlaceOrder = async () => {
    if (!items.length || placing) return;

    if (!qrCode) {
      setError("QR code not found. Please scan your table QR code again.");
      return;
    }

    setPlacing(true);
    setError("");

    const token = localStorage.getItem("customerToken");

    try {
      const res = await axios.post(
        `${baseUrl}/customer/place-order`,
        {
          amqrcode_id: qrCode,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        },
      );

      console.log("ORDER RESPONSE:", res.data);

      const order = res.data.order;

      setPlaced({
        id: order.id,
        total: Number(order.total_amount ?? total),
      });

      setItems([]);
      setNote("");
    } catch (error) {
      console.log("PLACE ORDER ERROR:", error.response?.data || error);

      setError(
        error.response?.data?.message ||
          "Could not place your order. Please try again.",
      );
    } finally {
      setPlacing(false);
    }
  };

  // Place order button (mobile bar aur desktop summary dono mein)
  const placeBtn = (
    <button
      type="button"
      onClick={handlePlaceOrder}
      disabled={placing || items.length === 0}
      className="inline-flex items-center justify-center gap-2 rounded-xl bg-burgundy px-6 py-3.5 text-[0.92rem] font-bold text-beige shadow-[0_8px_20px_rgba(122,31,43,0.35)] transition hover:bg-burgundy-dark active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none"
    >
      {placing ? (
        <>
          <span className="size-4 animate-spin rounded-full border-2 border-beige/40 border-t-beige" />
          Placing...
        </>
      ) : (
        <>
          Place order
          <ArrowRight className="size-4" strokeWidth={2.5} />
        </>
      )}
    </button>
  );

  return (
    <div className="min-h-screen w-full bg-beige pb-36 lg:pb-12">
      {/* ============ TOP BAR ============ */}
      <header className="sticky top-0 z-30 border-b border-line/70 bg-beige/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => router.back()}
            aria-label="Go back"
            className="grid size-10 place-items-center rounded-xl border border-line bg-white text-burgundy-dark shadow-sm"
          >
            <ArrowLeft className="size-5" strokeWidth={2} />
          </button>
          <h1 className="font-display text-[1.3rem] text-burgundy-dark lg:text-2xl">
            My picks
          </h1>
          {/* <span className="relative grid size-10 place-items-center rounded-xl border border-line bg-white text-burgundy-dark shadow-sm lg:size-11">
            <Heart className="size-5" strokeWidth={1.9} />
            {totalQty > 0 && (
              <span className="absolute -top-1.5 -right-1.5 grid size-[18px] place-items-center rounded-md bg-burgundy text-[0.6rem] font-bold text-beige ring-2 ring-beige">
                {totalQty}
              </span>
            )}
          </span> */}
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 pt-4 sm:px-6 lg:px-8 lg:pt-8">
        {!loaded ? null : items.length === 0 ? (
          /* ============ EMPTY ============ */
          <div className="mx-auto flex max-w-md flex-col items-center rounded-[22px] border border-line bg-white px-6 py-14 text-center shadow-[0_8px_20px_rgba(122,31,43,0.06)]">
            <span className="grid size-20 place-items-center rounded-3xl bg-beige text-burgundy">
              <ShoppingBag className="size-10" strokeWidth={1.6} />
            </span>

            <h2 className="mt-5 font-display text-[1.7rem] text-burgundy-dark">
              No picks yet
            </h2>
            <p className="mt-1.5 text-[0.88rem] text-stone-500">
              Add your favourite deals and they will show up here.
            </p>
            <a
              href={`/restaurant/${slug}/deals?table=${encodeURIComponent(qrCode)}`}
              className="mt-6 rounded-xl bg-burgundy px-7 py-3.5 text-[0.88rem] font-bold text-beige shadow-[0_8px_20px_rgba(122,31,43,0.3)] transition hover:bg-burgundy-dark active:scale-95"
            >
              Browse deals
            </a>
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-[1fr_380px] lg:items-start lg:gap-8">
            {/* ============ LEFT: PICKS ============ */}
            <section className="space-y-4">
              {/* table banner */}
              <div className="relative overflow-hidden rounded-[22px] bg-burgundy px-5 py-4 text-beige shadow-[0_14px_30px_rgba(122,31,43,0.22)]">
                <div className="pointer-events-none absolute -top-10 -right-8 size-32 rounded-full bg-white/10" />
                <div className="relative flex items-center justify-between gap-3">
                  <div>
                    <p className="font-display text-[1.5rem] leading-none">
                      {totalQty} {totalQty === 1 ? "pick" : "picks"} ready
                    </p>
                    <p className="mt-1.5 text-[0.75rem] text-beige/75">
                      Review your deals, then place your order.
                    </p>
                  </div>
                  <span className="inline-flex flex-none items-center gap-1.5 rounded-full bg-beige px-3.5 py-2 text-[0.78rem] font-bold text-burgundy">
                    <Armchair className="size-4" strokeWidth={2.2} />
                    Table selected{" "}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between px-1">
                <h2 className="font-display text-[1.3rem] text-burgundy-dark">
                  Your deals
                </h2>
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-[0.78rem] font-bold text-red-600 underline-offset-2 hover:underline"
                >
                  Clear all
                </button>
              </div>

              {/* deals */}
              <ul className="space-y-3">
                {items.map((d, n) => {
                  const showAll = expanded[d.id];
                  const shown = showAll
                    ? d.items
                    : d.items.slice(0, SHOW_ITEMS);
                  const more = d.items.length - shown.length;
                  const save = d.old > d.price ? (d.old - d.price) * d.qty : 0;

                  return (
                    <li
                      key={d.id}
                      style={{ animationDelay: `${Math.min(n, 6) * 60}ms` }}
                      className="animate-rise overflow-hidden rounded-[22px] border border-line bg-white p-3 shadow-[0_8px_22px_rgba(122,31,43,0.08)] sm:p-4"
                    >
                      <div className="flex gap-3 sm:gap-4">
                        {/* image */}
                        <div className="relative size-[92px] flex-none overflow-hidden rounded-2xl bg-line/40 sm:size-[120px]">
                          <img
                            src={d.image}
                            alt={d.name}
                            loading="lazy"
                            className="size-full object-cover"
                            onError={fallbackImg}
                          />
                          {save > 0 && (
                            <span className="absolute top-0 left-0 inline-flex items-center gap-0.5 rounded-br-xl bg-orange px-2 py-1 text-[0.58rem] font-bold text-white">
                              <Percent className="size-2.5" strokeWidth={3} />
                              Save
                            </span>
                          )}
                        </div>

                        {/* details */}
                        <div className="flex min-w-0 flex-1 flex-col">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-display text-[1.1rem] leading-[1.1] text-burgundy-dark sm:text-[1.35rem]">
                              {d.name}
                            </h3>
                            <button
                              type="button"
                              onClick={() => removeFromCart(d.id)}
                              aria-label={`Remove ${d.name}`}
                              className="grid size-8 flex-none place-items-center rounded-lg text-stone-400 transition hover:bg-red-50 hover:text-red-600 active:scale-90"
                            >
                              <Trash2
                                className="size-[18px]"
                                strokeWidth={1.9}
                              />
                            </button>
                          </div>

                          <div className="mt-1 flex flex-wrap items-baseline gap-x-2">
                            <span className="text-[0.95rem] font-bold text-burgundy">
                              {formatPrice(d.price)}
                            </span>
                            {d.old > d.price && (
                              <span className="text-[0.72rem] text-stone-400 line-through">
                                {formatPrice(d.old)}
                              </span>
                            )}
                          </div>

                          {/* qty + line total */}
                          <div className="mt-auto flex items-center justify-between gap-2 pt-2.5">
                            <div className="inline-flex items-center overflow-hidden rounded-xl border border-line bg-beige">
                              <button
                                type="button"
                                onClick={() => setQty(d.id, d.qty - 1)}
                                disabled={d.qty <= 1}
                                aria-label="Decrease quantity"
                                className="grid size-9 place-items-center text-burgundy transition hover:bg-burgundy hover:text-beige active:scale-90 disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-burgundy"
                              >
                                <Minus className="size-4" strokeWidth={2.6} />
                              </button>
                              <span className="grid min-w-8 place-items-center text-[0.92rem] font-bold text-burgundy-dark">
                                {d.qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => setQty(d.id, d.qty + 1)}
                                aria-label="Increase quantity"
                                className="grid size-9 place-items-center text-burgundy transition hover:bg-burgundy hover:text-beige active:scale-90"
                              >
                                <Plus className="size-4" strokeWidth={2.6} />
                              </button>
                            </div>

                            <span className="font-display text-[1.25rem] leading-none text-burgundy-dark">
                              {formatPrice(d.price * d.qty)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* included items (check boxes) */}
                      {d.items.length > 0 && (
                        <div className="mt-3 rounded-2xl bg-beige/70 px-3.5 py-3">
                          <p className="mb-2 text-[0.66rem] font-bold tracking-wide text-burgundy uppercase">
                            What&apos;s included
                          </p>
                          <ul className="grid grid-cols-1 gap-x-4 gap-y-1.5 sm:grid-cols-2">
                            {shown.map((it, i) => (
                              <li
                                key={i}
                                className="flex items-center gap-2 text-[0.78rem] text-stone-600"
                              >
                                <span className="grid size-4 flex-none place-items-center rounded-[5px] bg-burgundy text-beige">
                                  <Check className="size-3" strokeWidth={3.5} />
                                </span>
                                {it}
                              </li>
                            ))}
                          </ul>
                          {(more > 0 || showAll) &&
                            d.items.length > SHOW_ITEMS && (
                              <button
                                type="button"
                                onClick={() =>
                                  setExpanded((p) => ({
                                    ...p,
                                    [d.id]: !p[d.id],
                                  }))
                                }
                                className="mt-2 text-[0.72rem] font-bold text-burgundy hover:underline"
                              >
                                {showAll ? "Show less" : `+${more} more`}
                              </button>
                            )}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>

              {/* note */}
              {/* <label className="block rounded-[22px] border border-line bg-white p-4 shadow-[0_8px_22px_rgba(122,31,43,0.06)]">
                <span className="mb-2 flex items-center gap-1.5 text-[0.72rem] font-bold tracking-wide text-burgundy uppercase">
                  <StickyNote className="size-3.5" strokeWidth={2.2} />
                  Special instructions (optional)
                </span>
                <textarea
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g. less spicy, extra napkins..."
                  className="w-full resize-none rounded-xl border border-line bg-beige px-3.5 py-3 text-[0.85rem] text-stone-800 outline-none placeholder:text-stone-400 focus:border-burgundy"
                />
              </label> */}
            </section>

            {/* ============ RIGHT: SUMMARY ============ */}
            <aside className="lg:sticky lg:top-24">
              <div className="rounded-[22px] border border-line bg-white p-5 shadow-[0_10px_26px_rgba(122,31,43,0.1)]">
                <h2 className="font-display text-[1.3rem] text-burgundy-dark">
                  Order summary
                </h2>

                <div className="mt-4 space-y-2.5 text-[0.86rem]">
                  <div className="flex justify-between text-stone-600">
                    <span>
                      Subtotal ({totalQty} {totalQty === 1 ? "deal" : "deals"})
                    </span>
                    <span className="font-semibold text-burgundy-dark">
                      {formatPrice(subtotal)}
                    </span>
                  </div>

                  {saved > 0 && (
                    <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-3 py-2 text-emerald-700">
                      <span className="inline-flex items-center gap-1.5 font-semibold">
                        <Percent className="size-3.5" strokeWidth={2.6} />
                        You are saving
                      </span>
                      <span className="font-bold">{formatPrice(saved)}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-stone-600">
                    <span>Table</span>
                    <span className="font-semibold text-burgundy-dark">
                      Table{" "}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-end justify-between border-t border-dashed border-line pt-4">
                  <span className="text-[0.75rem] font-semibold tracking-wide text-stone-500 uppercase">
                    Total
                  </span>
                  <span className="font-display text-[1.9rem] leading-none text-burgundy">
                    {formatPrice(total)}
                  </span>
                </div>

                {error && (
                  <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-[0.78rem] font-semibold text-red-600">
                    {error}
                  </p>
                )}

                {/* desktop button */}
                <div className="mt-5 hidden lg:block [&>button]:w-full">
                  {placeBtn}
                </div>
              </div>
            </aside>
          </div>
        )}
      </main>

      {/* ============ STICKY PLACE ORDER BAR (mobile) ============ */}
      {items.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 lg:hidden">
          {error && (
            <p className="mx-4 mb-2 rounded-xl bg-red-50 px-3 py-2 text-[0.76rem] font-semibold text-red-600 shadow">
              {error}
            </p>
          )}
          <div className="flex items-center justify-between gap-4 rounded-t-[24px] border-t border-line bg-white px-5 pt-3.5 pb-[calc(0.9rem+env(safe-area-inset-bottom))] shadow-[0_-10px_30px_rgba(122,31,43,0.14)]">
            <div>
              <p className="text-[0.66rem] font-semibold tracking-wide text-stone-500 uppercase">
                Total
              </p>
              <p className="font-display text-[1.6rem] leading-none text-burgundy">
                {formatPrice(total)}
              </p>
            </div>
            {placeBtn}
          </div>
        </div>
      )}

      {/* ============ ORDER PLACED MODAL ============ */}
      {placed && (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Order placed"
        >
          <div className="absolute inset-0 bg-black/60" />
          <div className="relative w-full animate-rise overflow-hidden rounded-t-[28px] bg-white text-center shadow-2xl sm:max-w-sm sm:rounded-[28px]">
            <div className="relative bg-burgundy px-6 pt-8 pb-10 text-beige">
              <div className="pointer-events-none absolute -top-10 -left-8 size-32 rounded-full bg-white/10" />
              <div className="pointer-events-none absolute -right-6 -bottom-10 size-28 rounded-full bg-white/10" />
              <span className="relative mx-auto grid size-20 place-items-center rounded-full bg-beige text-burgundy ring-8 ring-white/15">
                <Check className="size-10" strokeWidth={3} />
              </span>
              <h3 className="relative mt-4 font-display text-[1.8rem] leading-none">
                Order placed!
              </h3>
              <p className="relative mt-2 text-[0.8rem] text-beige/80">
                The restaurant will confirm it shortly.
              </p>
            </div>

            <div className="px-6 pt-5 pb-6">
              <div className="mx-auto grid grid-cols-2 gap-3 rounded-2xl bg-beige px-4 py-3.5 text-left">
                <div>
                  <p className="text-[0.66rem] font-semibold tracking-wide text-stone-500 uppercase">
                    Order
                  </p>
                  <p className="mt-0.5 font-display text-[1.2rem] leading-none text-burgundy-dark">
                    #{placed.id}
                  </p>
                </div>
                <div>
                  <p className="text-[0.66rem] font-semibold tracking-wide text-stone-500 uppercase">
                    Total
                  </p>
                  <p className="mt-0.5 font-display text-[1.2rem] leading-none text-burgundy-dark">
                    {formatPrice(placed.total)}
                  </p>
                </div>
                <div className="col-span-2 flex items-center justify-between border-t border-line pt-3 text-[0.78rem]">
                  <span className="text-stone-500">Status</span>
                  <span className="rounded-full bg-orange/15 px-3 py-1 text-[0.72rem] font-bold text-orange-dark">
                    Pending
                  </span>
                </div>
              </div>

              <a
                href={`/restaurant/${slug}/orders?table=${encodeURIComponent(qrCode)}`}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-burgundy py-3.5 text-[0.92rem] font-bold text-beige shadow-[0_8px_20px_rgba(122,31,43,0.35)] transition hover:bg-burgundy-dark active:scale-[0.98]"
              >
                Track my order
                <ArrowRight className="size-4" />
              </a>
              <a
                href={`/restaurant/${slug}?table=${encodeURIComponent(qrCode)}`}
                className="mt-2.5 flex w-full items-center justify-center rounded-xl border border-burgundy py-3 text-[0.85rem] font-bold text-burgundy transition hover:bg-burgundy hover:text-beige active:scale-[0.98]"
              >
                Back to home
              </a>
            </div>
          </div>
        </div>
      )}
      {/* <BottomNav tab="more" setTab={() => {}} /> */}

         {/* ============ BOTTOM BAR (mobile only) ============ */}
            {/* <BottomNav tab="orders" setTab={() => {}} /> */}

    </div>
  );
}
