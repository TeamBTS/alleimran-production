"use client";
// Location: app/(guest-user)/restaurant/[slug]/wallet/transactions/page.js

import { useEffect, useState, useContext } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import AppContext from "../../../../../appcontext/AppContext";
import TransactionRow from "../../../../../src/components/customer/TransactionRow";

// key backend ke filter se match karti hai (all | cashback | withdrawal)
const FILTERS = [
  { key: "all", label: "All" },
  { key: "cashback", label: "Cashback" },
  { key: "withdrawal", label: "Withdrawals" },
];

export default function TransactionsPage() {
  const { baseUrl, customerToken } = useContext(AppContext);
  const { slug } = useParams();
  const router = useRouter();

  const [filter, setFilter] = useState("all");
  const [transactions, setTransactions] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0); // Try Again ke liye

  const getPage = (pageNo) => {
    const token = customerToken || localStorage.getItem("customerToken");

    if (!token) {
      router.replace(`/restaurant/${slug}/login`);
      return Promise.reject(new Error("No token"));
    }

    return axios.get(`${baseUrl}/customer/transactions`, {
      params: { filter, page: pageNo },
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
    });
  };

  // filter badalne par list dobara pehle page se
  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError("");

    getPage(1)
      .then((res) => {
        if (ignore || !res.data.success) return;
        setTransactions(res.data.transactions);
        setHasMore(res.data.hasMore);
        setPage(1);
      })
      .catch((error) => {
        if (!ignore && error.response)
          setError(
            error.response.data?.message || "Unable to load transactions.",
          );
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [filter, baseUrl, customerToken, reload]);

  const loadMore = () => {
    setLoadingMore(true);

    getPage(page + 1)
      .then((res) => {
        if (!res.data.success) return;
        setTransactions((prev) => [...prev, ...res.data.transactions]);
        setHasMore(res.data.hasMore);
        setPage(page + 1);
      })
      .catch((error) =>
        setError(
          error.response?.data?.message || "Unable to load more transactions.",
        ),
      )
      .finally(() => setLoadingMore(false));
  };

  return (
    <main className="mx-auto w-full max-w-2xl space-y-4 px-4 pt-4 pb-28 sm:px-6 lg:pb-10">
      <h1 className="font-display text-[1.6rem] text-burgundy-dark">
        Transactions
      </h1>

      {/* ============ FILTER ============ */}
      <div className="no-scrollbar -mx-4 flex gap-2.5 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {FILTERS.map((f) => {
          const on = filter === f.key;
          return (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={`flex-none rounded-xl border px-4 py-2.5 text-[0.82rem] font-bold transition-all active:scale-95 ${
                on
                  ? "border-burgundy bg-burgundy text-beige shadow-[0_6px_16px_rgba(122,31,43,0.35)]"
                  : "border-line bg-white text-burgundy-dark hover:border-burgundy"
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {/* ============ LIST ============ */}
      {loading ? (
        <div className="py-16 text-center text-burgundy">
          Loading transactions...
        </div>
      ) : error && transactions.length === 0 ? (
        <div className="py-16 text-center text-red-700">
          <p>{error}</p>
          <button
            type="button"
            onClick={() => setReload((n) => n + 1)}
            className="btn mt-3"
          >
            Try Again
          </button>
        </div>
      ) : transactions.length === 0 ? (
        <div className="py-16 text-center text-[0.85rem] text-muted">
          No transactions found.
        </div>
      ) : (
        <>
          <ul className="divide-y divide-line overflow-hidden rounded-[22px] border border-line bg-white shadow-[0_8px_24px_rgba(122,31,43,0.08)]">
            {transactions.map((tx) => (
              <TransactionRow key={tx.id} tx={tx} />
            ))}
          </ul>

          {error && (
            <p className="text-center text-[0.82rem] text-red-700">{error}</p>
          )}

          {hasMore && (
            <div className="text-center">
              <button
                type="button"
                onClick={loadMore}
                disabled={loadingMore}
                className="ghost-btn disabled:opacity-60"
              >
                {loadingMore ? "Loading..." : "Load more"}
              </button>
            </div>
          )}
        </>
      )}
    </main>
  );
}
