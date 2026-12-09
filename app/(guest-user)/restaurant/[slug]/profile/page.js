"use client";
// Location: app/(guest-user)/restaurant/[slug]/profile/page.js

import { useContext, useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import axios from "axios";
import {
  ArrowLeft,
  Mail,
  Lock,
  BadgeCheck,
  Bell,
  BellRing,
  Tag,
  Gift,
  LogOut,
  ShieldAlert,
  ChevronRight,
  X,
  Check,
  Receipt,
  Wallet,
} from "lucide-react";
import BottomNav from "../../../../src/components/customer/home/BottomNav";
import AppContext from "../../../../appcontext/AppContext";

const formatPrice = (n) => `Rs. ${Number(n).toLocaleString()}`;

const FIELDS = [
  ["walletType", "Wallet type"],
  ["walletName", "Wallet / bank name"],
  ["acc_title", "Account title"],
  ["acc_number", "Account number"],
];

// on/off switch
function Switch({ checked, onChange, label, disabled = false }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 flex-none rounded-full transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-40 ${
        checked ? "bg-burgundy" : "bg-stone-300"
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 grid size-6 place-items-center rounded-full bg-white shadow-md transition-transform duration-300 ${
          checked ? "translate-x-5" : "translate-x-0"
        }`}
      >
        {checked && (
          <Check className="size-3.5 text-burgundy" strokeWidth={3.5} />
        )}
      </span>
    </button>
  );
}

// ek setting row: icon + title + text + switch
function ToggleRow({ icon: Icon, title, text, checked, onChange, disabled }) {
  return (
    <div
      className={`flex items-center gap-3 py-3.5 transition-opacity ${disabled ? "opacity-50" : ""}`}
    >
      <span className="grid size-10 flex-none place-items-center rounded-xl bg-burgundy/10 text-burgundy">
        <Icon className="size-5" strokeWidth={2} />
      </span>
      <div className="min-w-0 flex-1 leading-tight">
        <p className="text-[0.92rem] font-bold text-burgundy-dark">{title}</p>
        <p className="mt-0.5 text-[0.74rem] text-stone-500">{text}</p>
      </div>
      <Switch
        checked={checked}
        onChange={onChange}
        label={title}
        disabled={disabled}
      />
    </div>
  );
}

// logout confirm modal
function ConfirmModal({
  icon: Icon,
  title,
  text,
  confirmLabel,
  onConfirm,
  onClose,
  busy,
}) {
  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div onClick={onClose} className="absolute inset-0 bg-black/60" />

      <div className="relative w-full animate-rise overflow-hidden rounded-t-[26px] bg-white px-5 pt-6 pb-5 text-center shadow-2xl sm:max-w-sm sm:rounded-[26px]">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3 right-3 grid size-9 place-items-center rounded-xl bg-beige text-burgundy transition hover:bg-line"
        >
          <X className="size-5" strokeWidth={2.2} />
        </button>

        <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-burgundy/10 text-burgundy">
          <Icon className="size-8" strokeWidth={1.9} />
        </span>
        <h3 className="mt-4 font-display text-[1.6rem] leading-tight text-burgundy-dark">
          {title}
        </h3>
        <p className="mt-1.5 text-[0.85rem] text-stone-500">{text}</p>

        <div className="mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className="w-full rounded-xl bg-burgundy py-3.5 text-[0.92rem] font-bold text-beige shadow-[0_8px_20px_rgba(122,31,43,0.35)] transition hover:bg-burgundy-dark active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? "Please wait..." : confirmLabel}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl border border-line bg-white py-3.5 text-[0.92rem] font-bold text-burgundy-dark transition hover:bg-beige active:scale-[0.98]"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  PAGE                                                               */
/* ------------------------------------------------------------------ */
export default function ProfilePage() {
  const { baseUrl, customerToken, setCustomerToken, setLoggedInCustomer } =
    useContext(AppContext);
  const { slug } = useParams();
  const table = useSearchParams().get("table");
  const router = useRouter();

  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);

  // notifications: master switch + alag alag types
  const [notif, setNotif] = useState({
    all: true,
    orders: true,
    offers: true,
    cashback: false,
  });
  const [showLogout, setShowLogout] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");

  const getUrl = (path = "") =>
    `/restaurant/${slug}${path ? `/${path}` : ""}${
      table ? `?table=${encodeURIComponent(table)}` : ""
    }`;

  const config = {
    headers: {
      Authorization: `Bearer ${customerToken}`,
      Accept: "application/json",
    },
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2200);
  };

  const clearSession = () => {
    localStorage.removeItem("customerToken");
    localStorage.removeItem("loggedInCustomer");
    setCustomerToken(null);
    setLoggedInCustomer(null);
    router.replace(getUrl("login"));
  };

  useEffect(() => {
    if (!customerToken) {
      router.replace(getUrl("login"));
      return;
    }

    axios
      .get(`${baseUrl}/customer/profile`, config)
      .then((res) => {
        setData(res.data);
        setForm(
          Object.fromEntries(
            FIELDS.map(([k]) => [k, res.data.customer[k] || ""]),
          ),
        );
      })
      .catch((e) => {
        if (e.response?.status === 401) clearSession();
        else setError("Profile load nahi ho saka.");
      });
  }, [customerToken]);

  const saveAccount = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await axios.post(`${baseUrl}/customer/account`, form, config);
      showToast("Account details saved");
    } catch (err) {
      if (err.response?.status === 401) clearSession();
      else showToast(err.response?.data?.message || "Save nahi ho saka");
    } finally {
      setSaving(false);
    }
  };

  const setMaster = (v) => {
    setNotif((n) => ({ ...n, all: v }));
    showToast(v ? "Notifications turned on" : "Notifications turned off");
    // TODO: backend call, e.g. axios.post(`${baseUrl}/customer/notifications`, { enabled: v })
  };

  const setType = (key, v) => {
    setNotif((n) => ({ ...n, [key]: v }));
    // TODO: backend call
  };

  const closeModal = () => {
    if (busy) return;
    setShowLogout(false);
  };

  const handleLogout = async () => {
    setBusy(true);
    try {
      await axios.post(`${baseUrl}/customer/logout`, {}, config);
    } catch (e) {
      console.log(e);
    } finally {
      clearSession();
    }
  };

  // modal khula ho to page scroll band
  useEffect(() => {
    document.body.style.overflow = showLogout ? "hidden" : "";
    return () => (document.body.style.overflow = "");
  }, [showLogout]);

  // Escape se modal band
  useEffect(() => {
    if (!showLogout) return;
    const onKey = (e) => e.key === "Escape" && closeModal();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showLogout, busy]);

  const card =
    "rounded-[22px] border border-line bg-white px-4 shadow-[0_8px_24px_rgba(122,31,43,0.08)] sm:px-6";

  if (!data) {
    return (
      <div className="min-h-screen bg-beige p-6">{error || "Loading..."}</div>
    );
  }

  const { email, cashback } = data.customer;
  const name = email.split("@")[0];
  const initial = name.charAt(0).toUpperCase();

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
            My profile
          </h1>
          <span className="size-10 lg:size-11" aria-hidden="true" />
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 pt-4 sm:px-6 lg:px-8 lg:pt-8">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[340px_1fr] lg:items-start lg:gap-8">
          {/* ============ PROFILE CARD ============ */}
          <section className="relative overflow-hidden rounded-[26px] bg-burgundy px-5 pt-7 pb-6 text-center text-beige shadow-[0_14px_30px_rgba(122,31,43,0.25)] lg:sticky lg:top-24">
            <div className="pointer-events-none absolute -top-10 -right-8 size-36 rounded-full bg-white/10" />
            <div className="pointer-events-none absolute -bottom-14 -left-8 size-40 rounded-full bg-white/5" />

            <div className="relative mx-auto grid size-24 place-items-center rounded-full bg-beige font-display text-[2.6rem] leading-none text-burgundy ring-4 ring-white/25 lg:size-28 lg:text-[3rem]">
              {initial}
            </div>

            <h2 className="relative mt-4 break-words font-display text-[1.7rem] leading-tight">
              {name}
            </h2>

            {/* email: sirf dekh sakte hain, edit nahi */}
            <div className="relative mt-3 rounded-2xl bg-white/10 px-4 py-3 text-left backdrop-blur-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[0.66rem] font-bold tracking-wide text-beige/70 uppercase">
                  <Mail className="size-3.5" strokeWidth={2.2} />
                  Email
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-beige px-2 py-0.5 text-[0.62rem] font-bold text-burgundy">
                  <BadgeCheck className="size-3" strokeWidth={2.6} />
                  Verified
                </span>
              </div>
              <div className="mt-1.5 flex items-center gap-2">
                <p
                  className="min-w-0 flex-1 truncate text-[0.92rem] font-semibold"
                  title={email}
                >
                  {email}
                </p>
                <Lock
                  className="size-4 flex-none text-beige/70"
                  strokeWidth={2.2}
                  aria-label="Cannot be changed"
                />
              </div>
              <p className="mt-1 text-[0.66rem] text-beige/60">
                Your email is linked to this account and cannot be changed.
              </p>
            </div>

            {/* mini stats */}
            <div className="relative mt-4 grid grid-cols-2 gap-3">
              <a
                href={getUrl("orders")}
                className="rounded-2xl bg-white/10 px-3 py-3 transition hover:bg-white/20"
              >
                <Receipt
                  className="mx-auto size-5 text-beige/80"
                  strokeWidth={2}
                />
                <p className="mt-1 font-display text-[1.5rem] leading-none">
                  {data.orders_count}
                </p>
                <p className="mt-1 text-[0.68rem] text-beige/70">Orders</p>
              </a>
              <a
                href={getUrl("cashback")}
                className="rounded-2xl bg-white/10 px-3 py-3 transition hover:bg-white/20"
              >
                <Wallet
                  className="mx-auto size-5 text-beige/80"
                  strokeWidth={2}
                />
                <p className="mt-1 font-display text-[1.5rem] leading-none">
                  {formatPrice(cashback || 0)}
                </p>
                <p className="mt-1 text-[0.68rem] text-beige/70">Cashback</p>
              </a>
            </div>
          </section>

          {/* ============ SETTINGS ============ */}
          <div className="space-y-5">
            {/* account details */}
            <section className={card}>
              <div className="flex items-center gap-2 pt-4 pb-3">
                <Wallet className="size-4 text-burgundy" strokeWidth={2.4} />
                <h3 className="text-[0.74rem] font-bold tracking-wide text-burgundy uppercase">
                  Account details
                </h3>
              </div>
              <form onSubmit={saveAccount} className="space-y-3 pb-4">
                {FIELDS.map(([key, label]) => (
                  <label key={key} className="block">
                    <span className="mb-1.5 block text-[0.72rem] font-bold tracking-wide text-stone-500 uppercase">
                      {label}
                    </span>
                    <input
                      type="text"
                      required
                      value={form[key] || ""}
                      onChange={(e) =>
                        setForm({ ...form, [key]: e.target.value })
                      }
                      className="w-full rounded-xl border border-line bg-beige px-3.5 py-3 text-[0.9rem] font-semibold text-stone-800 outline-none focus:border-burgundy"
                    />
                  </label>
                ))}
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full rounded-xl bg-burgundy py-3.5 text-[0.92rem] font-bold text-beige shadow-[0_8px_20px_rgba(122,31,43,0.35)] transition hover:bg-burgundy-dark active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save details"}
                </button>
              </form>
            </section>

            {/* notifications */}
            <section className={card}>
              <div className="flex items-center gap-2 pt-4 pb-1">
                <Bell className="size-4 text-burgundy" strokeWidth={2.4} />
                <h3 className="text-[0.74rem] font-bold tracking-wide text-burgundy uppercase">
                  Notifications
                </h3>
              </div>

              <div className="divide-y divide-line">
                <ToggleRow
                  icon={BellRing}
                  title="Push notifications"
                  text={
                    notif.all
                      ? "You will receive updates from the restaurant."
                      : "All notifications are turned off."
                  }
                  checked={notif.all}
                  onChange={setMaster}
                />
                <ToggleRow
                  icon={Receipt}
                  title="Order updates"
                  text="When your order is accepted, ready or served."
                  checked={notif.all && notif.orders}
                  onChange={(v) => setType("orders", v)}
                  disabled={!notif.all}
                />
                <ToggleRow
                  icon={Tag}
                  title="Offers & deals"
                  text="New deals and special discounts."
                  checked={notif.all && notif.offers}
                  onChange={(v) => setType("offers", v)}
                  disabled={!notif.all}
                />
                <ToggleRow
                  icon={Gift}
                  title="Cashback"
                  text="When you earn or receive cashback."
                  checked={notif.all && notif.cashback}
                  onChange={(v) => setType("cashback", v)}
                  disabled={!notif.all}
                />
              </div>
            </section>

            {/* account */}
            <section className={`${card} divide-y divide-line`}>
              <div className="flex items-center gap-2 pt-4 pb-3">
                <ShieldAlert
                  className="size-4 text-burgundy"
                  strokeWidth={2.4}
                />
                <h3 className="text-[0.74rem] font-bold tracking-wide text-burgundy uppercase">
                  Account
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setShowLogout(true)}
                className="flex w-full items-center gap-3 py-3.5 text-left transition active:scale-[0.99]"
              >
                <span className="grid size-10 flex-none place-items-center rounded-xl bg-burgundy/10 text-burgundy">
                  <LogOut className="size-5" strokeWidth={2} />
                </span>
                <div className="min-w-0 flex-1 leading-tight">
                  <p className="text-[0.92rem] font-bold text-burgundy-dark">
                    Log out
                  </p>
                  <p className="mt-0.5 text-[0.74rem] text-stone-500">
                    Sign out of your account on this device.
                  </p>
                </div>
                <ChevronRight
                  className="size-5 flex-none text-stone-400"
                  strokeWidth={2.2}
                />
              </button>
            </section>

            <p className="pb-2 text-center text-[0.7rem] text-stone-400">
              © Al Imran. All rights reserved.
            </p>
          </div>
        </div>
      </main>

      {/* ============ TOAST ============ */}
      {toast && (
        <div className="fixed inset-x-0 bottom-28 z-[80] flex justify-center px-4 lg:bottom-8">
          <p className="animate-rise inline-flex items-center gap-2 rounded-full bg-burgundy-dark px-4 py-2.5 text-[0.8rem] font-semibold text-beige shadow-xl">
            <Check className="size-4" strokeWidth={3} />
            {toast}
          </p>
        </div>
      )}

      {/* ============ BOTTOM BAR (mobile only) ============ */}
      <BottomNav tab="profile" setTab={() => {}} />

      {/* ============ LOGOUT MODAL ============ */}
      {showLogout && (
        <ConfirmModal
          icon={LogOut}
          title="Log out?"
          text="You will need to sign in again to place or track orders."
          confirmLabel="Yes, log out"
          onConfirm={handleLogout}
          onClose={closeModal}
          busy={busy}
        />
      )}
    </div>
  );
}