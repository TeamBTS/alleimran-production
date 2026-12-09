"use client";
// Location: app/wallet-handler/(panel)/dashboard/page.js

import { useContext, useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";
import {
  ArrowLeftRight,
  ArrowUp,
  Check,
  ChevronRight,
  Clock,
  FileText,
  Percent,
  Wallet,
} from "lucide-react";
import AppContext from "../../../appcontext/AppContext";

// kyc_status approved nahi hai to sirf yeh card dikhta hai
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
  suspended: {
    title: "Account suspended",
    text: "The admin has suspended your account. Please contact the admin to get it reactivated.",
    button: null,
  },
};

// Recent Transactions: payout ka label / chip status se, commission ka hamesha "Earned"
const PAYOUT = {
  completed: {
    label: "Payout Received",
    chip: "Completed",
    style: "bg-emerald-50 text-emerald-700",
  },
  pending: {
    label: "Payout Pending",
    chip: "Pending",
    style: "bg-orange/15 text-orange-dark",
  },
  rejected: {
    label: "Payout Rejected",
    chip: "Rejected",
    style: "bg-burgundy/10 text-burgundy",
  },
};
const COMMISSION = {
  label: "Commission Earned",
  chip: "Earned",
  style: "bg-emerald-50 text-emerald-700",
};

const CARD =
  "rounded-3xl border border-line bg-white p-4 shadow-[0_6px_20px_rgba(122,31,43,0.07)] md:p-6";

const rs = (n) => `Rs. ${Number(n || 0).toLocaleString("en-PK")}`;

// WR-0001
const requestId = (id) => `WR-${String(id).padStart(4, "0")}`;

// "Nov 30, 2026 • 2:15 PM"
const formatDateTime = (value) => {
  const d = new Date(value);
  if (!value || isNaN(d.getTime())) return "";
  const date = d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const time = d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
  return `${date} • ${time}`;
};

export default function DashboardPage() {
  const { baseUrl, handlerToken } = useContext(AppContext);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false); // active / inactive badalte waqt
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (handlerToken) getDashboard();
  }, [handlerToken]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  const getDashboard = () => {
    setLoading(true);
    setError("");

    axios
      .get(`${baseUrl}/handler/dashboard`, {
        headers: { Authorization: `Bearer ${handlerToken}` },
      })
      .then((response) => setData(response.data))
      .catch((err) => {
        console.log(err);
        setError("Could not load your dashboard. Please try again.");
      })
      .finally(() => setLoading(false));
  };

  // Handler khud active / inactive karta hai
  const toggleActive = () => {
    const next = Number(data.handler.is_active) !== 1;
    setSaving(true);

    axios
      .post(
        `${baseUrl}/handler/updateActive`,
        { is_active: next },
        { headers: { Authorization: `Bearer ${handlerToken}` } },
      )
      .then((response) => {
        setData((d) => ({
          ...d,
          handler: { ...d.handler, is_active: response.data.is_active },
        }));
        setToast(next ? "You are active now" : "You are inactive now");
      })
      .catch((err) => {
        console.log(err);
        setToast(err.response?.data?.error || "Could not update your status");
      })
      .finally(() => setSaving(false));
  };

  if (loading)
    return (
      <p className="py-16 text-center text-burgundy" role="status">
        Loading your dashboard...
      </p>
    );

  if (error)
    return (
      <div className="py-16 text-center text-red-600">
        <p>{error}</p>
        <button type="button" className="btn mt-3" onClick={getDashboard}>
          Try again
        </button>
      </div>
    );

  const { handler, stats, pendingRequests, recentTransactions } = data;
  const approved = handler.kyc_status === "approved";
  const active = Number(handler.is_active) === 1;
  const banner = KYC_BANNER[handler.kyc_status] || KYC_BANNER.incomplete;

  const cards = [
    {
      label: "Commission Earned",
      value: rs(stats.commissionEarned),
      href: "/wallet-handler/wallet",
      icon: Wallet,
      tile: "bg-burgundy/10 text-burgundy",
    },
    {
      label: "Pending Payout",
      value: rs(stats.pendingPayout),
      href: "/wallet-handler/wallet",
      icon: Clock,
      tile: "bg-golden/25 text-amber-800",
    },
    {
      label: "Total Received",
      value: rs(stats.totalReceived),
      href: "/wallet-handler/transactions",
      icon: Check,
      tile: "bg-emerald-100 text-emerald-700",
    },
    {
      label: "Total Requests",
      value: String(stats.totalRequests),
      href: "/wallet-handler/requests",
      icon: FileText,
      tile: "bg-violet-100 text-violet-700",
    },
  ];

  return (
    <div className="mx-auto grid max-w-6xl gap-4 lg:grid-cols-2 lg:gap-6">
      {/* Welcome */}
      <section className="flex items-center justify-between gap-3 lg:col-span-2">
        <div className="min-w-0">
          <p className="text-sm text-stone-600 md:text-base">Welcome back,</p>
          <h1 className="truncate font-display text-[1.9rem] leading-tight text-burgundy md:text-4xl">
            {handler.name}!
          </h1>
          <p className="mt-1 text-[0.8rem] text-muted md:text-sm">
            Here's your wallet handler dashboard overview.
          </p>

          {approved && (
            <>
              <button
                type="button"
                role="switch"
                aria-checked={active}
                disabled={saving}
                onClick={toggleActive}
                className={`mt-3 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-60 ${
                  active
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-line bg-white text-muted"
                }`}
              >
                <span
                  className={`relative h-4 w-7 rounded-full transition-colors ${active ? "bg-emerald-500" : "bg-stone-300"}`}
                >
                  <span
                    className={`absolute top-0.5 size-3 rounded-full bg-white transition-all ${active ? "left-3.5" : "left-0.5"}`}
                  />
                </span>
                {active ? "Active" : "Inactive"}
              </button>
              {!active && (
                <p className="mt-1.5 text-[0.7rem] text-muted">
                  Customers can't choose you while you are inactive.
                </p>
              )}
            </>
          )}
        </div>

        <div
          className="relative grid size-24 flex-none place-items-center md:size-32"
          aria-hidden="true"
        >
          <span className="absolute inset-0 rounded-full bg-golden/25" />
          <span className="absolute top-1 right-2 size-5 rounded-full bg-golden shadow" />
          <span className="absolute bottom-3 left-0 size-3.5 rounded-full bg-golden/80" />
          <Wallet
            className="relative size-12 text-burgundy md:size-16"
            strokeWidth={1.5}
          />
        </div>
      </section>

      {/* KYC approved nahi: sirf yeh card, baqi sab lock */}
      {!approved ? (
        <section className="rounded-3xl border border-line bg-white p-5 shadow-[0_6px_20px_rgba(122,31,43,0.07)] md:flex md:items-center md:justify-between md:gap-8 md:p-8 lg:col-span-2">
          <div className="min-w-0">
            <span className="inline-block rounded-full bg-golden/25 px-3 py-1 text-xs font-semibold text-burgundy-dark">
              Account not active yet
            </span>
            <h2 className="mt-3 font-display text-xl text-burgundy-dark md:text-2xl">
              {banner.title}
            </h2>
            <p className="mt-1 max-w-xl text-sm text-muted">{banner.text}</p>
            {handler.kyc_status === "rejected" && handler.reason && (
              <p className="mt-2 max-w-xl rounded-xl bg-burgundy/10 px-3 py-2 text-sm text-burgundy-dark">
                Reason: {handler.reason}
              </p>
            )}
          </div>
          {banner.button && (
            <Link
              href="/wallet-handler/kyc"
              className="btn mt-5 w-full md:mt-0 md:w-auto md:flex-none md:px-8"
            >
              {banner.button}
            </Link>
          )}
        </section>
      ) : (
        <>
          {/* Stat cards */}
          <section
            aria-label="Summary"
            className="grid grid-cols-2 gap-3 lg:col-span-2 lg:grid-cols-4 lg:gap-6"
          >
            {cards.map((c) => (
              <Link
                key={c.label}
                href={c.href}
                className="flex items-center gap-2 rounded-2xl border border-line bg-white p-2.5 shadow-[0_6px_20px_rgba(122,31,43,0.07)] transition-colors hover:border-burgundy md:gap-3 md:p-4"
              >
                <span
                  className={`grid size-9 flex-none place-items-center rounded-xl md:size-12 ${c.tile}`}
                >
                  <c.icon className="size-[1.1rem] md:size-6" strokeWidth={2} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[0.68rem] leading-tight text-muted md:text-sm">
                    {c.label}
                  </span>
                  <span className="mt-0.5 block font-display text-[0.9rem] leading-tight text-ink md:text-xl">
                    {c.value}
                  </span>
                </span>
                <ChevronRight className="size-3.5 flex-none text-muted md:size-4" />
              </Link>
            ))}
          </section>

          {/* Handler commission */}
          <section className="flex items-center gap-3 rounded-2xl border border-golden/40 bg-linear-to-r from-golden/30 via-golden/15 to-beige px-4 py-4 md:px-6 lg:col-span-2">
            <span className="grid size-14 flex-none place-items-center rounded-2xl bg-burgundy text-beige">
              <Percent className="size-7" strokeWidth={2.2} />
            </span>
            <div className="min-w-0">
              <p className="text-sm text-burgundy-dark">Handler Commission</p>
              <p className="font-display text-[2rem] leading-none text-burgundy">
                {data.commissionPercent}%
              </p>
            </div>
            <p className="ml-auto max-w-[8.5rem] border-l border-golden/60 pl-3 font-display text-[0.95rem] leading-tight text-burgundy-dark italic">
              Earn more with All-e-Imran!
            </p>
          </section>

          {/* Pending customer payout requests */}
          <section className={CARD}>
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="flex min-w-0 items-center gap-2 text-[0.85rem] font-bold text-burgundy md:text-lg">
                <Clock className="size-5 flex-none" strokeWidth={2} />
                Pending Customer Payout Requests
              </h2>
              <Link
                href="/wallet-handler/requests"
                className="flex-none text-[0.78rem] font-semibold text-burgundy hover:underline"
              >
                View All
              </Link>
            </div>

            {pendingRequests.length === 0 ? (
              <p className="rounded-xl bg-beige px-4 py-6 text-center text-sm text-muted">
                No pending requests right now.
              </p>
            ) : (
              <div className="overflow-hidden rounded-xl border border-line text-[0.74rem] md:text-sm">
                <div className="grid grid-cols-[1.05fr_1fr_1.45fr_auto] items-center gap-2 bg-beige px-3 py-2 font-semibold text-muted">
                  <span>Request ID</span>
                  <span>Amount</span>
                  <span>Requested On</span>
                  <span className="text-center">Action</span>
                </div>
                {pendingRequests.map((r) => (
                  <div
                    key={r.id}
                    className="grid grid-cols-[1.05fr_1fr_1.45fr_auto] items-center gap-2 border-t border-line px-3 py-2.5"
                  >
                    <span className="font-bold text-burgundy">
                      {requestId(r.id)}
                    </span>
                    <span className="font-semibold text-ink">
                      {rs(r.amount)}
                    </span>
                    <span className="text-muted">
                      {formatDateTime(r.created_at)}
                    </span>
                    <Link
                      href="/wallet-handler/requests"
                      className="rounded-lg bg-burgundy px-3 py-1.5 text-[0.72rem] font-semibold text-beige transition-colors hover:bg-burgundy-dark"
                    >
                      View
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Recent transactions */}
          <section className={CARD}>
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="flex min-w-0 items-center gap-2 text-[0.85rem] font-bold text-burgundy md:text-lg">
                <ArrowLeftRight className="size-5 flex-none" strokeWidth={2} />
                Recent Transactions
              </h2>
              <Link
                href="/wallet-handler/transactions"
                className="flex-none text-[0.78rem] font-semibold text-burgundy hover:underline"
              >
                View All
              </Link>
            </div>

            {recentTransactions.length === 0 ? (
              <p className="rounded-xl bg-beige px-4 py-6 text-center text-sm text-muted">
                No transactions yet.
              </p>
            ) : (
              <ul className="divide-y divide-line">
                {recentTransactions.map((t) => {
                  const info =
                    t.type === "commission"
                      ? COMMISSION
                      : PAYOUT[t.status] || PAYOUT.pending;
                  const credited =
                    t.type === "commission" || t.status === "completed";
                  const Icon = credited ? ArrowUp : Clock;

                  return (
                    <li
                      key={t.key}
                      className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <span
                        className={`grid size-9 flex-none place-items-center rounded-full ${
                          credited
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-beige text-burgundy"
                        }`}
                      >
                        <Icon className="size-4" strokeWidth={2.4} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[0.82rem] font-semibold text-ink">
                          {info.label}
                        </span>
                        <span className="block text-[0.7rem] text-muted">
                          {formatDateTime(t.date)}
                        </span>
                      </span>
                      <span className="flex flex-none flex-col items-end gap-1">
                        <span
                          className={`text-[0.82rem] font-bold ${credited ? "text-emerald-700" : "text-ink"}`}
                        >
                          {credited ? "+ " : ""}
                          {rs(t.amount)}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[0.65rem] font-semibold ${info.style}`}
                        >
                          {info.chip}
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </>
      )}

      {toast && (
        <div
          role="status"
          className="fixed bottom-24 left-1/2 z-[120] -translate-x-1/2 rounded-full bg-burgundy px-5 py-3 text-[0.88rem] text-white shadow-[0_8px_24px_rgba(0,0,0,0.25)] lg:bottom-7"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
