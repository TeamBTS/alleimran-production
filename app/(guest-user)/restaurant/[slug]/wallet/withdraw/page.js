"use client";
// Location: app/(guest-user)/restaurant/[slug]/wallet/withdraw/page.js

import { useEffect, useState, useContext } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import {
  Wallet,
  ChevronDown,
  Check,
  Landmark,
  Smartphone,
  Send,
  Info,
  Percent,
} from "lucide-react";
import AppContext from "../../../../../appcontext/AppContext";
import {
  formatPrice,
  fallbackImg,
} from "../../../../../src/components/customer/home/homeUtils";

// key backend ki walletType se match karti hai (bank | wallet)
const METHODS = [
  {
    key: "bank",
    label: "Bank",
    Icon: Landmark,
    nameLabel: "Bank name",
    namePlaceholder: "e.g. Meezan Bank",
    numberLabel: "Account number / IBAN",
    numberPlaceholder: "Account number or IBAN",
  },
  {
    key: "wallet",
    label: "Mobile Wallet",
    Icon: Smartphone,
    nameLabel: "Wallet name",
    namePlaceholder: "e.g. JazzCash",
    numberLabel: "Mobile number",
    numberPlaceholder: "03XX-XXXXXXX",
  },
];

const inputCls =
  "w-full rounded-2xl border border-line bg-white px-4 py-3 text-[0.95rem] text-ink outline-none placeholder:text-stone-400 focus:border-burgundy";
const labelCls = "mb-1.5 block text-[0.9rem] font-semibold text-burgundy-dark";

export default function WithdrawPage() {
  const { baseUrl, baseUrlForFile, customerToken } = useContext(AppContext);
  const { slug } = useParams();
  const router = useRouter();

  const [info, setInfo] = useState(null); // balance, commission_percent, handlers
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [form, setForm] = useState({
    amount: "",
    handlerId: null,
    walletType: "bank",
    walletName: "",
    accTitle: "",
    accNumber: "",
  });
  const [menuOpen, setMenuOpen] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const fileUrl = (p) =>
    `${baseUrlForFile.replace(/\/$/, "")}/${p.replace(/^\/+/, "")}`;

  const fetchInfo = async () => {
    try {
      const token = customerToken || localStorage.getItem("customerToken");

      if (!token) {
        router.replace(`/restaurant/${slug}/login`);
        return;
      }

      const res = await axios.get(`${baseUrl}/customer/withdraw-info`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      if (res.data.success) {
        const { account, handlers } = res.data;
        setInfo(res.data);
        // pichli dafa ki account details prefill, customer edit kar sakta hai
        setForm((f) => ({
          ...f,
          handlerId: handlers[0]?.id ?? null,
          walletType: account.walletType || "bank",
          walletName: account.walletName || "",
          accTitle: account.acc_title || "",
          accNumber: account.acc_number || "",
        }));
        setLoadError("");
      }
    } catch (error) {
      setLoadError(
        error.response?.data?.message || "Unable to load withdrawal details.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInfo();
  }, [baseUrl, customerToken]);

  const amount = Number(form.amount) || 0;
  const percent = info?.commission_percent ?? 0;
  const receive = amount - Math.round((amount * percent) / 100); // backend jaisa hi rounding
  const method = METHODS.find((m) => m.key === form.walletType);
  const handler = info?.handlers.find((h) => h.id === form.handlerId);

  const validate = () => {
    const e = {};
    if (!amount) e.amount = "Enter the amount you want to withdraw.";
    else if (amount > info.balance)
      e.amount = "Amount is more than your available balance.";
    if (!form.handlerId) e.handler = "Select a wallet handler.";
    if (!form.walletName.trim())
      e.walletName = `Enter the ${method.nameLabel.toLowerCase()}.`;
    if (!form.accTitle.trim()) e.accTitle = "Enter the account title.";
    if (!form.accNumber.trim())
      e.accNumber = `Enter the ${method.numberLabel.toLowerCase()}.`;
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setSubmitError("");

    try {
      const token = customerToken || localStorage.getItem("customerToken");

      const res = await axios.post(
        `${baseUrl}/customer/withdraw`,
        {
          amount,
          amhandler_id: form.handlerId,
          walletType: form.walletType,
          walletName: form.walletName.trim(),
          acc_title: form.accTitle.trim(),
          acc_number: form.accNumber.trim(),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        },
      );

      if (res.data.success)
        router.push(`/restaurant/${slug}/wallet?requested=1`);
    } catch (error) {
      const data = error.response?.data;
      setSubmitError(
        data?.message ||
          Object.values(data?.errors || {})[0]?.[0] ||
          "Unable to submit your request.",
      );
      setSubmitting(false);
    }
  };

  const err = (key) =>
    errors[key] && (
      <p className="mt-1 text-[0.75rem] text-red-700">{errors[key]}</p>
    );
  const required = <span className="text-red-700">*</span>;

  // handler ki ek line (photo + naam + number), dropdown button aur list dono mein
  const handlerLine = (h) => (
    <>
      <span className="size-10 flex-none overflow-hidden rounded-full bg-beige">
        {h.photo_path ? (
          <img src={fileUrl(h.photo_path)} alt={h.name} onError={fallbackImg} />
        ) : (
          <span className="grid size-full place-items-center font-display text-burgundy">
            {h.name?.[0]}
          </span>
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold text-ink">{h.name}</span>
        <span className="block text-[0.8rem] text-muted">{h.phone}</span>
      </span>
    </>
  );

  if (loading)
    return <div className="py-16 text-center text-burgundy">Loading...</div>;

  if (loadError)
    return (
      <div className="py-16 text-center text-red-700">
        <p>{loadError}</p>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            fetchInfo();
          }}
          className="btn mt-3"
        >
          Try Again
        </button>
      </div>
    );

  if (!info) return null;

  return (
    <main className="mx-auto w-full max-w-xl space-y-4 px-4 pt-4 pb-28 sm:px-6 lg:pb-10">
      {/* ============ AVAILABLE BALANCE ============ */}
      <section className="flex items-center gap-4 rounded-[22px] border border-line bg-white p-4 shadow-[0_8px_24px_rgba(122,31,43,0.08)]">
        <span className="grid size-16 flex-none place-items-center rounded-full bg-burgundy/10 text-burgundy">
          <Wallet className="size-8" strokeWidth={1.8} />
        </span>
        <div>
          <p className="text-[0.9rem] font-semibold text-burgundy-dark">
            Available Balance
          </p>
          <p className="font-display text-[2rem] leading-none text-burgundy">
            {formatPrice(info.balance)}
          </p>
        </div>
      </section>

      {/* ============ FORM ============ */}
      <form
        onSubmit={submit}
        noValidate
        className="space-y-5 rounded-[22px] border border-line bg-white p-4 shadow-[0_8px_24px_rgba(122,31,43,0.08)] sm:p-5"
      >
        <div>
          <h1 className="font-display text-[1.5rem] leading-tight text-burgundy-dark">
            Request Cash Withdrawal
          </h1>
          <p className="mt-1 text-[0.82rem] text-muted">
            Get your earnings in cash, quickly and securely.
          </p>
        </div>

        {/* amount */}
        <div>
          <label htmlFor="amount" className={labelCls}>
            Amount (PKR) {required}
          </label>
          <input
            id="amount"
            type="text"
            inputMode="numeric"
            value={form.amount}
            onChange={(e) => set("amount", e.target.value.replace(/\D/g, ""))}
            placeholder="Enter amount"
            className={inputCls}
          />
          {err("amount")}
        </div>

        {/* wallet handler */}
        <div>
          <span className={labelCls}>Wallet Handler {required}</span>
          {info.handlers.length === 0 ? (
            <p className="rounded-2xl bg-beige px-4 py-3 text-[0.85rem] text-muted">
              No handlers are available right now. Please try again later.
            </p>
          ) : (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                className="flex w-full items-center gap-3 rounded-2xl border border-line bg-white px-3 py-2.5 text-left"
              >
                {handler ? (
                  handlerLine(handler)
                ) : (
                  <span className="flex-1 text-stone-400">
                    Select a handler
                  </span>
                )}
                <ChevronDown
                  className="size-5 flex-none text-burgundy"
                  strokeWidth={2.2}
                />
              </button>

              {menuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setMenuOpen(false)}
                  />
                  <ul className="absolute z-20 mt-2 max-h-72 w-full overflow-y-auto rounded-2xl border border-line bg-white shadow-lg">
                    {info.handlers.map((h) => (
                      <li key={h.id}>
                        <button
                          type="button"
                          onClick={() => {
                            set("handlerId", h.id);
                            setMenuOpen(false);
                          }}
                          className="flex w-full items-center gap-3 px-3 py-2.5 text-left transition hover:bg-beige"
                        >
                          {handlerLine(h)}
                          {h.id === form.handlerId && (
                            <Check
                              className="size-4 flex-none text-burgundy"
                              strokeWidth={3}
                            />
                          )}
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          )}
          {err("handler")}
        </div>

        {/* commission */}
        <div className="flex items-center gap-3 rounded-2xl bg-golden/25 px-4 py-3">
          <span className="grid size-10 flex-none place-items-center rounded-full bg-orange text-white">
            <Percent className="size-5" strokeWidth={2.4} />
          </span>
          <div className="text-[0.82rem] text-muted">
            <p className="font-semibold text-burgundy-dark">
              Handler Commission: {percent}%
            </p>
            <p>
              You will receive:{" "}
              <strong className="text-ink">{formatPrice(receive)}</strong>{" "}
              (after commission)
            </p>
          </div>
        </div>

        {/* payment method */}
        <div>
          <span className={labelCls}>Payment Method {required}</span>
          <div className="flex gap-2">
            {METHODS.map(({ key, label, Icon }) => {
              const on = form.walletType === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => set("walletType", key)}
                  className={`flex flex-1 items-center justify-center gap-2 rounded-2xl border px-3 py-3 text-[0.85rem] font-bold transition active:scale-95 ${
                    on
                      ? "border-burgundy bg-burgundy text-beige shadow-[0_6px_16px_rgba(122,31,43,0.35)]"
                      : "border-line bg-white text-burgundy-dark hover:border-burgundy"
                  }`}
                >
                  <Icon className="size-4" strokeWidth={2.2} />
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* account details */}
        <div className="space-y-3">
          <span className={labelCls}>Account Details {required}</span>

          <div>
            <input
              type="text"
              value={form.walletName}
              onChange={(e) => set("walletName", e.target.value)}
              placeholder={method.namePlaceholder}
              aria-label={method.nameLabel}
              className={inputCls}
            />
            {err("walletName")}
          </div>

          <div>
            <input
              type="text"
              value={form.accTitle}
              onChange={(e) => set("accTitle", e.target.value)}
              placeholder="Account title"
              aria-label="Account title"
              className={inputCls}
            />
            {err("accTitle")}
          </div>

          <div>
            <input
              type="text"
              value={form.accNumber}
              onChange={(e) => set("accNumber", e.target.value)}
              placeholder={method.numberPlaceholder}
              aria-label={method.numberLabel}
              className={inputCls}
            />
            {err("accNumber")}
          </div>
        </div>

        {submitError && (
          <p className="rounded-xl bg-red-50 px-3 py-2.5 text-[0.82rem] font-semibold text-red-700">
            {submitError}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting || info.handlers.length === 0}
          className="btn inline-flex w-full items-center justify-center gap-2"
        >
          <Send className="size-4" strokeWidth={2.2} />
          {submitting ? "Submitting..." : "Submit Request"}
        </button>

        <p className="flex items-start gap-2 rounded-2xl bg-burgundy/10 px-4 py-3 text-[0.78rem] text-burgundy-dark">
          <Info className="mt-0.5 size-4 flex-none" strokeWidth={2.2} />
          Your request will be reviewed by the selected handler. You can track
          its status in your wallet.
        </p>
      </form>
    </main>
  );
}
