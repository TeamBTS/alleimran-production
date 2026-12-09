"use client";
import { useContext, useEffect, useState } from "react";
import Link from "next/link";
import Dialog from "../../src/components/customer/DealModal";
import StatusBadge from "../../src/components/admin/StatusBadge";
import FilterChips from "../../src/components/admin/FilterChips";
import {
  formatPrice,
  initialOf,
  balanceState,
  STATE_LABEL,
} from "../../src/helper/AdminHelper";
import axios from "axios";
import AppContext from "../../appcontext/AppContext";

const FILTERS = ["all", "active", "low", "out", "suspended"];

// Admin dropdown mein jo commission percentages dikhani hain
const COMMISSION_OPTIONS = [0, 5, 10, 15, 20, 25, 30];

// Tailwind classes for this table (written out in full so Tailwind can find them)
const TABLE = {
  card: "overflow-hidden rounded-[20px] border border-line bg-white shadow-[0_8px_24px_rgba(122,31,43,0.08)]",
  scroll: "overflow-x-auto",
  table: "w-full border-collapse [&_tbody_tr:first-child_td]:border-t-0",
  th: "bg-burgundy px-4 py-[15px] text-center text-[0.78rem] font-semibold tracking-[0.03em] whitespace-nowrap text-white first:pl-6 first:text-left",
  td: "border-t border-line px-4 py-3.5 text-center align-middle text-[0.9rem] first:pl-6 first:text-left",
  row: "hover:bg-beige",
};

const OUTLINE = {
  base: "inline-block rounded-full border px-4 py-[7px] text-center text-[0.8rem] font-semibold whitespace-nowrap transition-colors duration-200",
  view: "border-burgundy bg-white text-burgundy hover:bg-burgundy hover:text-white",
  stop: "border-[#b3261e] bg-white text-[#b3261e] hover:bg-[#b3261e] hover:text-white",
  go: "border-[#b8620a] bg-white text-[#b8620a] hover:bg-[#b8620a] hover:text-white",
};

// MySQL se 0/1 kabhi "0"/"1" string ban kar aata hai, aur "0" JS me true hota hai
const on = (v) => Number(v) === 1;

export default function RestaurantsPage() {
  const { baseUrl, adminToken } = useContext(AppContext);
  const [resData, setResData] = useState([]); // API ka response (restaurants)
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [confirm, setConfirm] = useState(null); // suspend / reactivate confirmation ke liye
  const [toast, setToast] = useState("");
  const [savingId, setSavingId] = useState(null); // jis restaurant ka commission save ho raha hai

  useEffect(() => {
    if (!adminToken) return;
    getRestaurants();
  }, [adminToken]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  const getRestaurants = () => {
    setLoading(true);
    setError("");

    axios
      .get(`${baseUrl}/admin/restaurant/allRestaurants`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      })
      .then((response) => {
        console.log(response.data);
        const list = response.data?.restaurants;
        setResData(response.data.restaurants);
        // setResData(Array.isArray(list) ? list : []);
      })
      .catch((err) => {
        console.log(err);
        setError("Could not load restaurants. Please try again.");
      })
      .finally(() => setLoading(false));
  };

  // Commission dropdown badalte hi DB mein save
  const updateCommission = (r, value) => {
    setSavingId(r.id);

    const formData = new FormData();
    formData.append("restaurant_id", r.id);
    formData.append("commission", value);

    axios
      .post(`${baseUrl}/admin/restaurant/updateCommission`, formData, {
        headers: { Authorization: `Bearer ${adminToken}` },
      })
      .then((response) => {
        console.log(response.data);
        const updated = response.data.restaurant;
        setResData((list) =>
          list.map((item) =>
            item.id === r.id
              ? {
                  ...item,
                  commission: updated.commission,
                }
              : item,
          ),
        );
        setToast(`${r.name} commission set to ${value}%`);
      })
      .catch((err) => {
        console.log(err);
        setToast(err.response?.data?.error || "Could not update commission");
      })
      .finally(() => setSavingId(null));
  };

  // API ke fields ko table ke naamon se jodna
  const rows = resData.map((r) => {
    const seller = r.am_seller; // jo relation API bhejti hai
    return {
      id: r.id,
      name: r.restaurant_name,
      slug: r.slug,
      city: r.amseller?.address || "", // seller ka address hi city hai
      balance: Number(r.currentBalance) || 0,
      orders: r.orders_count ?? 0, // API me abhi nahi hai
      commission: Number(r.commission) || 0,
      joined: r.created_at?.slice(0, 10) || "",
      status: on(r.is_suspended) ? "suspended" : "active",
    };
  });

  const counts = { all: rows.length };
  FILTERS.slice(1).forEach(
    (f) => (counts[f] = rows.filter((r) => balanceState(r) === f).length),
  );
  const options = FILTERS.map((f) => ({
    key: f,
    label: f === "all" ? "All" : STATE_LABEL[f],
    count: counts[f],
  }));

  const q = query.trim().toLowerCase();
  const visible = rows.filter(
    (r) =>
      (filter === "all" || balanceState(r) === filter) &&
      (!q ||
        r.name.toLowerCase().includes(q) ||
        r.city.toLowerCase().includes(q)),
  );

  // Table khali ho to kya likhna hai
  const emptyText = loading
    ? "Loading restaurants..."
    : error ||
      (rows.length === 0
        ? "No restaurants yet."
        : "No restaurants match your search. Try another name or clear the filter.");

  // confirm dialog: suspended restaurant ko reactivate karna hai ya nahi
  const reactivating = confirm?.status === "suspended";

  // Replace with the Laravel suspend / reactivate API call later
  const applyConfirm = () => {
    setResData((list) =>
      list.map((r) =>
        r.id === confirm.id ? { ...r, is_suspended: reactivating ? 0 : 1 } : r,
      ),
    );
    setToast(`${confirm.name} ${reactivating ? "reactivated" : "suspended"}`);
    setConfirm(null);
  };

  return (
    <div className="grid gap-4">
      <div className="grid gap-3">
        <div className="relative">
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="absolute top-1/2 left-4 size-[18px] -translate-y-1/2 fill-none stroke-muted stroke-2 [stroke-linecap:round]"
          >
            <path d="M11 18a7 7 0 100-14 7 7 0 000 14zM20 20l-4-4" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by restaurant or city"
            aria-label="Search restaurants"
            className="w-full rounded-full border border-line bg-white py-[13px] pr-4 pl-11 text-ink"
          />
        </div>
        <FilterChips
          options={options}
          value={filter}
          onChange={setFilter}
          label="Filter by status"
        />
      </div>

      <div className={TABLE.card}>
        <div className={TABLE.scroll}>
          <table className={`${TABLE.table} min-w-[1000px]`}>
            <caption className="sr-only">Restaurants</caption>
            <thead>
              <tr>
                <th scope="col" className={`${TABLE.th} w-[1%] pr-0`}>
                  <span className="sr-only">Logo</span>
                </th>
                <th scope="col" className={`${TABLE.th} pl-2`}>
                  Restaurant
                </th>
                <th scope="col" className={TABLE.th}>
                  City
                </th>
                <th scope="col" className={TABLE.th}>
                  Wallet balance
                </th>
                <th scope="col" className={TABLE.th}>
                  Orders this month
                </th>
                <th scope="col" className={TABLE.th}>
                  Commission
                </th>
                <th scope="col" className={TABLE.th}>
                  Joined
                </th>
                <th scope="col" className={TABLE.th}>
                  Status
                </th>
                <th scope="col" className={TABLE.th}>
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {visible.map((r) => {
                const state = balanceState(r);
                const suspended = r.status === "suspended";
                return (
                  <tr key={r.id} className={TABLE.row}>
                    <td className={`${TABLE.td} w-[1%] pr-0`}>
                      <span className="avatar inline-grid" aria-hidden="true">
                        {initialOf(r.name)}
                      </span>
                    </td>
                    <td className={`${TABLE.td} pl-2 !text-left`}>
                      <strong className="block text-[0.95rem] whitespace-nowrap">
                        {r.name}
                      </strong>
                      <small className="text-[0.75rem] text-muted">
                        /restaurant/{r.slug}
                      </small>
                    </td>
                    <td className={TABLE.td}>{r.city}</td>
                    <td className={TABLE.td}>
                      <span
                        className={`font-display text-[1.1rem] ${
                          state === "low"
                            ? "text-[#b8620a]"
                            : "text-burgundy-dark"
                        }`}
                      >
                        {formatPrice(r.balance)}
                      </span>
                    </td>
                    <td className={TABLE.td}>{r.orders}</td>
                    <td className={TABLE.td}>
                      <select
                        value={r.commission}
                        onChange={(e) =>
                          updateCommission(r, Number(e.target.value))
                        }
                        disabled={savingId === r.id}
                        aria-label={`Commission percentage for ${r.name}`}
                        className="rounded-full border border-line bg-white px-3 py-1.5 text-[0.85rem] font-semibold text-ink outline-none transition focus:border-burgundy disabled:opacity-50"
                      >
                        {COMMISSION_OPTIONS.map((p) => (
                          <option key={p} value={p}>
                            {p}%
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className={TABLE.td}>{r.joined}</td>
                    <td className={TABLE.td}>
                      <StatusBadge state={state} />
                    </td>
                    <td className={TABLE.td}>
                      <div className="flex items-center justify-center gap-2">
                        <Link
                          href={`/admin/restaurants/${r.slug}`}
                          className={`${OUTLINE.base} ${OUTLINE.view}`}
                          aria-label={`View ${r.name}`}
                        >
                          View
                        </Link>
                        <button
                          type="button"
                          className={`${OUTLINE.base} ${suspended ? OUTLINE.go : OUTLINE.stop}`}
                          aria-label={`${suspended ? "Reactivate" : "Suspend"} ${r.name}`}
                          onClick={() => setConfirm(r)}
                        >
                          {suspended ? "Reactivate" : "Suspend"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {visible.length === 0 && (
                <tr>
                  <td
                    colSpan={9}
                    className="px-4 py-7 text-center text-muted !pl-4"
                  >
                    {emptyText}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {confirm && (
        <Dialog
          title={
            reactivating
              ? "Reactivate this restaurant?"
              : "Suspend this restaurant?"
          }
          subtitle={confirm.name}
          onClose={() => setConfirm(null)}
          note={
            reactivating
              ? "Its deals will show to customers again and it can take orders."
              : "Its deals will be hidden from customers and it cannot take new orders until you reactivate it."
          }
          actions={
            <>
              <button
                type="button"
                className="btn btn-orange"
                onClick={applyConfirm}
              >
                {reactivating ? "Yes, reactivate" : "Yes, suspend"}
              </button>

              <button
                type="button"
                className="text-btn"
                onClick={() => setConfirm(null)}
              >
                Cancel
              </button>
            </>
          }
        />
      )}

      {toast && (
        <div
          role="status"
          className="fixed bottom-7 left-1/2 z-[120] -translate-x-1/2 animate-[rise_0.25s_ease] rounded-full bg-burgundy px-5 py-3 text-[0.88rem] text-white shadow-[0_8px_24px_rgba(0,0,0,0.25)]"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
