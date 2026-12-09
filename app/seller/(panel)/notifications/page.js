"use client";

import { useState } from "react";

/* ------------------------------------------------------------------ */
/*  DUMMY DATA (baad mein API se lana)                                 */
/* ------------------------------------------------------------------ */
const INITIAL = [
  { id: 1, type: "order", group: "Today", title: "New order received", text: "Order #1048 for Family Feast (Rs. 1,899) from Ahmed Raza. Please confirm and start preparing.", time: "2 min ago", read: false, href: "/seller/orders/1048", action: "View order" },
  { id: 2, type: "order", group: "Today", title: "New order received", text: "Order #1047 for Classic Combo x2 (Rs. 1,798) from Sana Malik.", time: "25 min ago", read: false, href: "/seller/orders/1047", action: "View order" },
  { id: 3, type: "cancelled", group: "Today", title: "Order cancelled", text: "Order #1044 was cancelled by the customer before preparation started.", time: "1 hour ago", read: false, href: "/seller/orders/1044", action: "View details" },
  { id: 4, type: "review", group: "Today", title: "New 5 star review", text: "Bilal said: great taste and the rider was on time. Reply to say thanks.", time: "3 hours ago", read: false, href: "/seller/reviews", action: "Reply" },
  { id: 5, type: "deal", group: "Earlier", title: "Deal approved", text: "Your deal Midnight Crave has been approved and is now live for customers.", time: "Yesterday", read: true, href: "/seller/deals/5", action: "View deal" },
  { id: 6, type: "payout", group: "Earlier", title: "Payout sent", text: "Rs. 24,500 for last week has been sent to your bank account.", time: "Yesterday", read: true, href: "/seller/payouts", action: "View payout" },
  { id: 7, type: "deal", group: "Earlier", title: "Deal needs changes", text: "Party Box was not approved. The image is too dark, please upload a clearer one.", time: "2 days ago", read: true, href: "/seller/deals/4", action: "Edit deal" },
  { id: 8, type: "system", group: "Earlier", title: "Store hours reminder", text: "Your store is set to close at 11 PM. Update hours if you plan to stay open longer.", time: "4 days ago", read: true, href: "/seller/settings", action: "Open settings" },
];

const TABS = [
  { key: "all", label: "All" },
  { key: "unread", label: "Unread" },
  { key: "order", label: "Orders" },
  { key: "review", label: "Reviews" },
  { key: "payout", label: "Payouts" },
  { key: "deal", label: "Deals" },
];

const TYPE_STYLE = {
  order: { icon: "bag", bg: "bg-burgundy/10 text-burgundy" },
  cancelled: { icon: "close", bg: "bg-red-100 text-red-600" },
  review: { icon: "star", bg: "bg-amber-100 text-amber-600" },
  payout: { icon: "coin", bg: "bg-emerald-100 text-emerald-700" },
  deal: { icon: "tag", bg: "bg-orange/15 text-orange" },
  system: { icon: "bell", bg: "bg-stone-100 text-stone-600" },
};

const PATHS = {
  back: "m15 6-6 6 6 6",
  bell: "M6 9a6 6 0 1 1 12 0c0 5 2 6 2 6H4s2-1 2-6M10 19a2 2 0 0 0 4 0",
  bag: "M5 8h14l-1 12H6L5 8Zm4 0V6a3 3 0 0 1 6 0v2",
  tag: "M3 12V4h8l10 10-8 8L3 12Zm5-4h.01",
  coin: "M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18Zm0-13v8m-2.5-6h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4",
  star: "m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z",
  close: "M6 6l12 12M18 6 6 18",
  check: "m5 12 5 5L20 7",
  checks: "m2 12 5 5L17 7m-4 8 2 2L22 7",
};

function Icon({ name, className = "size-5", stroke = 1.8 }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  PAGE                                                               */
/* ------------------------------------------------------------------ */
export default function SellerNotificationsPage() {
  const [items, setItems] = useState(INITIAL);
  const [tab, setTab] = useState("all");

  const unread = items.filter((n) => !n.read).length;
  const newOrders = items.filter((n) => n.type === "order" && !n.read).length;
  const needAttention = items.filter((n) => (n.type === "cancelled" || n.type === "deal") && !n.read).length;

  const visible = items.filter((n) => {
    if (tab === "all") return true;
    if (tab === "unread") return !n.read;
    if (tab === "order") return n.type === "order" || n.type === "cancelled";
    return n.type === tab;
  });

  const markRead = (id) => setItems((l) => l.map((n) => (n.id === id ? { ...n, read: true } : n)));
  const markAll = () => setItems((l) => l.map((n) => ({ ...n, read: true })));
  const remove = (id) => setItems((l) => l.filter((n) => n.id !== id));
  const clearAll = () => setItems([]);

  const groups = ["Today", "Earlier"]
    .map((g) => ({ name: g, list: visible.filter((n) => n.group === g) }))
    .filter((g) => g.list.length > 0);

  return (
    <div className="min-h-screen bg-[#fbf3ee]">
      <style>{`.no-scrollbar::-webkit-scrollbar{display:none}.no-scrollbar{scrollbar-width:none}@keyframes rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}`}</style>

      {/* header */}
      <header className="sticky top-0 z-20 border-b border-line/70 bg-[#fbf3ee]/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-4xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <a href="/seller" aria-label="Back to dashboard" className="grid size-10 place-items-center rounded-xl border border-line bg-white text-burgundy-dark shadow-sm transition-colors hover:bg-burgundy hover:text-white">
              <Icon name="back" className="size-5" stroke={2.2} />
            </a>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display text-[1.5rem] leading-none text-burgundy-dark sm:text-3xl">Notifications</h1>
                <span className="rounded-md bg-burgundy px-2 py-0.5 text-[0.62rem] font-bold text-white">Seller</span>
              </div>
              <p className="mt-1 text-[0.72rem] text-stone-500">
                {unread > 0 ? `${unread} unread` : "You are all caught up"}
              </p>
            </div>
          </div>

          <button
            onClick={markAll}
            disabled={unread === 0}
            className="flex items-center gap-1.5 rounded-xl border border-burgundy px-3 py-2 text-[0.75rem] font-bold text-burgundy transition hover:bg-burgundy hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-burgundy"
          >
            <Icon name="checks" className="size-4" stroke={2.2} />
            <span className="hidden sm:inline">Mark all as read</span>
            <span className="sm:hidden">Read all</span>
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl px-4 pt-4 pb-10 sm:px-6">
        {/* quick stats */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
          <Stat label="Unread" value={unread} />
          <Stat label="New orders" value={newOrders} accent />
          <Stat label="Need attention" value={needAttention} />
        </div>

        {/* tabs */}
        <div className="no-scrollbar -mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex-none rounded-xl border px-4 py-2 text-[0.8rem] font-bold transition-all active:scale-95 ${
                tab === t.key
                  ? "border-orange bg-orange text-white shadow-[0_6px_16px_rgba(255,120,30,0.35)]"
                  : "border-line bg-white text-burgundy-dark hover:border-burgundy"
              }`}
            >
              {t.label}
              {t.key === "unread" && unread > 0 && (
                <span className="ml-1.5 rounded-md bg-burgundy px-1.5 py-0.5 text-[0.65rem] text-white">{unread}</span>
              )}
            </button>
          ))}
        </div>

        {/* list */}
        {groups.length === 0 ? (
          <div className="mt-10 flex flex-col items-center rounded-[22px] border border-line bg-white px-6 py-14 text-center">
            <span className="grid size-16 place-items-center rounded-2xl bg-burgundy/10 text-burgundy">
              <Icon name="bell" className="size-8" />
            </span>
            <h2 className="mt-4 font-display text-2xl text-burgundy-dark">Nothing here</h2>
            <p className="mt-1 text-sm text-stone-500">New orders, reviews and payouts will show up here.</p>
          </div>
        ) : (
          <>
            {groups.map((g) => (
              <section key={g.name} className="mt-5">
                <h2 className="mb-2 text-[0.72rem] font-bold tracking-[0.08em] text-stone-500 uppercase">{g.name}</h2>
                <ul className="space-y-3">
                  {g.list.map((n) => {
                    const st = TYPE_STYLE[n.type] || TYPE_STYLE.system;
                    return (
                      <li
                        key={n.id}
                        onClick={() => markRead(n.id)}
                        className={`relative flex animate-[rise_0.4s_ease-out_both] gap-3 rounded-[16px] border p-3.5 transition-shadow hover:shadow-[0_10px_24px_rgba(122,31,43,0.12)] sm:gap-4 sm:p-4 ${
                          n.read ? "border-line bg-white" : "border-orange/40 bg-white shadow-[0_8px_20px_rgba(122,31,43,0.08)]"
                        }`}
                      >
                        {!n.read && <span className="absolute top-3.5 right-12 size-2 rounded-full bg-orange" aria-label="Unread" />}

                        <span className={`grid size-11 flex-none place-items-center rounded-xl ${st.bg}`}>
                          <Icon name={st.icon} className="size-5" />
                        </span>

                        <div className="min-w-0 flex-1">
                          <h3 className={`text-[0.92rem] text-burgundy-dark ${n.read ? "font-semibold" : "font-bold"}`}>{n.title}</h3>
                          <p className="mt-0.5 text-[0.8rem] leading-snug text-stone-600">{n.text}</p>
                          <div className="mt-2.5 flex flex-wrap items-center gap-3">
                            <span className="text-[0.7rem] text-stone-400">{n.time}</span>
                            {n.action && (
                              <a
                                href={n.href}
                                onClick={(e) => e.stopPropagation()}
                                className="rounded-lg bg-orange px-3 py-1.5 text-[0.72rem] font-bold text-white transition hover:brightness-110 active:scale-95"
                              >
                                {n.action}
                              </a>
                            )}
                            {!n.read && (
                              <button
                                onClick={(e) => { e.stopPropagation(); markRead(n.id); }}
                                className="flex items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 text-[0.72rem] font-semibold text-stone-600 transition hover:border-burgundy hover:text-burgundy"
                              >
                                <Icon name="check" className="size-3.5" stroke={2.5} />
                                Mark read
                              </button>
                            )}
                          </div>
                        </div>

                        <button
                          onClick={(e) => { e.stopPropagation(); remove(n.id); }}
                          aria-label="Delete notification"
                          className="grid size-8 flex-none place-items-center rounded-lg text-stone-400 transition hover:bg-red-50 hover:text-red-600"
                        >
                          <Icon name="close" className="size-4" stroke={2.2} />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}

            <div className="mt-8 flex justify-center">
              <button
                onClick={clearAll}
                className="rounded-xl border border-line bg-white px-5 py-2.5 text-[0.8rem] font-bold text-stone-600 transition hover:border-red-300 hover:text-red-600 active:scale-95"
              >
                Clear all notifications
              </button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

function Stat({ label, value, accent = false }) {
  return (
    <div className={`rounded-[16px] border px-3 py-3 sm:px-5 sm:py-4 ${accent ? "border-orange bg-orange text-white" : "border-line bg-white text-burgundy-dark"}`}>
      <p className={`text-[0.68rem] font-semibold sm:text-sm ${accent ? "text-white/85" : "text-stone-500"}`}>{label}</p>
      <p className="mt-0.5 font-display text-[1.7rem] leading-none sm:text-4xl">{value}</p>
    </div>
  );
}