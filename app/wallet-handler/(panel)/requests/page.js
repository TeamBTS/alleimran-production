"use client";
// Location: app/wallet-handler/(panel)/requests/page.js (import paths apni file ki jagah ke hisaab se theek karna)

import { useState, useEffect, useContext, useRef } from "react";
import Link from "next/link";
import axios from "axios";
import AppContext from "../../../appcontext/AppContext";
import walletBanner from "../../../src/images/wallet-handler/wallet-requests-banner.png";

// kyc_status (DB) -> screen ki state. approved = active, baqi sab par requests lock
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

// value = screen ki tab, status = API ka status (all ke liye undefined = param nahi jata), count = summary ka key
const TABS = [
  { value: "all", label: "All Requests", status: undefined, count: null },
  {
    value: "waiting",
    label: "Pending",
    status: "pending",
    count: "pending_count",
  },
  {
    value: "completed",
    label: "Completed",
    status: "completed",
    count: "completed_count",
  },
  {
    value: "rejected",
    label: "Rejected",
    status: "rejected",
    count: "rejected_count",
  },
];

// Small inline icons: size follows the parent's text size, colour follows the parent's text colour
const icon = (children) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="size-[1em] flex-none"
  >
    {children}
  </svg>
);

const ICON = {
  user: icon(
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </>,
  ),
  calendar: icon(
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M8 3v4M16 3v4M3 10h18" />
    </>,
  ),
  clock: icon(
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>,
  ),
  check: icon(
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12 3 3 5-6" />
    </>,
  ),
  x: icon(
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m9 9 6 6M15 9l-6 6" />
    </>,
  ),
  eye: icon(
    <>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </>,
  ),
  file: icon(
    <>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5" />
    </>,
  ),
};

// glyph + text dono, taky sirf colour par depend na ho
const STATUS_CHIP = {
  waiting: {
    label: "Pending",
    icon: ICON.clock,
    style: "border-orange/40 bg-orange/10 text-orange-dark",
  },
  completed: {
    label: "Completed",
    icon: ICON.check,
    style: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  rejected: {
    label: "Rejected",
    icon: ICON.x,
    style: "border-burgundy/25 bg-burgundy/10 text-burgundy",
  },
};

const EMPTY_TEXT = {
  all: "You have no requests yet.",
  waiting: "No requests are waiting for you right now.",
  completed: "No completed requests yet.",
  rejected: "You have not rejected any requests.",
};

const MAX_PROOF_MB = 5;

const rs = (n) => `Rs. ${n.toLocaleString("en-PK")}`;
const last4 = (n) => n.slice(-4);
const dateOnly = (iso) =>
  new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
const timeOnly = (iso) =>
  new Date(iso).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });

// backend ki row ko screen ki shakl mein
const toRequest = (t) => ({
  id: t.id,
  number: `WR-${String(t.id).padStart(4, "0")}`,
  status: t.status === "pending" ? "waiting" : t.status,
  customer: t.customer.email || "Customer",
  amount: t.amount,
  sendAmount: t.net_amount,
  commission: t.commission_amount,
  account: {
    type: t.customer.walletType === "bank" ? "Bank" : "Mobile Wallet",
    name: t.customer.walletName || "—",
    title: t.customer.acc_title || "—",
    number: t.customer.acc_number || "—",
  },
  date: dateOnly(t.created_at),
  time: timeOnly(t.created_at),
  txnId: t.transaction_id || "—",
  proofPath: t.payment_proof,
  rejectReason: t.reason,
  doneDate: dateOnly(t.updated_at),
  doneTime: timeOnly(t.updated_at),
});

export default function RequestsPage() {
  const { baseUrl, baseUrlForFile, handlerToken } = useContext(AppContext);

  const [summary, setSummary] = useState(null); // kyc_status aur tab counts
  const [requests, setRequests] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  const [tab, setTab] = useState("waiting"); // page seedha Pending par khulta hai
  const [selectedId, setSelectedId] = useState(null);

  // Detail sheet state
  const [mode, setMode] = useState("send"); // "send" | "reject"
  const [proofFile, setProofFile] = useState(null);
  const [txnId, setTxnId] = useState("");
  const [reason, setReason] = useState("");
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const closeRef = useRef(null);

  const kycState = KYC_STATE[summary?.kyc_status] || "incomplete";
  const isActive = kycState === "active";
  const banner = KYC_BANNER[kycState];

  const selected = requests.find((r) => r.id === selectedId);

  const fileUrl = (path) =>
    path
      ? `${baseUrlForFile.replace(/\/$/, "")}/${path.replace(/^\/+/, "")}`
      : "";
  const proofUrl = fileUrl(selected?.proofPath);

  // All tab ka count teeno counts ka jama
  const tabCount = (t) =>
    t.count
      ? Number(summary[t.count] || 0)
      : TABS.filter((x) => x.count).reduce(
          (sum, x) => sum + Number(summary[x.count] || 0),
          0,
        );

  const getToken = () => handlerToken || localStorage.getItem("handlerToken");
  const authHeaders = () => ({
    Authorization: `Bearer ${getToken()}`,
    Accept: "application/json",
  });

  const loadSummary = () =>
    axios
      .get(`${baseUrl}/handler/withdraw-summary`, { headers: authHeaders() })
      .then((res) => setSummary(res.data.summary))
      .catch((err) =>
        setError(
          err.response?.data?.message || "Unable to load your requests.",
        ),
      );

  const getRequests = (pageNo) =>
    axios.get(`${baseUrl}/handler/withdrawals`, {
      params: {
        status: TABS.find((t) => t.value === tab).status,
        page: pageNo,
      },
      headers: authHeaders(),
    });

  // pehle summary: usi se KYC state aur tab counts aate hain
  useEffect(() => {
    if (!getToken()) {
      setError("Please login first.");
      setLoading(false);
      return;
    }
    loadSummary();
  }, [baseUrl, handlerToken]);

  // tab badalne par (ya action ke baad) list pehle page se
  useEffect(() => {
    if (!isActive) return;

    let ignore = false;
    setLoading(true);
    setError("");

    getRequests(1)
      .then((res) => {
        if (ignore) return;
        setRequests(res.data.withdrawals.map(toRequest));
        setHasMore(res.data.hasMore);
        setPage(1);
      })
      .catch(
        (err) =>
          !ignore &&
          setError(err.response?.data?.message || "Unable to load requests."),
      )
      .finally(() => !ignore && setLoading(false));

    return () => {
      ignore = true;
    };
  }, [tab, reload, isActive, baseUrl]);

  // sheet khulne par Close button par focus, Escape se band
  useEffect(() => {
    if (!selectedId) return;
    const onKey = (e) => e.key === "Escape" && closeSheet();
    window.addEventListener("keydown", onKey);
    closeRef.current?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedId]);

  const loadMore = () => {
    setLoadingMore(true);

    getRequests(page + 1)
      .then((res) => {
        setRequests((prev) => [
          ...prev,
          ...res.data.withdrawals.map(toRequest),
        ]);
        setHasMore(res.data.hasMore);
        setPage(page + 1);
      })
      .catch((err) =>
        setError(
          err.response?.data?.message || "Unable to load more requests.",
        ),
      )
      .finally(() => setLoadingMore(false));
  };

  function openRequest(id) {
    setSelectedId(id);
    setMode("send");
    setProofFile(null);
    setTxnId("");
    setReason("");
    setErrors({});
    setSubmitError("");
    setCopied(false);
  }

  function closeSheet() {
    setSelectedId(null);
  }

  async function copyNumber(number) {
    try {
      await navigator.clipboard.writeText(number);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard not available, ignore
    }
  }

  // complete aur reject ek hi tarah chalte hain: API call, phir sheet band, us tab par jao aur data dobara lo
  // (All tab par ho to wahin rehta hai)
  async function act(action, payload, nextTab) {
    setSubmitting(true);
    setSubmitError("");

    try {
      await axios.post(
        `${baseUrl}/handler/withdrawals/${selected.id}/${action}`,
        payload,
        { headers: authHeaders() },
      );
      closeSheet();
      setTab(tab === "all" ? "all" : nextTab);
      setReload((n) => n + 1);
      loadSummary();
    } catch (err) {
      setSubmitError(
        err.response?.data?.message ||
          "Something went wrong. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handleProofChange(e) {
    const file = e.target.files[0] || null;

    if (file && file.size > MAX_PROOF_MB * 1024 * 1024) {
      setProofFile(null);
      return setErrors({ proof: `File must be under ${MAX_PROOF_MB} MB` });
    }

    setProofFile(file);
    setErrors({ ...errors, proof: "" });
  }

  function handleSubmitProof(e) {
    e.preventDefault();
    if (!proofFile) return setErrors({ proof: "Upload your payment proof" });

    const formData = new FormData();
    formData.append("payment_proof", proofFile);
    if (txnId.trim()) formData.append("transaction_id", txnId.trim());

    act("complete", formData, "completed");
  }

  function handleReject(e) {
    e.preventDefault();
    if (reason.trim().length < 5)
      return setErrors({ reason: "Write a reason (at least 5 characters)" });

    act("reject", { reason: reason.trim() }, "rejected");
  }

  return (
    <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-4 lg:gap-6">
      {/* KYC not approved yet: show only this card and lock everything else */}
      {summary && !isActive && (
        <section className="rounded-3xl border border-line bg-white p-5 shadow-[0_6px_20px_rgba(122,31,43,0.07)] md:flex md:items-center md:justify-between md:gap-8 md:p-8">
          <div className="min-w-0">
            <span className="inline-block rounded-full bg-golden/25 px-3 py-1 text-xs font-semibold text-burgundy-dark">
              Requests are locked
            </span>
            <h2 className="mt-3 font-display text-xl text-burgundy-dark md:text-2xl">
              {banner.title}
            </h2>
            <p className="mt-1 max-w-xl text-sm text-muted">{banner.text}</p>
          </div>
          <Link
            href="/wallet-handler/kyc"
            className="btn mt-5 w-full md:mt-0 md:w-auto md:flex-none md:px-8"
          >
            {banner.button}
          </Link>
        </section>
      )}

      {error && (
        <div className="rounded-2xl border border-line bg-white px-4 py-8 text-center text-sm text-red-700">
          <p>{error}</p>
          <button
            type="button"
            onClick={() => {
              setError("");
              setLoading(true);
              loadSummary();
              setReload((n) => n + 1);
            }}
            className="btn btn-sm mt-3"
          >
            Try Again
          </button>
        </div>
      )}

      {!summary && !error && (
        <p className="py-16 text-center text-burgundy">Loading...</p>
      )}

      {isActive && (
        <>
          {/* Page Heading */}
          <section className="relative flex min-h-[150px] items-center justify-between overflow-hidden rounded-3xl bg-beige px-5 py-6 md:px-8 md:py-8">
            {/* Background Illustration */}
            <img
              src={walletBanner.src}
              alt="Wallet and coins"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />

            {/* Heading Content */}
            <div className="relative z-10 max-w-[65%]">
              <h1 className="font-display text-2xl font-bold text-burgundy-dark md:text-3xl">
                Withdrawal Requests
              </h1>

              <p className="mt-2 text-sm leading-relaxed text-ink md:text-base">
                View and manage customer withdrawal requests.
              </p>
            </div>
          </section>

          {/* Tabs: ek line mein, chhoti screen par side scroll */}
          <div
            role="tablist"
            aria-label="Request status"
            className="flex gap-2 overflow-x-auto pb-1"
          >
            {TABS.map((t) => (
              <button
                key={t.value}
                type="button"
                role="tab"
                aria-selected={tab === t.value}
                onClick={() => setTab(t.value)}
                className={`flex-none whitespace-nowrap rounded-full border px-4 py-2.5 text-sm font-semibold transition-colors ${
                  tab === t.value
                    ? "border-burgundy bg-burgundy text-white shadow-[0_6px_16px_rgba(122,31,43,0.25)]"
                    : "border-line bg-white text-ink hover:border-burgundy"
                }`}
              >
                {t.label} ({tabCount(t)})
              </button>
            ))}
          </div>

          {loading && (
            <p className="py-12 text-center text-burgundy">
              Loading requests...
            </p>
          )}

          {/* Empty state */}
          {!loading && !error && requests.length === 0 && (
            <div className="grid justify-items-center gap-2 rounded-3xl border border-line bg-white px-4 py-12 text-center">
              <p className="font-display text-lg text-burgundy-dark">
                All clear
              </p>
              <p className="text-sm text-muted">{EMPTY_TEXT[tab]}</p>
            </div>
          )}

          {/* Request cards */}
          {!loading && requests.length > 0 && (
            <>
              <ul className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2 xl:grid-cols-3 lg:gap-6">
                {requests.map((r) => {
                  const chip = STATUS_CHIP[r.status];
                  const url = fileUrl(r.proofPath);
                  const isPdf = /\.pdf$/i.test(r.proofPath || "");

                  const detailsBtn = (
                    <button
                      type="button"
                      onClick={() => openRequest(r.id)}
                      className="inline-flex flex-none items-center gap-1.5 whitespace-nowrap rounded-full border border-burgundy px-4 py-2 text-xs font-semibold text-burgundy transition-colors hover:bg-burgundy hover:text-white"
                    >
                      <span className="text-sm">{ICON.eye}</span>
                      View Details
                    </button>
                  );

                  return (
                    <li key={r.id} className="flex min-w-0">
                      <article className="flex w-full min-w-0 flex-col gap-3rounded-3xl border border-burgundy/10 bg-gradient-to-br from-white to-burgundy/5 p-4 shadow-[0_6px_20px_rgba(122,31,43,0.07)] md:p-5">
                        {/* Top: avatar, request + amount, date + status */}
                        <div className="flex items-start gap-3">
                          <div className="grid size-12 flex-none place-items-center rounded-full bg-burgundy/10 text-2xl text-burgundy">
                            {ICON.user}
                          </div>

                          <div className="min-w-0 flex-1">
                            <h3 className="font-display text-base leading-tight text-burgundy-dark">
                              Request #{r.number}
                            </h3>
                            <p className="truncate text-xs text-muted">
                              {r.customer}
                            </p>
                            <p className="mt-1.5 text-xs text-muted">
                              Requested Amount
                            </p>
                            <p className="font-display text-2xl leading-tight text-burgundy-dark">
                              {rs(r.amount)}
                            </p>
                          </div>

                          <div className="flex flex-none flex-col items-end gap-2">
                            <div className="flex items-start gap-1.5 text-xs text-muted">
                              <span className="mt-0.5 text-sm text-burgundy">
                                {ICON.calendar}
                              </span>
                              <p className="leading-snug">
                                {r.date}
                                <br />
                                {r.time}
                              </p>
                            </div>
                            <span
                              className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold ${chip.style}`}
                            >
                              {chip.icon}
                              {chip.label}
                            </span>
                          </div>
                        </div>

                        {/* Handler ko kitna bhejna hai aur commission */}
                        <div className="grid grid-cols-2 gap-3 rounded-2xl bg-beige p-3">
                          <div className="min-w-0">
                            <p className="text-xs text-muted">
                              Send to customer
                            </p>
                            <p className="truncate text-sm font-semibold">
                              {rs(r.sendAmount)}
                            </p>
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs text-muted">
                              Your commission
                            </p>
                            <p className="truncate text-sm font-semibold text-burgundy">
                              {rs(r.commission)}
                            </p>
                          </div>
                        </div>

                        {/* PENDING: kahan bhejna hai + action */}
                        {r.status === "waiting" && (
                          <>
                            <p className="truncate rounded-xl bg-orange/10 px-3 py-2.5 text-xs text-orange-dark">
                              Send to{" "}
                              <span className="font-semibold">
                                {r.account.name}
                              </span>{" "}
                              · •••• {last4(r.account.number)}
                            </p>
                            <button
                              type="button"
                              onClick={() => openRequest(r.id)}
                              className="btn btn-sm mt-auto w-full"
                            >
                              Send &amp; upload proof
                            </button>
                          </>
                        )}

                        {/* COMPLETED: proof row + green strip */}
                        {r.status === "completed" && (
                          <>
                            {url && (
                              <div className="flex items-center gap-3 rounded-2xl border border-line bg-white p-2.5">
                                <a
                                  href={url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label="Open payment proof"
                                  className="grid size-14 flex-none place-items-center overflow-hidden rounded-xl border border-line bg-beige text-2xl text-burgundy"
                                >
                                  {isPdf ? (
                                    ICON.file
                                  ) : (
                                    <img
                                      src={url}
                                      alt=""
                                      className="size-full object-cover"
                                    />
                                  )}
                                </a>
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm font-semibold text-burgundy-dark">
                                    Transaction Proof
                                  </p>
                                  <p className="truncate text-xs text-muted">
                                    {r.proofPath.split("/").pop()}
                                  </p>
                                </div>
                                {detailsBtn}
                              </div>
                            )}

                            <div className="flex items-center gap-3 rounded-xl bg-emerald-50 px-3 py-2.5 text-emerald-700">
                              <span className="grid size-7 flex-none place-items-center rounded-full bg-emerald-600 text-base text-white">
                                {ICON.check}
                              </span>
                              <div className="min-w-0 text-xs">
                                <p className="font-semibold">
                                  {rs(r.sendAmount)} sent to the customer.
                                </p>
                                <p>
                                  on {r.doneDate} · {r.doneTime}
                                </p>
                              </div>
                            </div>

                            {!url && (
                              <div className="flex justify-end">
                                {detailsBtn}
                              </div>
                            )}
                          </>
                        )}

                        {/* REJECTED: reason strip */}
                        {r.status === "rejected" && (
                          <>
                            <div className="flex items-start gap-3 rounded-xl bg-burgundy/10 px-3 py-2.5 text-burgundy-dark">
                              <span className="mt-0.5 text-base text-burgundy">
                                {ICON.x}
                              </span>
                              <p className="line-clamp-2 min-w-0 flex-1 text-xs">
                                <span className="font-semibold">Reason:</span>{" "}
                                {r.rejectReason || "—"}
                              </p>
                            </div>
                            <div className="flex justify-end">{detailsBtn}</div>
                          </>
                        )}
                      </article>
                    </li>
                  );
                })}
              </ul>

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
        </>
      )}

      {/* Detail sheet: bottom sheet on mobile, centered card on desktop */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Request details"
          onClick={closeSheet}
          className="fixed inset-0 z-50 grid place-items-end bg-black/50 md:place-items-center md:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92dvh] w-full max-w-md animate-rise overflow-y-auto rounded-t-3xl bg-white p-5 pb-8 md:rounded-3xl md:pb-5"
          >
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line md:hidden" />

            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <span
                  className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold ${STATUS_CHIP[selected.status].style}`}
                >
                  {STATUS_CHIP[selected.status].icon}
                  {STATUS_CHIP[selected.status].label}
                </span>
                <h2 className="mt-2 truncate font-display text-xl text-burgundy-dark">
                  Request #{selected.number}
                </h2>
                <p className="truncate text-xs text-muted">
                  {selected.customer}
                </p>
                <p className="text-xs text-muted">
                  {selected.date} · {selected.time}
                </p>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={closeSheet}
                aria-label="Close"
                className="grid size-9 flex-none place-items-center rounded-full border border-line text-lg leading-none text-muted"
              >
                ×
              </button>
            </div>

            {/* Amounts */}
            <div className="mt-4 grid gap-2 rounded-2xl bg-beige p-4 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted">Requested amount</span>
                <span className="font-semibold">{rs(selected.amount)}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted">Your commission</span>
                <span className="font-semibold text-burgundy">
                  − {rs(selected.commission)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-line pt-2">
                <span className="font-semibold">Send to customer</span>
                <span className="font-display text-lg text-burgundy-dark">
                  {rs(selected.sendAmount)}
                </span>
              </div>
            </div>

            {/* Customer account */}
            <div className="mt-4 rounded-2xl border border-line p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                Customer account
              </p>
              <dl className="mt-3 grid gap-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted">Type</dt>
                  <dd className="font-semibold">{selected.account.type}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted">Name</dt>
                  <dd className="truncate font-semibold">
                    {selected.account.name}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted">Title</dt>
                  <dd className="truncate font-semibold">
                    {selected.account.title}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted">Number</dt>
                  <dd className="flex min-w-0 items-center gap-2">
                    <span className="truncate font-semibold">
                      {selected.account.number}
                    </span>
                    <button
                      type="button"
                      onClick={() => copyNumber(selected.account.number)}
                      className="flex-none rounded-full border border-burgundy px-3 py-1 text-xs font-semibold text-burgundy"
                    >
                      {copied ? "Copied" : "Copy"}
                    </button>
                  </dd>
                </div>
              </dl>
            </div>

            {/* PENDING: send money, upload proof (or reject) */}
            {selected.status === "waiting" && mode === "send" && (
              <form
                onSubmit={handleSubmitProof}
                noValidate
                className="mt-4 grid gap-4"
              >
                {/* Proof */}
                <div>
                  <p className="mb-1.5 text-sm font-semibold text-ink">
                    Payment proof
                  </p>
                  <input
                    id="proof"
                    name="proof"
                    type="file"
                    accept="image/*,application/pdf"
                    className="peer sr-only"
                    onChange={handleProofChange}
                  />
                  <label
                    htmlFor="proof"
                    className={`grid cursor-pointer justify-items-center gap-1 rounded-xl border border-dashed bg-beige px-4 py-5 text-center text-sm peer-focus-visible:outline-2 peer-focus-visible:outline-golden ${
                      errors.proof ? "border-orange" : "border-line"
                    }`}
                  >
                    <span className="font-semibold text-burgundy">
                      {proofFile ? "Change file" : "Upload screenshot or PDF"}
                    </span>
                    <span className="max-w-full truncate text-xs text-muted">
                      {proofFile
                        ? proofFile.name
                        : "Proof of the transfer you made (max 5 MB)"}
                    </span>
                  </label>
                  {errors.proof && (
                    <p
                      role="alert"
                      className="mt-1.5 text-xs font-medium text-orange-dark"
                    >
                      ⚠ {errors.proof}
                    </p>
                  )}
                </div>

                {/* Transaction ID */}
                <div>
                  <label
                    htmlFor="txnId"
                    className="mb-1.5 block text-sm font-semibold text-ink"
                  >
                    Transaction ID{" "}
                    <span className="font-normal text-muted">(optional)</span>
                  </label>
                  <input
                    id="txnId"
                    name="txnId"
                    type="text"
                    maxLength={100}
                    placeholder="e.g. EP-55120934"
                    value={txnId}
                    onChange={(e) => setTxnId(e.target.value)}
                    className="h-12 w-full rounded-xl border border-line bg-beige px-4 text-[0.95rem] outline-none focus:border-burgundy"
                  />
                </div>

                <p className="rounded-xl bg-beige px-4 py-3 text-xs text-muted">
                  The request is completed as soon as you submit, and the amount
                  is added to your receivable.
                </p>

                {submitError && (
                  <p role="alert" className="text-xs font-medium text-red-700">
                    {submitError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn w-full"
                >
                  {submitting ? "Submitting..." : "Submit proof"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("reject");
                    setErrors({});
                    setSubmitError("");
                  }}
                  className="text-btn justify-self-center"
                >
                  Can&apos;t send? Reject this request
                </button>
              </form>
            )}

            {selected.status === "waiting" && mode === "reject" && (
              <form
                onSubmit={handleReject}
                noValidate
                className="mt-4 grid gap-4"
              >
                <div>
                  <label
                    htmlFor="reason"
                    className="mb-1.5 block text-sm font-semibold text-ink"
                  >
                    Reason for rejecting
                  </label>
                  <textarea
                    id="reason"
                    name="reason"
                    rows={3}
                    maxLength={255}
                    placeholder="e.g. The account number is incorrect"
                    value={reason}
                    onChange={(e) => {
                      setReason(e.target.value);
                      setErrors({});
                    }}
                    aria-invalid={errors.reason ? "true" : "false"}
                    className={`w-full resize-none rounded-xl border bg-beige px-4 py-3 text-[0.95rem] outline-none focus:border-burgundy ${
                      errors.reason ? "border-orange" : "border-line"
                    }`}
                  />
                  {errors.reason && (
                    <p
                      role="alert"
                      className="mt-1.5 text-xs font-medium text-orange-dark"
                    >
                      ⚠ {errors.reason}
                    </p>
                  )}
                </div>

                <p className="rounded-xl bg-orange/10 px-4 py-3 text-xs text-orange-dark">
                  The amount returns to the customer&apos;s wallet immediately
                  after you reject.
                </p>

                {submitError && (
                  <p role="alert" className="text-xs font-medium text-red-700">
                    {submitError}
                  </p>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setMode("send");
                      setErrors({});
                      setSubmitError("");
                    }}
                    className="rounded-full border border-burgundy px-5 py-[13px] text-center font-semibold text-burgundy transition-colors hover:bg-burgundy hover:text-white"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn w-full"
                  >
                    {submitting ? "Rejecting..." : "Reject"}
                  </button>
                </div>
              </form>
            )}

            {/* COMPLETED: submitted proof */}
            {selected.status === "completed" && (
              <div className="mt-4 rounded-2xl border border-line p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Your proof
                </p>
                {proofUrl && (
                  <a
                    href={proofUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 grid h-32 w-full place-items-center overflow-hidden rounded-xl border border-dashed border-line bg-beige px-3 text-center text-xs font-semibold text-burgundy"
                  >
                    {/\.pdf$/i.test(selected.proofPath) ? (
                      "Open proof (PDF)"
                    ) : (
                      <img
                        src={proofUrl}
                        alt="Payment proof"
                        className="size-full object-contain"
                      />
                    )}
                  </a>
                )}
                <p className="mt-3 text-sm text-muted">
                  Transaction ID:{" "}
                  <span className="font-semibold text-ink">
                    {selected.txnId}
                  </span>
                </p>
                <p className="mt-3 rounded-xl bg-emerald-50 px-4 py-3 text-xs text-emerald-700">
                  Completed on {selected.doneDate} · {selected.doneTime}.{" "}
                  {rs(selected.amount)} has been added to your receivable.
                </p>
              </div>
            )}

            {/* REJECTED: reason */}
            {selected.status === "rejected" && (
              <div className="mt-4 rounded-2xl bg-burgundy/10 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-burgundy">
                  Reason
                </p>
                <p className="mt-1 text-sm text-ink">
                  {selected.rejectReason || "—"}
                </p>
                <p className="mt-2 text-xs text-muted">
                  The amount was returned to the customer&apos;s wallet.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
