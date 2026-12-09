
"use client";

import axios from "axios";
import { useState, useEffect, useContext } from "react";
import {
  LuBell,
  LuArrowUpDown,
  LuChefHat,
  LuCheck,
  LuArrowRight,
  LuUtensilsCrossed,
} from "react-icons/lu";

import AppContext from "../../../appcontext/AppContext";

import Card from "../../../src/components/seller/deals/Card";
import Eyebrow from "../../../src/components/seller/orders/Eyebrow";
import PageHeader from "../../../src/components/seller/orders/PageHeader";
import Tabs from "../../../src/components/seller/orders/Tabs";
import SearchInput from "../../../src/components/seller/orders/SearchInput";

const TABS = [
  ["all", "All orders"],
  ["new", "Pending"],
  ["progress", "Preparing"],
  ["done", "Served"],
  ["completed", "Completed"],
];

const STATUS_STEPS = ["Pending", "Preparing", "Served", "Completed"];

const STATUS_INDEX = {
  pending: 0,
  preparing: 1,
  served: 2,
  completed: 3,
};

const STATUS_NEXT_LABEL = {
  pending: "Start Preparing",
  preparing: "Mark as Served",
  served: "Mark as Completed",
};

const NEXT_STATUS = {
  pending: "preparing",
  preparing: "served",
  served: "completed",
};

const group = (step) =>
  step === 0
    ? "new"
    : step === 1
      ? "progress"
      : step === 2
        ? "done"
        : "completed";

const BTN_BLOCK =
  "inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-[14px] bg-[var(--seller-primary)] p-[15px] text-[13px] font-bold !text-white shadow-[0_8px_16px_rgba(122,31,43,.25)] active:bg-[var(--seller-primary-dark)]";

const LINK_BTN =
  "cursor-pointer text-xs font-bold text-[var(--seller-primary)] underline";

export default function SellerOrdersPage() {
  const { baseUrl, sellerToken, baseUrlForFile } = useContext(AppContext);

  const [orders, setOrders] = useState([]);
  const [tab, setTab] = useState("all");
  const [q, setQ] = useState("");
  const [newest, setNewest] = useState(true);
  const [selId, setSelId] = useState(null);
  const [flagged, setFlagged] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [detailsId, setDetailsId] = useState(null);

  const detailsOrder = orders.find((o) => o.id === detailsId);

  useEffect(() => {
    document.body.style.overflow = detailsOrder ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [detailsOrder]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");


      if (!sellerToken) {
        setError("Your are not logged in. Please login first.");
        return;
      }

      const res = await axios.get(`${baseUrl}/seller/view-order`, {
        headers: {
          Authorization: `Bearer ${sellerToken}`,
          Accept: "application/json",
        },
      });

      console.log(res.data);

      const formatted = (res.data.orders || []).map((order) => {
        const status = String(order.status || "pending").toLowerCase();

        const mins = Math.max(
          0,
          Math.floor(
            (Date.now() - new Date(order.created_at).getTime()) / 60000,
          ),
        );
        const qrTable = order.amqrcode;

        return {
          id: order.id,
          number: order.id,
          status,
          step: STATUS_INDEX[status] ?? 0,
          mins,
          table: qrTable?.table_no ?? "-",
          total: Number(order.total_amount || 0),
          placedAt: order.created_at,
          placedLabel: new Date(order.created_at).toLocaleString("en-PK"),

          items: (order.ampicks || []).map((pick) => ({
            id: pick.id,
            name: pick.amdeals?.name || "Deal",
            image: pick.amdeals?.image
              ? `${baseUrlForFile}/${pick.amdeals.image}`
              : "",
            serves: pick.amdeals?.items || "",
            price: Number(pick.amdeals?.price || 0),
            // original: Number(pick.amdeal?.original_price || 0),
            qty: Number(pick.quantity || 1),
          })),
        };
      });

      setOrders(formatted);

      setSelId((prev) =>
        formatted.some((o) => o.id === prev)
          ? prev
          : (formatted[0]?.id ?? null),
      );
    } catch (err) {
      console.error("Seller orders error:", err.response?.data || err.message);
      setError(err.response?.data?.message || "Orders load nahi ho sake.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (sellerToken) fetchOrders();
  }, [sellerToken]);

  const advance = async (id) => {
    const current = orders.find((o) => o.id === id);

    if (!current) return;

    const newStatus = NEXT_STATUS[current.status];

    if (!newStatus) return;

    try {
      await axios.post(
        `${baseUrl}/seller/update-order/${id}`,
        { status: newStatus },
        {
          headers: {
            Authorization: `Bearer ${sellerToken}`,
            Accept: "application/json",
          },
        },
      );

      await fetchOrders();
    } catch (err) {
      console.error(
        "Order status update error:",
        err.response?.data || err.message,
      );

      alert(err.response?.data?.message || "Order status update nahi hua.");
    }
  };

  const count = (g) =>
    orders.filter((o) => group(o.step) === g).length;

  const list = orders
    .filter(
      (o) =>
        (tab === "all" || group(o.step) === tab) &&
        `#${o.id} table ${o.table}`
          .toLowerCase()
          .includes(q.trim().toLowerCase()),
    )
    .sort((a, b) => (newest ? a.mins - b.mins : b.mins - a.mins));

  const cur = list.find((o) => o.id === selId) || list[0];

  const toggleFlag = (id) =>
    setFlagged((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id],
    );

  return (
    <div className="mx-auto w-full max-w-[1400px] space-y-4 pb-6">

      <PageHeader
        eyebrow="Restaurant service"
        title="Orders"
        subtitle="Keep every table moving, one order at a time."
      />

      {/* Hero banner */}
      <section
        className="relative min-h-[172px] overflow-hidden rounded-[24px] bg-[#741b2a] bg-cover bg-center px-5 py-6 text-white shadow-[0_12px_30px_rgba(94,21,32,.16)] sm:px-7"
        style={{
          backgroundImage:
            "linear-gradient(90deg,rgba(91,15,30,.98) 0%,rgba(111,23,39,.92) 52%,rgba(111,23,39,.25) 100%),url('/images/rest-banner1.png')",
        }}
      >
        <div className="relative z-10 max-w-[260px]">
          <span className="text-[10px] font-extrabold uppercase tracking-[.18em] text-[#F6C66B]">
            Your service desk
          </span>

          <h2 className="mt-2 text-[25px] font-extrabold leading-[1.12] tracking-tight sm:text-[29px]">
            Manage Your Orders
          </h2>

          <p className="mt-2 text-[12px] leading-5 text-white/80">
            Every order matters. Keep your guests happy with smooth service.
          </p>

          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#F5B942] px-3.5 py-2 text-[11px] font-bold text-[#571522]">
            <LuUtensilsCrossed size={14} />
            {orders.length} total orders
          </div>
        </div>

        <div className="pointer-events-none absolute -bottom-12 -right-8 h-40 w-40 rounded-full border border-white/10 sm:h-52 sm:w-52" />
        <div className="pointer-events-none absolute -bottom-5 right-8 h-28 w-28 rounded-full border border-white/10 sm:right-16" />
      </section>

      {/* Order summary */}
      <section className="grid grid-cols-3 gap-2.5 sm:gap-3">
        <div className="rounded-[18px] border border-[#F1DFD0] bg-white p-3 shadow-sm sm:p-4">
          <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-xl bg-[#FFF0E2] text-[#D77B27]">
            <LuBell size={17} />
          </div>
          <p className="text-[21px] font-extrabold text-[#292524] sm:text-[25px]">
            {count("new")}
          </p>
          <p className="mt-0.5 text-[10px] font-semibold text-[#8B817A] sm:text-xs">
            Pending
          </p>
        </div>

        <div className="rounded-[18px] border border-[#F1DFD0] bg-white p-3 shadow-sm sm:p-4">
          <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-xl bg-[#FCEBDD] text-[#A64D25]">
            <LuChefHat size={17} />
          </div>
          <p className="text-[21px] font-extrabold text-[#292524] sm:text-[25px]">
            {count("progress")}
          </p>
          <p className="mt-0.5 text-[10px] font-semibold text-[#8B817A] sm:text-xs">
            Preparing
          </p>
        </div>

        <div className="rounded-[18px] border border-[#F1DFD0] bg-white p-3 shadow-sm sm:p-4">
          <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-xl bg-[#E7F4EB] text-[#3A9D70]">
            <LuCheck size={17} />
          </div>
          <p className="text-[21px] font-extrabold text-[#292524] sm:text-[25px]">
            {count("done") + count("completed")}
          </p>
          <p className="mt-0.5 text-[10px] font-semibold text-[#8B817A] sm:text-xs">
            Served / Completed
          </p>
        </div>
      </section>

      {/* Filters and search */}
      <section className="rounded-[20px] border border-[#F0E2D4] bg-white p-3.5 shadow-sm sm:p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <h3 className="text-[14px] font-extrabold text-[#292524]">
              Your orders
            </h3>
            <p className="mt-0.5 text-[11px] text-[#968A81]">
              Track and manage restaurant orders
            </p>
          </div>

          <button
            onClick={() => setNewest(!newest)}
            className="flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-[#F0E2D4] bg-[#FFFAF4] px-3 text-[11px] font-bold text-[#6C2631]"
          >
            <LuArrowUpDown size={14} />
            {newest ? "Newest" : "Oldest"}
          </button>
        </div>

        <SearchInput
          value={q}
          onChange={setQ}
          placeholder="Search order or table..."
          className="mb-3 w-full bg-[#FFFCF8]"
        />

        <Tabs
          tabs={TABS}
          value={tab}
          onChange={setTab}
          badges={{ new: count("new") }}
          className="w-full"
        />
      </section>

      {/* Loading */}
      {loading && orders.length === 0 && (
        <Card className="rounded-[20px] px-4 py-9 text-center text-[13px] text-[var(--seller-muted)]">
          Loading orders...
        </Card>
      )}

      {/* Error */}
      {error && (
        <Card className="mb-4 rounded-[20px] px-4 py-4 text-center text-[13px] font-semibold text-[#b3261e]">
          {error}
        </Card>
      )}

      {/* Empty state */}
      {!loading && !error && !cur && (
        <div className="rounded-[22px] border border-dashed border-[#E8D5C4] bg-white px-5 py-10 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF1E4] text-[#8B2635]">
            <LuUtensilsCrossed size={25} />
          </div>
          <h3 className="text-[15px] font-extrabold text-[#292524]">
            No orders found
          </h3>
          <p className="mt-1 text-xs text-[#968A81]">
            No orders match. Try another tab or search.
          </p>
        </div>
      )}

      {/* Selected order */}
      {cur && (
        <>
          <section className="overflow-hidden rounded-[23px] border border-[#EEDFD1] bg-white shadow-[0_8px_24px_rgba(68,39,25,.06)]">

            {/* Order card header */}
            <div className="relative overflow-hidden bg-gradient-to-r from-[#641522] to-[#862536] px-4 py-4 text-white sm:px-5">
              <div className="absolute -right-7 -top-12 h-32 w-32 rounded-full border border-white/10" />

              <div className="relative flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[.15em] text-[#F4C56B]">
                    Order details
                  </p>
                  <h3 className="mt-1 text-[23px] font-extrabold">
                    Order #{cur.number}
                  </h3>
                  <p className="mt-1 text-[11px] text-white/75">
                    {cur.placedLabel}
                  </p>
                </div>

                <span className="shrink-0 rounded-full border border-white/20 bg-white/15 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wide text-white">
                  {cur.status}
                </span>
              </div>

              <div className="relative mt-4 flex items-center gap-2">
                <span className="rounded-lg bg-white/10 px-3 py-1.5 text-[11px] font-semibold">
                  Table {cur.table}
                </span>
                <span className="rounded-lg bg-white/10 px-3 py-1.5 text-[11px] font-semibold">
                  {cur.items.length} deal item(s)
                </span>
              </div>
              </div>

              <div className="mt-3 text-right">
                <button className={LINK_BTN} onClick={() => toggleFlag(cur.id)}>
                  {flagged.includes(cur.id)
                    ? "Flagged ✓ (undo)"
                    : "Flag for review"}
                </button>
              </div>
            </div>

            {/* Deal items */}
            <div className="border-t border-dashed border-[#E9D9C9] px-4 py-4 sm:px-5">
              <div className="mb-3 flex items-center justify-between">
                <Eyebrow>Ordered deals</Eyebrow>
                <span className="text-[10px] font-semibold text-[#968A81]">
                  {cur.items.length} item(s)
                </span>
              </div>

              <div className="space-y-3">
                {cur.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-3 rounded-2xl bg-[#FFFAF5] p-2.5"
                  >
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-[76px] w-[76px] shrink-0 rounded-xl object-cover"
                      />
                    ) : (
                      <div className="flex h-[76px] w-[76px] shrink-0 items-center justify-center rounded-xl bg-[#F5E8DA] text-[#8B2635]">
                        <LuUtensilsCrossed size={24} />
                      </div>
                    )}

                    <div className="min-w-0 flex-1 py-1">
                      <h4 className="text-[13px] font-extrabold text-[#292524]">
                        {item.name}
                      </h4>

                      {item.serves && (
                        <p className="mt-1 line-clamp-2 text-[10px] leading-4 text-[#8D8178]">
                          {item.serves}
                        </p>
                      )}

                      <div className="mt-2 flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-[#76202E]">
                          Rs. {item.price.toLocaleString("en-PK")}
                        </span>
                        <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-[#6C625B]">
                          Qty: {item.qty}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Payment amount */}
            <div className="border-t border-dashed border-[#E9D9C9] bg-[#FFFCF8] px-4 py-4 sm:px-5">
              <p className="text-[10px] font-extrabold uppercase tracking-[.13em] text-[#D58A35]">
                To pay at the restaurant
              </p>
              <p className="mt-1 text-[25px] font-extrabold tracking-tight text-[#76202E]">
                Rs. {cur.total.toLocaleString("en-PK")}
              </p>
            </div>
          </section>

          {/* Status action */}
          {cur.status !== "completed" && (
            <button
              className={`${BTN_BLOCK} rounded-2xl`}
              onClick={() => advance(cur.id)}
            >
              {STATUS_NEXT_LABEL[cur.status]}
              <LuArrowRight size={17} />
            </button>
          )}

          {/* Flag for review */}
          <div className="text-right">
            <button
              className={LINK_BTN}
              onClick={() => toggleFlag(cur.id)}
            >
              {flagged.includes(cur.id)
                ? "Flagged ✓ (undo)"
                : "Flag for review"}
            </button>
          </div>

          {/* Other orders */}
          {list.length > 1 && (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <Eyebrow>More orders</Eyebrow>
                  <h3 className="mt-1 text-[16px] font-extrabold text-[#292524]">
                    Also on the floor
                  </h3>
                </div>
                <span className="rounded-full bg-[#F5E9DD] px-3 py-1 text-[11px] font-bold text-[#76202E]">
                  {list.length - 1} more
                </span>
              </div>

              <div className="grid gap-2.5 lg:grid-cols-2">
                {list
                  .filter((o) => o.id !== cur.id)
                  .map((o) => (
                    <button
                      key={o.id}
                      onClick={() => setSelId(o.id)}
                      className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-[18px] border border-[#EEDFD1] bg-white p-4 text-left shadow-sm transition hover:border-[#C78A68]"
                    >
                      <span className="min-w-0">
                        <b className="text-[13px] font-extrabold text-[#292524]">
                          Order #{o.id}
                        </b>
                        <small className="ml-2 text-[11px] text-[#8D8178]">
                          Table {o.table}
                        </small>
                        <small className="mt-1 block truncate text-[11px] text-[#8D8178]">
                          {o.items
                            .map((i) => `${i.name} ×${i.qty}`)
                            .join(" · ")}
                        </small>
                      </span>

                      <span className="flex shrink-0 flex-col items-end gap-2">
                        <span className="text-[11px] font-bold text-[#842536]">
                          {STATUS_STEPS[o.step]}
                        </span>

                        <span
                          onClick={(e) => {
                            e.stopPropagation();
                            setDetailsId(o.id);
                          }}
                          className="text-[10px] font-extrabold text-[#D78325] underline"
                        >
                          View Details
                        </span>
                      </span>
                    </button>
                  ))}
              </div>
            </section>
          )}
        </>
      )}

      {/* View Details Modal */}
      {detailsOrder && (
        <div
          className="fixed inset-0 z-[70] flex items-end justify-center bg-black/60 sm:items-center sm:p-5"
          onClick={() => setDetailsId(null)}
        >
          <div
            className="relative max-h-[90dvh] w-full overflow-y-auto rounded-t-[25px] bg-white shadow-2xl sm:max-w-md sm:rounded-[25px]"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal header */}
            <div className="sticky top-0 z-10 flex items-center justify-between bg-[#7A1F2B] px-5 py-4 text-white">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-white/70">
                  Order details
                </p>
                <h3 className="mt-1 text-xl font-extrabold">
                  Order #{detailsOrder.id}
                </h3>
                <p className="mt-1 text-[11px] text-white/75">
                  {detailsOrder.placedLabel}
                </p>
              </div>

              <button
                onClick={() => setDetailsId(null)}
                className="grid h-9 w-9 place-items-center rounded-xl bg-white/15 text-xl"
                aria-label="Close details"
              >
                ×
              </button>
            </div>

            <div className="space-y-4 p-4">
              {/* Table and status */}
              <div className="flex items-center justify-between rounded-xl bg-[#FFF5EB] p-3">
                <div>
                  <p className="text-[10px] text-[#968A81]">Table number</p>
                  <p className="mt-1 font-extrabold text-[#292524]">
                    Table {detailsOrder.table}
                  </p>
                </div>
                <span className="rounded-full bg-white px-3 py-1.5 text-xs font-bold capitalize text-[#7A1F2B]">
                  {detailsOrder.status}
                </span>
              </div>

              {/* Deal details */}
              <div>
                <h4 className="mb-3 text-sm font-extrabold text-[#292524]">
                  Deals in this order
                </h4>

                <div className="space-y-4">
                  {detailsOrder.items.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-[#F0E2D4] p-3"
                    >
                      <div className="flex gap-3">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-[76px] w-[76px] rounded-xl object-cover"
                          />
                        ) : (
                          <div className="grid h-[76px] w-[76px] place-items-center rounded-xl bg-[#FFF0E3] text-[#7A1F2B]">
                            <LuUtensilsCrossed size={24} />
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <h5 className="text-sm font-extrabold text-[#292524]">
                            {item.name}
                          </h5>
                          <p className="mt-1 text-xs text-[#8D8178]">
                            Quantity: {item.qty}
                          </p>
                          <p className="mt-2 text-sm font-bold text-[#7A1F2B]">
                            Rs. {(item.price * item.qty).toLocaleString("en-PK")}
                          </p>
                        </div>
                      </div>

                      {/* Included deal items */}
                      {item.items?.length > 0 && (
                        <div className="mt-3 border-t border-dashed border-[#E9D9C9] pt-3">
                          <p className="mb-2 text-[10px] font-extrabold uppercase tracking-wider text-[#B17A48]">
                            What's included
                          </p>

                          <ul className="grid grid-cols-2 gap-2">
                            {item.items.map((name, index) => (
                              <li
                                key={index}
                                className="flex items-start gap-1.5 text-[11px] text-[#5E554E]"
                              >
                                <LuCheck
                                  size={13}
                                  className="mt-0.5 shrink-0 text-[#3A9D70]"
                                />
                                {typeof name === "string" ? name : name.name || name.title || ""}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Total */}
              <div className="flex items-center justify-between rounded-xl bg-[#FFF5EB] p-4">
                <span className="text-sm font-bold text-[#5E554E]">
                  Total amount
                </span>
                <span className="text-xl font-extrabold text-[#7A1F2B]">
                  Rs. {detailsOrder.total.toLocaleString("en-PK")}
                </span>
              </div>

              {/* Seller status action */}
              {detailsOrder.status !== "completed" && (
                <button
                  onClick={async () => {
                    await advance(detailsOrder.id);
                    setDetailsId(null);
                  }}
                  className={`${BTN_BLOCK} rounded-xl`}
                >
                  {STATUS_NEXT_LABEL[detailsOrder.status]}
                  <LuArrowRight size={16} />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
