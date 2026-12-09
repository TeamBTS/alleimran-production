"use client";
// Location: app/wallet-handler/(panel)/wallet/page.js

import { useState, useEffect, useContext } from "react";
import Link from "next/link";
import axios from "axios";
import AppContext from "../../../appcontext/AppContext";
import walletBanner from "../../../src/images/wallet-handler/wallet-requests-banner.png";

// kyc_status (DB) -> screen ki state. approved = active, baqi sab par wallet lock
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

const PAYOUT_TYPES = ["Easypaisa", "JazzCash", "Bank Account"];

const rs = (n) => `Rs. ${Number(n || 0).toLocaleString("en-PK")}`;

const formatDate = (iso) => {
  const d = new Date(iso);
  return `${d.toLocaleDateString("en-US", { weekday: "short" })}, ${d.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}`;
};

const toForm = (a) => ({
  type: a.walletType === "bank" ? "Bank Account" : a.walletName || "Easypaisa",
  bankName: a.walletType === "bank" ? a.walletName || "" : "",
  title: a.acc_tittle || "",
  number: a.acc_number || "",
});

const inputClass = (error) =>
  `h-12 w-full rounded-xl border bg-beige px-4 text-sm outline-none transition focus:border-burgundy focus:ring-4 focus:ring-burgundy/10 ${
    error ? "border-orange" : "border-line"
  }`;

function FieldError({ message }) {
  if (!message) return null;

  return (
    <p role="alert" className="mt-1.5 text-xs font-medium text-orange-dark">
      ⚠ {message}
    </p>
  );
}

export default function WalletPage() {
  const { baseUrl, baseUrlForFile, handlerToken } = useContext(AppContext);

  const [wallet, setWallet] = useState(null);
  const [settlements, setSettlements] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [listError, setListError] = useState("");
  const [loadingList, setLoadingList] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [reload, setReload] = useState(0);

  // Payout account edit
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    type: "Easypaisa",
    bankName: "",
    title: "",
    number: "",
  });
  const [errors, setErrors] = useState({});
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);

  const [proof, setProof] = useState(null);

  const kycState = KYC_STATE[wallet?.kyc_status] || "incomplete";
  const isActive = kycState === "active";
  const banner = KYC_BANNER[kycState];

  const account = wallet?.account;
  const isBank = account?.walletType === "bank";
  const accountName = account?.walletName || (isBank ? "Bank" : "Wallet");

  const fileUrl = (path) =>
    path
      ? `${baseUrlForFile.replace(/\/$/, "")}/${path.replace(/^\/+/, "")}`
      : "";

  const proofUrl = fileUrl(proof?.payment_proof);

  const getToken = () => handlerToken || localStorage.getItem("handlerToken");

  const authHeaders = () => ({
    Authorization: `Bearer ${getToken()}`,
    Accept: "application/json",
  });

  // Wallet data
  useEffect(() => {
    if (!getToken()) {
      setError("Please login first.");
      return;
    }

    setError("");

    axios
      .get(`${baseUrl}/handler/wallet`, {
        headers: authHeaders(),
      })
      .then((res) => setWallet(res.data.wallet))
      .catch((err) =>
        setError(err.response?.data?.message || "Unable to load your wallet."),
      );
  }, [baseUrl, handlerToken, reload]);

  // Settlement history
  useEffect(() => {
    if (!isActive) return;

    let ignore = false;

    setLoadingList(true);
    setListError("");

    axios
      .get(`${baseUrl}/handler/wallet/settlements`, {
        params: { page: 1 },
        headers: authHeaders(),
      })
      .then((res) => {
        if (ignore) return;

        setSettlements(res.data.settlements);
        setHasMore(res.data.hasMore);
        setPage(1);
      })
      .catch(
        (err) =>
          !ignore &&
          setListError(
            err.response?.data?.message || "Unable to load settlements.",
          ),
      )
      .finally(() => !ignore && setLoadingList(false));

    return () => {
      ignore = true;
    };
  }, [isActive, baseUrl, reload]);

  function loadMore() {
    setLoadingMore(true);

    axios
      .get(`${baseUrl}/handler/wallet/settlements`, {
        params: { page: page + 1 },
        headers: authHeaders(),
      })
      .then((res) => {
        setSettlements((prev) => [...prev, ...res.data.settlements]);
        setHasMore(res.data.hasMore);
        setPage(page + 1);
      })
      .catch((err) =>
        setListError(
          err.response?.data?.message || "Unable to load more settlements.",
        ),
      )
      .finally(() => setLoadingMore(false));
  }

  function openEdit() {
    setForm(toForm(account));
    setErrors({});
    setSaveError("");
    setSaved(false);
    setEditing(true);
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  }

  function handleSave(e) {
    e.preventDefault();

    const next = {};
    const cleanNumber = form.number.replace(/[\s-]/g, "");
    const bank = form.type === "Bank Account";

    if (bank && form.bankName.trim().length < 2)
      next.bankName = "Enter the bank name";

    if (form.title.trim().length < 3)
      next.title = "Account title must be at least 3 characters";

    if (!/^[A-Za-z0-9]{10,34}$/.test(cleanNumber))
      next.number = "Enter a valid account number or IBAN";

    if (Object.keys(next).length) return setErrors(next);

    setSaving(true);
    setSaveError("");

    axios
      .post(
        `${baseUrl}/handler/wallet/payout-account`,
        {
          walletType: bank ? "bank" : "wallet",
          walletName: bank ? form.bankName.trim() : form.type,
          acc_tittle: form.title.trim(),
          acc_number: cleanNumber,
        },
        { headers: authHeaders() },
      )
      .then((res) => {
        setWallet((w) => ({ ...w, account: res.data.account }));
        setEditing(false);
        setSaved(true);
      })
      .catch((err) =>
        setSaveError(
          err.response?.data?.message || "Could not update your account.",
        ),
      )
      .finally(() => setSaving(false));
  }

  // Error state
  if (error)
    return (
      <div className="mx-auto max-w-6xl rounded-3xl border border-line bg-white px-5 py-10 text-center shadow-sm">
        <div className="mx-auto mb-3 grid size-14 place-items-center rounded-full bg-burgundy/10 text-2xl text-burgundy">
          !
        </div>

        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>

        <button
          type="button"
          onClick={() => setReload((n) => n + 1)}
          className="btn mt-4"
        >
          Try Again
        </button>
      </div>
    );

  if (!wallet)
    return <p className="py-16 text-center text-burgundy">Loading...</p>;

  const typeOptions = PAYOUT_TYPES.includes(form.type)
    ? PAYOUT_TYPES
    : [...PAYOUT_TYPES, form.type];

  return (
    <div className="mx-auto grid max-w-6xl gap-5">
      {/* Page banner */}
      <section className="relative flex min-h-[155px] items-center overflow-hidden rounded-3xl bg-beige px-5 py-6 shadow-sm sm:min-h-[175px] sm:px-8">
        <img
          src={walletBanner.src}
          alt="Wallet and gold coins"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />

        <div className="relative z-10 max-w-[65%]">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-burgundy px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm">
            <span>✦</span> Wallet overview
          </span>

          <h1 className="mt-3 font-display text-2xl font-bold text-burgundy-dark sm:text-3xl">
            My Wallet
          </h1>

          <p className="mt-1 max-w-sm text-xs leading-relaxed text-ink sm:text-sm">
            Track your earnings, settlements and payout details.
          </p>
        </div>
      </section>

      {/* KYC locked state */}
      {!isActive && (
        <section className="overflow-hidden rounded-3xl border border-line bg-white shadow-[0_6px_20px_rgba(122,31,43,0.07)]">
          <div className="bg-burgundy px-5 py-4 text-white sm:px-7">
            <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              Wallet is locked
            </span>

            <h2 className="mt-3 font-display text-xl sm:text-2xl">
              {banner.title}
            </h2>
          </div>

          <div className="p-5 sm:p-7">
            <p className="max-w-xl text-sm leading-relaxed text-muted">
              {banner.text}
            </p>

            <Link
              href="/wallet-handler/kyc"
              className="btn mt-5 inline-flex w-full justify-center sm:w-auto sm:px-8"
            >
              {banner.button}
            </Link>
          </div>
        </section>
      )}

      {isActive && (
        <>
          {/* Wallet overview */}
          <div className="grid gap-5 lg:grid-cols-3">
            {/* Main balance card */}
            <section className="relative overflow-hidden rounded-3xl bg-burgundy p-6 text-white shadow-[0_10px_28px_rgba(122,31,43,0.18)] sm:p-8 lg:col-span-2">
              <div className="pointer-events-none absolute -right-12 -top-16 size-52 rounded-full border-[28px] border-white/[0.06]" />
              <div className="pointer-events-none absolute -bottom-24 right-20 size-48 rounded-full bg-white/[0.04]" />

              <div className="relative z-10">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-white/75">
                    Receivable from admin
                  </p>

                  <span className="grid size-11 place-items-center rounded-2xl bg-white/15 text-xl">
                    ◈
                  </span>
                </div>

                <p className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                  {rs(wallet.receivable)}
                </p>

                <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-2 text-xs text-white/85">
                  <span className="size-2 rounded-full bg-golden" />
                  Available for settlement
                </div>
              </div>
            </section>

            {/* Payout account */}
            <section className="rounded-3xl border border-line bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-bold text-burgundy-dark">
                    Payout account
                  </h2>

                  <p className="mt-1 text-xs text-muted">
                    Admin sends your settlements here.
                  </p>
                </div>

                {!editing && (
                  <button
                    type="button"
                    onClick={openEdit}
                    className="rounded-full border border-burgundy/20 px-3 py-1.5 text-xs font-bold text-burgundy transition hover:bg-burgundy hover:text-white"
                  >
                    Change
                  </button>
                )}
              </div>

              {!editing && (
                <>
                  <div className="mt-5 flex items-center gap-3 rounded-2xl bg-beige p-3">
                    <div className="grid size-12 flex-none place-items-center rounded-xl bg-burgundy text-lg font-bold text-golden">
                      {accountName.charAt(0)}
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm font-bold text-ink">
                        {account?.acc_tittle || "—"}
                      </p>

                      <p className="mt-1 text-xs text-muted">{accountName}</p>
                    </div>
                  </div>

                  {/* Complete account number */}
                  <div className="mt-3 rounded-2xl border border-line bg-white p-4">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted">
                      Account number / IBAN
                    </p>

                    <p className="mt-2 break-all text-sm font-semibold leading-relaxed text-burgundy-dark">
                      {account?.acc_number || "Not provided"}
                    </p>
                  </div>

                  {saved && (
                    <p
                      role="status"
                      className="mt-3 text-xs font-medium text-emerald-700"
                    >
                      ✓ Payout account updated.
                    </p>
                  )}
                </>
              )}

              {/* Edit payout account form */}
              {editing && (
                <form
                  onSubmit={handleSave}
                  noValidate
                  className="mt-5 grid gap-4"
                >
                  <div>
                    <label
                      htmlFor="type"
                      className="mb-1.5 block text-sm font-semibold text-ink"
                    >
                      Account type
                    </label>

                    <select
                      id="type"
                      name="type"
                      value={form.type}
                      onChange={handleChange}
                      className={inputClass(false)}
                    >
                      {typeOptions.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>

                  {form.type === "Bank Account" && (
                    <div>
                      <label
                        htmlFor="bankName"
                        className="mb-1.5 block text-sm font-semibold text-ink"
                      >
                        Bank name
                      </label>

                      <input
                        id="bankName"
                        name="bankName"
                        placeholder="e.g. HBL"
                        value={form.bankName}
                        onChange={handleChange}
                        aria-invalid={errors.bankName ? "true" : "false"}
                        className={inputClass(errors.bankName)}
                      />

                      <FieldError message={errors.bankName} />
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="title"
                      className="mb-1.5 block text-sm font-semibold text-ink"
                    >
                      Account title
                    </label>

                    <input
                      id="title"
                      name="title"
                      placeholder="Name on the account"
                      value={form.title}
                      onChange={handleChange}
                      aria-invalid={errors.title ? "true" : "false"}
                      className={inputClass(errors.title)}
                    />

                    <FieldError message={errors.title} />
                  </div>

                  <div>
                    <label
                      htmlFor="number"
                      className="mb-1.5 block text-sm font-semibold text-ink"
                    >
                      Account number / IBAN
                    </label>

                    <input
                      id="number"
                      name="number"
                      inputMode="text"
                      placeholder="03001234567"
                      value={form.number}
                      onChange={handleChange}
                      aria-invalid={errors.number ? "true" : "false"}
                      className={inputClass(errors.number)}
                    />

                    <FieldError message={errors.number} />
                  </div>

                  {saveError && (
                    <p
                      role="alert"
                      className="text-xs font-medium text-red-700"
                    >
                      {saveError}
                    </p>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setEditing(false)}
                      disabled={saving}
                      className="rounded-full border border-burgundy px-4 py-3 text-sm font-semibold text-burgundy transition hover:bg-burgundy hover:text-white"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={saving}
                      className="btn w-full"
                    >
                      {saving ? "Saving..." : "Save"}
                    </button>
                  </div>
                </form>
              )}
            </section>
          </div>

          {/* Settlement history */}
          <section className="rounded-3xl border border-line bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-burgundy">
                  Payment records
                </span>

                <h2 className="mt-1 font-display text-xl font-bold text-burgundy-dark">
                  Settlement history
                </h2>

                <p className="mt-1 text-xs text-muted">
                  Payments received from the admin.
                </p>
              </div>

              <div className="grid size-11 flex-none place-items-center rounded-2xl bg-burgundy text-lg text-golden">
                ↗
              </div>
            </div>

            {loadingList && (
              <p className="py-10 text-center text-sm text-burgundy">
                Loading settlements...
              </p>
            )}

            {listError && (
              <div className="rounded-2xl bg-orange/10 px-4 py-4 text-center">
                <p role="alert" className="text-sm text-red-700">
                  {listError}
                </p>
              </div>
            )}

            {!loadingList && !listError && settlements.length === 0 && (
              <div className="grid justify-items-center gap-2 rounded-2xl bg-beige px-4 py-12 text-center">
                <div className="grid size-14 place-items-center rounded-full bg-burgundy/10 text-2xl text-burgundy">
                  ◈
                </div>

                <p className="font-display text-lg font-bold text-burgundy-dark">
                  No settlements yet
                </p>

                <p className="max-w-xs text-sm text-muted">
                  Payments from the admin will show up here.
                </p>
              </div>
            )}

            {!loadingList && settlements.length > 0 && (
              <>
                <div className="grid gap-3">
                  {settlements.map((s) => (
                    <article
                      key={s.id}
                      className="rounded-2xl border border-line bg-white p-4 transition hover:border-burgundy/30 hover:shadow-sm sm:p-5"
                    >
                      <div className="flex items-center gap-3">
                        <div className="grid size-11 flex-none place-items-center rounded-xl bg-burgundy text-lg text-golden">
                          ↓
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-bold text-ink">
                            Admin settlement
                          </p>

                          <p className="mt-1 text-xs text-muted">
                            {formatDate(s.created_at)}
                          </p>

                          <p className="mt-0.5 truncate text-[11px] text-muted">
                            Ref: {s.transaction_id || "—"}
                          </p>
                        </div>

                        <div className="flex flex-none flex-col items-end gap-2">
                          <p className="font-display text-base font-bold text-burgundy-dark sm:text-lg">
                            {rs(s.paid_amount)}
                          </p>

                          {s.payment_proof ? (
                            <button
                              type="button"
                              onClick={() => setProof(s)}
                              className="rounded-full border border-burgundy/20 px-3 py-1.5 text-[11px] font-bold text-burgundy transition hover:bg-burgundy hover:text-white"
                            >
                              View proof
                            </button>
                          ) : (
                            <span className="text-xs text-muted">No proof</span>
                          )}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>

                {hasMore && (
                  <div className="mt-5 text-center">
                    <button
                      type="button"
                      onClick={loadMore}
                      disabled={loadingMore}
                      className="rounded-full border border-burgundy px-7 py-3 text-sm font-bold text-burgundy transition hover:bg-burgundy hover:text-white disabled:opacity-60"
                    >
                      {loadingMore ? "Loading..." : "Load more ↓"}
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        </>
      )}

      {/* Proof viewer */}
      {proof && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Settlement proof"
          onClick={() => setProof(null)}
          className="fixed inset-0 z-50 grid place-items-end bg-black/55 md:place-items-center md:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92dvh] w-full max-w-md animate-rise overflow-y-auto rounded-t-3xl bg-white p-5 pb-8 shadow-2xl md:rounded-3xl md:pb-5"
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-burgundy">
                  Settlement proof
                </span>

                <h2 className="mt-1 font-display text-2xl font-bold text-burgundy-dark">
                  {rs(proof.paid_amount)}
                </h2>

                <p className="mt-1 text-xs text-muted">
                  {formatDate(proof.created_at)}
                </p>

                <p className="mt-0.5 truncate text-xs text-muted">
                  Ref: {proof.transaction_id || "—"}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setProof(null)}
                aria-label="Close"
                className="grid size-9 flex-none place-items-center rounded-full bg-beige text-lg text-burgundy transition hover:bg-burgundy hover:text-white"
              >
                ×
              </button>
            </div>

            {/\.pdf$/i.test(proof.payment_proof) ? (
              <a
                href={proofUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 grid h-44 w-full place-items-center rounded-2xl border border-dashed border-burgundy/30 bg-beige text-sm font-bold text-burgundy transition hover:bg-burgundy/5"
              >
                <span className="text-center">
                  <span className="mb-2 block text-3xl">PDF</span>
                  Open proof document ↗
                </span>
              </a>
            ) : (
              <a
                href={proofUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open the proof in a new tab"
                className="mt-4 grid max-h-[55dvh] w-full place-items-center overflow-hidden rounded-2xl border border-line bg-beige"
              >
                <img
                  src={proofUrl}
                  alt="Payment proof"
                  className="max-h-[55dvh] w-full object-contain"
                />
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
