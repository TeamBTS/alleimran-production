"use client";
// Location: app/wallet-handler/(panel)/transactions/page.js

import { useState, useEffect, useContext } from "react";
import Link from "next/link";
import axios from "axios";
import AppContext from "../../../appcontext/AppContext";
import walletBanner from "../../../src/images/wallet-handler/wallet-requests-banner.png";

// KYC status mapping
const KYC_STATE = {
  approved: "active",
  rejected: "rejected",
  submitted: "pending",
};

const KYC_BANNER = {
  incomplete: {
    title: "Complete your KYC",
    text: "Upload your documents and add your payment accounts to start handling withdrawals.",
    button: "Start KYC",
  },
  pending: {
    title: "KYC is under review",
    text: "The admin is reviewing your documents. You can start working as soon as it is approved.",
    button: "View KYC",
  },
  rejected: {
    title: "KYC was rejected",
    text: "Check the reason given by the admin and submit your documents again.",
    button: "Resubmit KYC",
  },
};

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const TYPE_TABS = [
  { value: "all", label: "All" },
  { value: "withdrawal", label: "Withdrawals" },
  { value: "settlement", label: "Settlements" },
];

const EMPTY_TOTALS = {
  credited: 0,
  commission: 0,
  settled: 0,
};

const rs = (n) => `Rs. ${Number(n || 0).toLocaleString("en-PK")}`;

const formatDate = (iso) => {
  const d = new Date(iso);
  return `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
};

const formatDateTime = (iso) => {
  const d = new Date(iso);

  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const monthLabel = (key) => {
  const [y, m] = key.split("-");
  return `${MONTHS[Number(m) - 1]} ${y}`;
};

export default function TransactionsPage() {
  const { baseUrl, handlerToken } = useContext(AppContext);

  const [kyc, setKyc] = useState(null);
  const [entries, setEntries] = useState([]);
  const [totals, setTotals] = useState(EMPTY_TOTALS);
  const [months, setMonths] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  const [type, setType] = useState("all");
  const [month, setMonth] = useState("all");

  const kycState = KYC_STATE[kyc] || "incomplete";
  const isActive = kycState === "active";
  const banner = KYC_BANNER[kycState];

  const getToken = () => handlerToken || localStorage.getItem("handlerToken");

  const authHeaders = () => ({
    Authorization: `Bearer ${getToken()}`,
    Accept: "application/json",
  });

  const getLedger = (pageNo) =>
    axios.get(`${baseUrl}/handler/wallet/ledger`, {
      params: {
        type,
        month: month === "all" ? "" : month,
        page: pageNo,
      },
      headers: authHeaders(),
    });

  // Fetch transactions
  useEffect(() => {
    if (!getToken()) {
      setError("Please login first.");
      setLoading(false);
      return;
    }

    let ignore = false;
    setLoading(true);
    setError("");

    getLedger(1)
      .then((res) => {
        if (ignore) return;

        setKyc(res.data.kyc_status);
        setEntries(res.data.entries);
        setTotals(res.data.totals);
        setMonths(res.data.months);
        setHasMore(res.data.hasMore);
        setPage(1);
      })
      .catch(
        (err) =>
          !ignore &&
          setError(
            err.response?.data?.message || "Unable to load transactions.",
          ),
      )
      .finally(() => !ignore && setLoading(false));

    return () => {
      ignore = true;
    };
  }, [type, month, reload, baseUrl, handlerToken]);

  function loadMore() {
    setLoadingMore(true);

    getLedger(page + 1)
      .then((res) => {
        setEntries((prev) => [...prev, ...res.data.entries]);

        setHasMore(res.data.hasMore);
        setPage(page + 1);
      })
      .catch((err) =>
        setError(
          err.response?.data?.message || "Unable to load more transactions.",
        ),
      )
      .finally(() => setLoadingMore(false));
  }

  function clearFilters() {
    setType("all");
    setMonth("all");
  }

  // Error state
  if (error && !kyc)
    return (
      <div className="mx-auto max-w-6xl rounded-2xl border border-line bg-white px-4 py-8 text-center text-sm text-red-700">
        <p role="alert">{error}</p>

        <button
          type="button"
          onClick={() => setReload((n) => n + 1)}
          className="btn btn-sm mt-3"
        >
          Try Again
        </button>
      </div>
    );

  if (!kyc)
    return <p className="py-16 text-center text-burgundy">Loading...</p>;

  return (
    <div className="mx-auto grid max-w-6xl gap-5 pb-8 lg:gap-6">
      {/* PAGE BANNER */}
      <section className="relative isolate flex min-h-[190px] items-center overflow-hidden rounded-[28px] border border-[#F3DCD2] bg-beige px-5 py-6 shadow-[0_5px_18px_rgba(122,31,43,0.06)] sm:min-h-[210px] sm:px-8 md:min-h-[230px] md:px-10">
        <img
          src={walletBanner.src}
          alt="Wallet and coins"
          className="absolute inset-0 -z-10 h-full w-full object-cover object-center"
        />

        <div className="relative z-10 max-w-[65%] sm:max-w-[58%]">
          <span className="inline-flex items-center gap-2 rounded-full bg-burgundy px-3.5 py-2 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm sm:text-xs">
            <svg
              viewBox="0 0 24 24"
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M4 7.5h15a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h13" />
              <path d="M16 12h5M17 15h.01" />
            </svg>
            Wallet Activity
          </span>

          <h1 className="mt-4 font-display text-2xl font-bold leading-tight text-burgundy-dark sm:text-3xl md:text-4xl">
            Your Transactions
          </h1>

          <p className="mt-2 max-w-sm text-xs leading-relaxed text-ink sm:text-sm md:text-base">
            Track your earnings, commissions and settlements.
          </p>
        </div>
      </section>

      {/* KYC LOCKED STATE */}
      {!isActive && (
        <section className="rounded-3xl border border-line bg-white p-5 shadow-sm md:flex md:items-center md:justify-between md:gap-8 md:p-8">
          <div className="min-w-0">
            <span className="inline-block rounded-full bg-golden/25 px-3 py-1 text-xs font-semibold text-burgundy-dark">
              Transactions are locked
            </span>

            <h2 className="mt-3 font-display text-xl text-burgundy-dark md:text-2xl">
              {banner.title}
            </h2>

            <p className="mt-1 max-w-xl text-sm text-muted">{banner.text}</p>
          </div>

          <Link
            href="/wallet-handler/kyc"
            className="btn mt-5 w-full md:mt-0 md:w-auto md:px-8"
          >
            {banner.button}
          </Link>
        </section>
      )}

      {isActive && (
        <>
          {/* SUMMARY CARDS */}
          <section
            aria-label="Transaction totals"
            className="grid grid-cols-3 gap-2.5 sm:gap-4"
          >
            {/* Credited */}
            <div className="relative min-w-0 rounded-3xl border border-[#F0DFD9] bg-[#FFFAF7] p-3 shadow-[0_4px_14px_rgba(122,31,43,0.05)] sm:flex sm:items-center sm:gap-3 sm:p-4">
              <div className="mx-auto mb-2 flex size-11 items-center justify-center rounded-full bg-[#F9DFDE] text-burgundy sm:mx-0 sm:mb-0 sm:size-16">
                <svg
                  viewBox="0 0 24 24"
                  className="size-6 sm:size-8"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4 7h15a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h13" />
                  <path d="M16 12h5M17 15h.01" />
                </svg>
              </div>

              <div className="min-w-0 text-center sm:text-left">
                <p className="truncate font-display text-sm font-bold text-burgundy-dark sm:text-lg md:text-2xl">
                  {rs(totals.credited)}
                </p>
                <p className="mt-1 text-[11px] text-muted sm:text-sm">
                  Credited
                </p>
              </div>

              <span className="absolute right-2 top-2 text-emerald-700">
                <svg
                  viewBox="0 0 24 24"
                  className="size-4 sm:size-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m3 17 6-6 4 4 8-9" />
                  <path d="M15 6h6v6" />
                </svg>
              </span>
            </div>

            {/* Commission */}
            <div className="relative min-w-0 rounded-3xl border border-[#F0DFD9] bg-[#FFFAF7] p-3 shadow-[0_4px_14px_rgba(122,31,43,0.05)] sm:flex sm:items-center sm:gap-3 sm:p-4">
              <div className="mx-auto mb-2 flex size-11 items-center justify-center rounded-full bg-[#F9DFDE] text-burgundy sm:mx-0 sm:mb-0 sm:size-16">
                <svg
                  viewBox="0 0 24 24"
                  className="size-6 sm:size-8"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" />
                  <path d="M9 8h6M9 12h6M9 16h3" />
                </svg>
              </div>

              <div className="min-w-0 text-center sm:text-left">
                <p className="truncate font-display text-sm font-bold text-burgundy-dark sm:text-lg md:text-2xl">
                  {rs(totals.commission)}
                </p>
                <p className="mt-1 text-[11px] text-muted sm:text-sm">
                  Commission
                </p>
              </div>

              <span className="absolute right-2 top-2 text-amber-500">
                <svg
                  viewBox="0 0 24 24"
                  className="size-4 sm:size-5"
                  fill="currentColor"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path
                    d="M12 7v6m0 3h.01"
                    stroke="white"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </div>

            {/* Settled */}
            <div className="relative min-w-0 rounded-3xl border border-[#F0DFD9] bg-[#FFFAF7] p-3 shadow-[0_4px_14px_rgba(122,31,43,0.05)] sm:flex sm:items-center sm:gap-3 sm:p-4">
              <div className="mx-auto mb-2 flex size-11 items-center justify-center rounded-full bg-[#F9DFDE] text-burgundy sm:mx-0 sm:mb-0 sm:size-16">
                <svg
                  viewBox="0 0 24 24"
                  className="size-6 sm:size-8"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 9 12 4l9 5H3Z" />
                  <path d="M5 10v8m4-8v8m6-8v8m4-8v8M3 20h18" />
                </svg>
              </div>

              <div className="min-w-0 text-center sm:text-left">
                <p className="truncate font-display text-sm font-bold text-burgundy-dark sm:text-lg md:text-2xl">
                  {rs(totals.settled)}
                </p>
                <p className="mt-1 text-[11px] text-muted sm:text-sm">
                  Settled
                </p>
              </div>

              <span className="absolute right-2 top-2 text-emerald-700">
                <svg
                  viewBox="0 0 24 24"
                  className="size-4 sm:size-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path d="m8 12 3 3 5-6" />
                </svg>
              </span>
            </div>
          </section>

          {/* TRANSACTION HISTORY */}
          <section className="space-y-4">
            {/* FILTER TABS */}
            <div
              className="grid grid-cols-3 overflow-hidden rounded-full border border-[#F0DFD9] bg-[#FFFAF7] p-1 shadow-[0_4px_14px_rgba(122,31,43,0.06)]"
              role="group"
              aria-label="Filter by type"
            >
              {TYPE_TABS.map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setType(tab.value)}
                  aria-pressed={type === tab.value}
                  className={`flex min-h-12 items-center justify-center gap-1.5 rounded-full px-1.5 text-[11px] font-bold transition-all sm:gap-2 sm:px-4 sm:text-sm ${
                    type === tab.value
                      ? "bg-burgundy text-white shadow-md"
                      : "text-burgundy-dark hover:bg-[#F9E9E4]"
                  }`}
                >
                  {tab.value === "all" && (
                    <svg
                      viewBox="0 0 24 24"
                      className="size-4 shrink-0 sm:size-5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    >
                      <path d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                  )}

                  {tab.value === "withdrawal" && (
                    <svg
                      viewBox="0 0 24 24"
                      className="size-4 shrink-0 sm:size-5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 3v13m-5-5 5 5 5-5M5 21h14" />
                    </svg>
                  )}

                  {tab.value === "settlement" && (
                    <svg
                      viewBox="0 0 24 24"
                      className="size-4 shrink-0 sm:size-5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M3 9 12 4l9 5H3Z" />
                      <path d="M5 10v8m4-8v8m6-8v8m4-8v8M3 20h18" />
                    </svg>
                  )}

                  <span>{tab.label}</span>
                </button>
              ))}
            </div>

            {/* MONTH FILTER */}
            <div className="relative">
              <label htmlFor="month" className="sr-only">
                Select month
              </label>

              <div className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-burgundy">
                <svg
                  viewBox="0 0 24 24"
                  className="size-5 sm:size-6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="5" width="18" height="16" rx="2" />
                  <path d="M16 3v4M8 3v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 17h.01" />
                </svg>
              </div>

              <select
                id="month"
                name="month"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="h-14 w-full appearance-none rounded-full border border-[#F4DED3] bg-[#FCE5D8] pl-12 pr-12 text-sm font-bold text-burgundy-dark outline-none transition focus:border-burgundy focus:ring-2 focus:ring-burgundy/10 sm:h-16 sm:pl-14 sm:text-base"
              >
                <option value="all">All months</option>

                {months.map((key) => (
                  <option key={key} value={key}>
                    {monthLabel(key)}
                  </option>
                ))}
              </select>

              <div className="pointer-events-none absolute inset-y-0 right-5 flex items-center text-burgundy">
                <svg
                  viewBox="0 0 24 24"
                  className="size-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </div>
            </div>

            {/* LOADING */}
            {loading && (
              <p className="rounded-2xl bg-white py-10 text-center text-sm font-medium text-burgundy">
                Loading transactions...
              </p>
            )}

            {/* ERROR */}
            {error && (
              <p
                role="alert"
                className="rounded-2xl bg-white py-4 text-center text-sm text-red-700"
              >
                {error}
              </p>
            )}

            {/* EMPTY STATE */}
            {!loading && !error && entries.length === 0 && (
              <div className="grid justify-items-center gap-3 rounded-3xl border border-[#F0DFD9] bg-[#FFFAF7] px-4 py-12 text-center">
                <div className="flex size-14 items-center justify-center rounded-full bg-[#F9DFDE] text-burgundy">
                  <svg
                    viewBox="0 0 24 24"
                    className="size-7"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <rect x="3" y="5" width="18" height="15" rx="2" />
                    <path d="M7 10h10M7 14h6" />
                  </svg>
                </div>

                <p className="font-display text-lg font-bold text-burgundy-dark">
                  No transactions found
                </p>

                <p className="text-sm text-muted">
                  {type === "all" && month === "all"
                    ? "Completed withdrawals and admin payments will show up here."
                    : "Nothing matches these filters."}
                </p>

                {(type !== "all" || month !== "all") && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="ghost-btn"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            )}

            {/* TRANSACTION CARDS */}
            {!loading && !error && entries.length > 0 && (
              <>
                <ul className="grid gap-3.5">
                  {entries.map((e) => (
                    <li
                      key={`${e.type}-${e.id}`}
                      className="rounded-[26px] border border-[#F0DFD9] bg-[#FFFAF7] p-3.5 shadow-[0_4px_16px_rgba(122,31,43,0.055)] sm:p-5"
                    >
                      <div className="flex items-center gap-3 sm:gap-5">
                        {/* LEFT ICON */}
                        <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-[#F9DFDE] text-burgundy sm:size-[76px]">
                          {e.type === "withdrawal" ? (
                            <svg
                              viewBox="0 0 24 24"
                              className="size-7 sm:size-9"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M4 7h15a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h13" />
                              <path d="M16 12h5M17 15h.01" />
                            </svg>
                          ) : (
                            <svg
                              viewBox="0 0 24 24"
                              className="size-7 sm:size-9"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M3 9 12 4l9 5H3Z" />
                              <path d="M5 10v8m4-8v8m6-8v8m4-8v8M3 20h18" />
                            </svg>
                          )}
                        </div>

                        {/* MIDDLE DETAILS */}
                        <div className="min-w-0 flex-1">
                          <h3 className="font-display text-sm font-bold leading-snug text-burgundy-dark sm:text-lg md:text-xl">
                            {e.type === "withdrawal"
                              ? "Customer Withdrawal"
                              : "Admin Settlement"}
                          </h3>

                          <p className="mt-1 text-xs text-muted sm:text-sm">
                            {formatDateTime(e.date)}
                          </p>

                          {e.type === "withdrawal" ? (
                            <p className="mt-1 text-xs text-muted sm:text-sm">
                              Commission: {rs(e.commission)}
                            </p>
                          ) : (
                            <p className="mt-1 break-all text-xs text-muted sm:text-sm">
                              Ref: {e.reference || "—"}
                            </p>
                          )}
                        </div>

                        {/* RIGHT AMOUNT */}
                        <div className="flex shrink-0 flex-col items-end gap-2 text-right">
                          <p
                            className={`font-display text-sm font-bold sm:text-lg md:text-xl ${
                              e.type === "withdrawal"
                                ? "text-emerald-700"
                                : "text-rose-700"
                            }`}
                          >
                            {e.type === "withdrawal" ? "+" : "−"}
                            {rs(e.amount)}
                          </p>

                          <span
                            className={`rounded-full px-2 py-1 text-[9px] font-bold sm:px-3 sm:text-xs ${
                              e.type === "withdrawal"
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-rose-100 text-rose-700"
                            }`}
                          >
                            {e.type === "withdrawal"
                              ? "Withdrawal"
                              : "Settlement"}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>

                {/* DESKTOP TABLE */}
                <div className="hidden overflow-hidden rounded-2xl border border-line bg-white md:block">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-burgundy text-white">
                      <tr>
                        <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide">
                          Date
                        </th>
                        <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide">
                          Details
                        </th>
                        <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide">
                          Type
                        </th>
                        <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide">
                          Sent
                        </th>
                        <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide">
                          Commission
                        </th>
                        <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide">
                          Amount
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {entries.map((e) => (
                        <tr
                          key={`${e.type}-${e.id}`}
                          className="border-t border-line transition-colors hover:bg-[#FCF8F6]"
                        >
                          <td className="whitespace-nowrap px-4 py-3.5 text-muted">
                            {formatDate(e.date)}
                          </td>

                          <td className="px-4 py-3.5">
                            <p className="font-semibold text-ink">
                              {e.type === "withdrawal"
                                ? e.customer || "Customer"
                                : "Admin settlement"}
                            </p>

                            {e.reference && (
                              <p className="text-xs text-muted">
                                Ref: {e.reference}
                              </p>
                            )}
                          </td>

                          <td className="px-4 py-3.5 text-muted">
                            {e.type === "withdrawal"
                              ? "Withdrawal"
                              : "Settlement"}
                          </td>

                          <td className="whitespace-nowrap px-4 py-3.5">
                            {e.type === "withdrawal" ? rs(e.sent) : "—"}
                          </td>

                          <td className="whitespace-nowrap px-4 py-3.5">
                            {e.type === "withdrawal" ? rs(e.commission) : "—"}
                          </td>

                          <td
                            className={`whitespace-nowrap px-4 py-3.5 font-display text-base font-semibold ${
                              e.type === "withdrawal"
                                ? "text-emerald-700"
                                : "text-rose-700"
                            }`}
                          >
                            {e.type === "withdrawal" ? "+" : "−"}
                            {rs(e.amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* LOAD MORE */}
                {hasMore && (
                  <div className="flex justify-center pt-2">
                    <button
                      type="button"
                      onClick={loadMore}
                      disabled={loadingMore}
                      className="flex min-h-12 w-full max-w-[245px] items-center justify-center gap-3 rounded-full bg-burgundy px-8 py-3 text-sm font-bold text-white shadow-[0_5px_14px_rgba(122,31,43,0.2)] transition hover:bg-burgundy-dark disabled:cursor-not-allowed disabled:opacity-60 sm:min-h-14 sm:text-base"
                    >
                      {loadingMore ? "Loading..." : "Load More"}

                      {!loadingMore && (
                        <svg
                          viewBox="0 0 24 24"
                          className="size-5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="m6 9 6 6 6-6" />
                        </svg>
                      )}
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        </>
      )}
    </div>
  );
}
