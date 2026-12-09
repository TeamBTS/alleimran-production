"use client";

import { useEffect, useState, useContext } from "react";
import Link from "next/link";
import axios from "axios";

import {
  LuBell,
  LuChevronDown,
  LuUtensilsCrossed,
  LuCalendarDays,
} from "react-icons/lu";

import AppContext from "../../../../appcontext/AppContext";

export default function SellerTopbar() {
  const { baseUrl, sellerToken, loggedInSeller } = useContext(AppContext);

  const [today, setToday] = useState("");
  const [newOrdersCount, setNewOrdersCount] = useState(0);

  // Fetch pending orders count
  const fetchNewOrdersCount = async () => {
    try {
      if (!sellerToken || !baseUrl) return;

      const res = await axios.get(`${baseUrl}/seller/view-order`, {
        headers: {
          Authorization: `Bearer ${sellerToken}`,
          Accept: "application/json",
        },
      });

      const pendingOrders = (res.data.orders || []).filter(
        (order) =>
          String(order.status || "pending").toLowerCase() === "pending",
      );

      setNewOrdersCount(pendingOrders.length);
    } catch (error) {
      console.error(
        "Notification Count Error:",
        error.response?.data || error.message,
      );
    }
  };

  // Dynamic seller initials
  const sellerInitials =
    loggedInSeller?.name
      ?.trim()
      .split(/\s+/)
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "S";

  // Current date
  useEffect(() => {
    setToday(
      new Date().toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      }),
    );
  }, []);

  // Notifications - refresh every 30 seconds
  useEffect(() => {
    if (!baseUrl || !sellerToken) return;

    fetchNewOrdersCount();

    const interval = setInterval(fetchNewOrdersCount, 30000);

    return () => clearInterval(interval);
  }, [baseUrl, sellerToken]);

  return (
    <header className="sticky top-0 z-30 w-full">
      {/* MOBILE TOPBAR */}
      <div className="relative overflow-hidden bg-[#79091F] px-4 pb-3 pt-[max(12px,env(safe-area-inset-top))] text-white shadow-[0_5px_18px_rgba(83,5,25,0.16)] lg:hidden">
        {/* Decorative background shapes */}
        <div className="pointer-events-none absolute -right-10 -top-20 h-48 w-48 rounded-full border-[28px] border-white/[0.035]" />
        <div className="pointer-events-none absolute right-[28%] top-0 h-full w-20 -skew-x-[28deg] bg-white/[0.025]" />

        <div className="relative flex min-h-[68px] items-center justify-between gap-2">
          {/* Brand */}
          <Link
            href="/seller/dashboard"
            className="flex min-w-0 flex-1 items-center gap-2 text-white no-underline"
          >
            {/* Logo */}
            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border border-white/40 bg-white p-1 shadow-inner sm:h-[54px] sm:w-[54px]">
              <img
                src="/images/all-e-imran-logo.png"
                alt="All e Imran"
                className="h-full w-full rounded-full object-cover"
              />
            </div>

            {/* Brand name and tagline */}
            <div className="min-w-0 flex-1">
              <div className="whitespace-nowrap font-serif text-[18px] font-bold leading-tight tracking-[-0.5px] sm:text-[21px]">
                All e Imran
              </div>

              <div className="mt-1 whitespace-nowrap text-[9px] font-semibold uppercase leading-none tracking-[0.025em] text-white/90 sm:text-[10px] sm:tracking-[0.04em]">
                Restaurant Partner
              </div>
            </div>
          </Link>

          {/* Notifications and Seller */}
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/seller/orders"
              aria-label="Notifications"
              className="relative grid h-[42px] w-[42px] shrink-0 place-items-center rounded-full bg-white/[0.07] text-[23px] text-white no-underline transition hover:bg-white/15 sm:h-[48px] sm:w-[48px] sm:text-[26px]"
            >
              <LuBell />

              {newOrdersCount > 0 && (
                <span className="absolute right-[2px] top-[1px] grid h-[18px] min-w-[18px] place-items-center rounded-full border-2 border-[#79091F] bg-[#F04444] px-1 text-[9px] font-bold text-white">
                  {newOrdersCount > 99 ? "99+" : newOrdersCount}
                </span>
              )}
            </Link>

            {/* Seller Profile */}
            <Link
              href="/seller/settings"
              aria-label="Seller profile"
              className="flex h-[42px] shrink-0 items-center gap-1 rounded-full bg-white/[0.07] px-1.5 text-white no-underline transition hover:bg-white/15 sm:h-[48px] sm:gap-2 sm:px-2"
            >
              <span className="grid h-[32px] w-[32px] place-items-center rounded-full bg-[#FFF8EF] text-[13px] font-bold text-[#8B1029] sm:h-[38px] sm:w-[38px] sm:text-[15px]">
                {sellerInitials}
              </span>

              <LuChevronDown className="mr-0.5 text-[16px] sm:text-[19px]" />
            </Link>
          </div>
        </div>
      </div>

      {/* DESKTOP TOPBAR */}
      <div className="hidden h-[72px] items-center justify-between border-b border-[#F0DFD1] bg-[#FFF8EF] px-7 lg:flex">
        {/* Date */}
        <div className="flex items-center gap-3 text-[13px] text-[#3B2925]">
          <LuCalendarDays className="text-[21px] text-[#8B1029]" />

          <span className="font-medium">{today}</span>
        </div>

        {/* Notification and Seller Profile */}
        <div className="flex items-center gap-3">
          <Link
            href="/seller/orders"
            aria-label="Notifications"
            className="relative grid h-[42px] w-[42px] place-items-center rounded-full border border-[#F1DDCE] bg-white text-[20px] text-[#292524] no-underline shadow-sm transition hover:border-[#E9B44C]"
          >
            <LuBell />

            {newOrdersCount > 0 && (
              <span className="absolute right-[-3px] top-[-4px] grid h-[17px] min-w-[17px] place-items-center rounded-full bg-[#E94242] px-1 text-[9px] font-bold text-white">
                {newOrdersCount > 99 ? "99+" : newOrdersCount}
              </span>
            )}
          </Link>

          <Link
            href="/seller/settings"
            className="flex items-center gap-2.5 rounded-full border border-[#F1DDCE] bg-white py-1.5 pl-3 pr-2 text-inherit no-underline shadow-sm transition hover:border-[#E9B44C]"
          >
            <div className="leading-tight">
              <div className="text-[12.5px] font-bold text-[#292524]">
                {loggedInSeller?.name || "Seller"}
              </div>

              <span className="block text-[10px] text-[#96847A]">
                Owner account
              </span>
            </div>

            <div className="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-full bg-[#F5DDCF] text-[12px] font-bold text-[#7A1F2B]">
              {sellerInitials}
            </div>

            <LuChevronDown className="text-[16px] text-[#806C61]" />
          </Link>
        </div>
      </div>
    </header>
  );
}
