"use client";

import { useState } from "react";

/* ------------------------------------------------------------------ */
/*  DUMMY DATA (baad mein API se lana)                                 */
/* ------------------------------------------------------------------ */
const INITIAL = [
  { id: 1, type: "order", group: "Today", title: "Order on the way", text: "Your Family Feast order #1042 has left the kitchen. Rider will reach in about 20 minutes.", time: "5 min ago", read: false, href: "/orders/1042", action: "Track order" },
  { id: 2, type: "cashback", group: "Today", title: "Cashback received", text: "Rs. 120 cashback has been added to your wallet for order #1039.", time: "2 hours ago", read: false, href: "/cashback", action: "View wallet" },
  { id: 3, type: "offer", group: "Today", title: "New deal: Midnight Crave", text: "Burgers and wings at 20% off, available after 10 PM tonight.", time: "4 hours ago", read: false, href: "/deals/5", action: "View deal" },
  { id: 4, type: "order", group: "Earlier", title: "Order delivered", text: "Order #1039 was delivered. We hope you enjoyed your meal.", time: "Yesterday", read: true, href: "/orders/1039", action: "View order" },
  { id: 5, type: "review", group: "Earlier", title: "How was your meal?", text: "Tell us about the Classic Combo and help others choose.", time: "Yesterday", read: true, href: "/reviews", action: "Write review" },
  { id: 6, type: "offer", group: "Earlier", title: "Weekend Party Box", text: "Serves 6 at a special price. Offer ends Sunday.", time: "2 days ago", read: true, href: "/deals/4", action: "View deal" },
  { id: 7, type: "system", group: "Earlier", title: "Profile updated", text: "Your delivery address was saved successfully.", time: "4 days ago", read: true, href: "/addresses", action: "View address" },
];

const TABS = [
  { key: "all", label: "All" },
  { key: "unread", label: "Unread" },
  { key: "order", label: "Orders" },
  { key: "offer", label: "Offers" },
  { key: "cashback", label: "Cashback" },
];

const TYPE_STYLE = {
  order: { icon: "bag", bg: "bg-burgundy/10 text-burgundy" },
  offer: { icon: "tag", bg: "bg-orange/15 text-orange" },
  cashback: { icon: "coin", bg: "bg-emerald-100 text-emerald-700" },
  review: { icon: "star", bg: "bg-amber-100 text-amber-600" },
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
export default function CustomerNotificationsPage() {
  const [items, setItems] = useState(INITIAL);
  const [tab, setTab] = useState("all");

  const unread = items.filter((n) => !n.read).length;

  const visible = items.filter((n) => {
    if (tab === "all") return true;
    if (tab === "unread") return !n.read;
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
      {/* header */}
      <header className="sticky top-0 z-20 border-b border-line/70 bg-[#fbf3ee]/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <a href="/" aria-label="Back to home" className="grid size-10 place-items-center rounded-xl border border-line bg-white text-burgundy-dark shadow-sm transition-colors hover:bg-burgundy hover:text-white">
              <Icon name="back" className="size-5" stroke={2.2} />
            </a>
            <div>
              <h1 className="font-display text-[1.5rem] leading-none text-burgundy-dark sm:text-3xl">Notifications</h1>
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

      <main className="mx-auto w-full max-w-3xl px-4 pt-4 pb-10 sm:px-6">
        {/* tabs */}
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
          <style>{`.no-scrollbar::-webkit-scrollbar{display:none}.no-scrollbar{scrollbar-width:none}@keyframes rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}`}</style>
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
            <p className="mt-1 text-sm text-stone-500">New notifications about your orders and deals will show up here.</p>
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