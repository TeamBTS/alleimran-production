"use client";

import axios from "axios";
import { useEffect, useState, useContext } from "react";
import AppContext from "../../../appcontext/AppContext";
import Link from "next/link";

import {
  LuBell,
  LuShoppingBag,
  LuClock,
  LuStar,
  LuTrendingUp,
  LuArrowUpRight,
  LuArrowRight,
  LuX,
  LuChevronDown,
  LuMapPin,
} from "react-icons/lu";

import DashChip from "../../../src/components/seller/dashboard/DashChip";
import DashLinkButton from "../../../src/components/seller/dashboard/DashLinkButton";
import DashboardChart from "../../../src/components/seller/dashboard/DashboardChart";
import OrderItem from "../../../src/components/seller/dashboard/OrderItem";
import RangeTabs from "../../../src/components/seller/dashboard/RangeTabs";

const RANGES = [
  ["today", "Today"],
  ["week", "7 days"],
  ["month", "30 days"],
];

export default function SellerDashboard() {
  const { baseUrl, sellerToken, loggedInSeller, restaurant } =
    useContext(AppContext);

  const [orders, setOrders] = useState([]);
  const [range, setRange] = useState("today");
  const [expanded, setExpanded] = useState(true);
  const [banner, setBanner] = useState(true);

  const [when, setWhen] = useState({
    greet: "Good afternoon",
    day: "Today",
  });

  const [summary, setSummary] = useState({
    todaySales: 0,
    ordersToday: 0,
    activeOrders: 0,
  });

  const [sales, setSales] = useState({
    total: "Rs. 0",
    delta: "0%",
    cmp: "Compared with previous period",
    labels: [],
    bars: [],
    amounts: [],
  });

  const [guestRating, setGuestRating] = useState({
    average: "0.0",
    total: 0,
  });

  // Greeting
  useEffect(() => {
    const d = new Date();
    const h = d.getHours();

    setWhen({
      greet:
        h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening",
      day: d.toLocaleDateString("en-US", {
        weekday: "long",
      }),
    });
  }, [sellerToken]);

  // Dashboard Summary
  const fetchDashboardSummary = () => {
    axios
      .get(`${baseUrl}/seller/dashboard/getDashboardSummary`, {
        headers: {
          Authorization: `Bearer ${sellerToken}`,
        },
      })
      .then((response) => {
        if (response.data.success) {
          setSummary({
            todaySales: response.data.todaySales,
            ordersToday: response.data.ordersToday,
            activeOrders: response.data.activeOrders,
          });
        }
      })
      .catch((error) => {
        console.log("Dashboard Summary Error:", error);
      });
  };

  // Dashboard Orders
  const fetchDashboardOrders = async () => {
    try {
      const res = await axios.get(`${baseUrl}/seller/view-order`, {
        headers: {
          Authorization: `Bearer ${sellerToken}`,
        },
      });

      if (res.data.success) {
        const statusSteps = {
          pending: "new",
          preparing: "preparing",
          served: "served",
          completed: "completed",
        };

        const formattedOrders = res.data.orders.map((order) => ({
          id: order.id,
          table: order.AmSellerQrTable?.table_no || "-",
          total: Number(order.total_amount || 0),
          status: statusSteps[order.status] || order.status,
        }));

        setOrders(formattedOrders);
      }
    } catch (error) {
      console.log("Dashboard Orders Error:", error);
    }
  };

  // Dashboard Sales
  const fetchDashboardSales = async () => {
    try {
      const res = await axios.get(
        `${baseUrl}/seller/dashboard/getDashboardSales`,
        {
          params: { range },
          headers: {
            Authorization: `Bearer ${sellerToken}`,
          },
        },
      );

      if (res.data.success) {
        setSales(res.data.sales);
      }
    } catch (error) {
      console.log("Dashboard Sales Error:", error);
    }
  };

  // Dashboard Guest Rating
  const fetchGuestRating = async () => {
    try {
      const res = await axios.get(`${baseUrl}/seller/reviews/viewReviews`, {
        headers: {
          Authorization: `Bearer ${sellerToken}`,
          Accept: "application/json",
        },
      });

      if (res.data.success) {
        setGuestRating({
          average: Number(res.data.average || 0).toFixed(1),
          total: Number(res.data.total || 0),
        });
      }
    } catch (error) {
      console.log(
        "Dashboard Guest Rating Error:",
        error.response?.data || error.message,
      );
    }
  };

  // Dashboard Summary and Orders
  useEffect(() => {
    if (sellerToken) {
      fetchDashboardSummary();
      fetchDashboardOrders();
      fetchGuestRating();
    }
  }, [sellerToken]);

  // Dashboard Sales
  useEffect(() => {
    if (sellerToken) {
      fetchDashboardSales();
    }
  }, [range, sellerToken]);

  const newCount = orders.filter((o) => o.status === "new").length;

  const restaurantStatus = !restaurant
    ? "Restaurant not added"
    : restaurant.kyc_status === "approved"
      ? "Restaurant verified"
      : restaurant.kyc_status === "rejected"
        ? "Verification rejected"
        : "Verification pending";

  const statCards = [
    {
      label: "Today's Sales",
      value: `Rs. ${Number(summary.todaySales).toLocaleString()}`,
      icon: <LuTrendingUp />,
      tone: "orange",
      href: "/seller/orders",
    },
    {
      label: "Orders Today",
      value: summary.ordersToday,
      unit: "orders",
      icon: <LuShoppingBag />,
      tone: "burgundy",
      href: "/seller/orders",
    },
    {
      label: "Active Orders",
      value: summary.activeOrders,
      icon: <LuClock />,
      tone: "orange",
      note: "Average prep time 24 min",
      href: "/seller/orders",
    },
    {
      label: "Guest Rating",
      value: guestRating.average,
      unit: "/ 5",
      icon: <LuStar />,
      tone: "gold",
      note:
        guestRating.total === 0
          ? "No reviews yet"
          : `From ${guestRating.total} ${guestRating.total === 1 ? "review" : "reviews"}`,
      href: "/seller/reviews",
    },
  ];

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Welcome Banner */}
      <section
        className="relative isolate overflow-hidden rounded-[22px] border border-[#f1d7bb] bg-[#fff0dd] px-4 py-6 sm:px-7 sm:py-7 lg:rounded-[26px]"
        style={{
          backgroundImage: `
    linear-gradient(
      to right,
      rgba(255, 240, 221, 0.99) 0%,
      rgba(255, 235, 213, 0.97) 45%,
      rgba(255, 235, 213, 0.15) 100%
    ),
    url('/images/rest-banner1.png')
  `,
          backgroundPosition: "right center",
          backgroundSize: "cover",
          backgroundRepeat: "no-repeat",
        }}
      >
        <div className="relative z-10 flex min-h-[145px] items-center sm:min-h-[140px]">
          {/* Text Content */}
          <div className="w-[60%] min-w-0 sm:w-auto">
            <div className="mb-2 flex flex-wrap items-center gap-2 text-[9px] font-bold uppercase tracking-[.10em] text-[#8b2733] sm:text-[11px] sm:tracking-[.13em]">
              <span>{when.day} service</span>
              <span className="h-1 w-1 shrink-0 rounded-full bg-[#f28c28]" />
              <span className="flex min-w-0 items-center gap-1 normal-case tracking-normal text-[#8d7767]">
                <LuMapPin size={12} className="shrink-0" />
                <span className="break-words">
                  {restaurant?.address || "Location not added"}
                </span>
              </span>
            </div>

            <h1 className="m-0 text-[21px] font-extrabold leading-[1.2] tracking-[-.04em] text-[#292524] sm:text-[32px] lg:text-[38px]">
              <span className="text-[#7a1f2b]">{when.greet},</span>{" "}
              {loggedInSeller?.name || "Seller"}!
            </h1>

            <p className="mb-0 mt-2 max-w-[440px] text-[11px] leading-relaxed text-[#79685d] sm:text-[14px]">
              Here's what's happening at your restaurant today.
            </p>

            <div className="mt-3 inline-flex max-w-full items-center gap-2 rounded-full border border-white/80 bg-white/70 px-2.5 py-1.5 text-[9px] font-semibold text-[#7a1f2b] shadow-sm sm:mt-4 sm:px-3 sm:text-[11px]">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#3a9d70]" />
              <span>{restaurantStatus}</span>
            </div>
          </div>

          {/* Notifications */}
          <Link
            href="/seller/orders"
            aria-label="Notifications"
            className="absolute right-0 top-0 flex h-9 w-9 items-center justify-center rounded-full border border-white/80 bg-white/80 text-[#7a1f2b] shadow-sm sm:hidden"
          >
            <LuBell size={18} />
          </Link>
        </div>
      </section>

      {/* Restaurant Status Banner */}
      {banner && (
        <div className="flex items-center justify-between gap-3 rounded-[14px] border border-[#f4dfc8] bg-white px-4 py-3 text-[12px] text-[#806b5d] shadow-sm lg:hidden">
          <span>
            {!restaurant
              ? "Please register your restaurant to get started."
              : restaurant.kyc_status === "approved"
                ? "Your restaurant is verified."
                : restaurant.kyc_status === "rejected"
                  ? "Your restaurant verification was rejected."
                  : "Your restaurant verification is pending."}
          </span>

          <button
            type="button"
            onClick={() => setBanner(false)}
            aria-label="Dismiss"
            className="grid cursor-pointer place-items-center border-0 bg-transparent text-[#7a1f2b]"
          >
            <LuX size={17} />
          </button>
        </div>
      )}

      {/* Desktop Actions */}
      <div className="hidden items-center justify-end gap-3 lg:flex">
        <Link
          href="/seller/orders"
          aria-label="Notifications"
          className="grid h-11 w-11 place-items-center rounded-[14px] border border-[#f0e1d2] bg-white text-[#7a1f2b] shadow-sm"
        >
          <LuBell size={19} />
        </Link>

        <DashLinkButton href="/seller/orders" big badge={newCount}>
          <LuShoppingBag /> Review new orders
        </DashLinkButton>
      </div>

      {/* Main Dashboard Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start lg:gap-5">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-12 lg:grid-cols-4">
          {statCards.map((item, index) => (
            <Link
              key={item.label}
              href={item.href}
              className="group relative flex min-h-[125px] min-w-0 items-center gap-3 overflow-hidden rounded-[20px] border border-[#f2dfcf] bg-gradient-to-br from-white to-[#fff8f0] p-3.5 shadow-[0_5px_18px_rgba(90,45,25,0.06)] transition duration-200 hover:-translate-y-1 hover:shadow-md sm:min-h-[150px] sm:gap-4 sm:p-5"
            >
              {/* Large Icon */}
              <div
                className={`relative z-10 grid h-[52px] w-[52px] shrink-0 place-items-center rounded-full text-[23px] text-white shadow-md sm:h-[66px] sm:w-[66px] sm:text-[28px] ${
                  item.tone === "burgundy"
                    ? "bg-gradient-to-br from-[#a21e36] to-[#721b2a]"
                    : item.tone === "gold"
                      ? "bg-gradient-to-br from-[#f5a623] to-[#e88713]"
                      : "bg-gradient-to-br from-[#ff9c25] to-[#ed7000]"
                }`}
              >
                {item.icon}
              </div>

              {/* Card Information */}
              <div className="relative z-10 min-w-0 flex-1">
                <p className="m-0 truncate text-[11px] font-medium text-[#806f63] sm:text-[13px]">
                  {item.label}
                </p>

                <div className="mt-1.5 flex flex-wrap items-baseline gap-1">
                  <strong className="text-[20px] font-extrabold tracking-[-.04em] text-[#292524] sm:text-[27px]">
                    {item.value}
                  </strong>

                  {item.unit && (
                    <span className="text-[10px] font-medium text-[#88776b] sm:text-[12px]">
                      {item.unit}
                    </span>
                  )}
                </div>

                {item.note && (
                  <p className="mb-0 mt-1.5 max-w-[130px] text-[9px] leading-relaxed text-[#8d7b6e] sm:text-[11px]">
                    {item.note}
                  </p>
                )}

                {index === 0 && (
                  <span className="mt-1 inline-flex rounded-full bg-[#e4f4e9] px-2 py-0.5 text-[9px] font-bold text-[#32966a]">
                    ↗ 0%
                  </span>
                )}
              </div>

              {/* Decorative mini graph */}
              <div className="absolute -bottom-1 right-1 flex h-[43px] w-[76px] items-end gap-[3px] opacity-70 sm:h-[55px] sm:w-[100px] sm:gap-1">
                {[25, 38, 30, 55, 43, 70, 60, 88].map((bar, i) => (
                  <div
                    key={i}
                    className="flex-1 rounded-t-full bg-gradient-to-t from-[#ffb15a] to-[#f28c28]"
                    style={{ height: `${bar}%` }}
                  />
                ))}
              </div>

              <div className="absolute -bottom-8 -right-7 h-20 w-20 rounded-full bg-[#fff0dd]/80" />
            </Link>
          ))}
        </div>

        {/* Sales Analytics */}
        <section className="min-w-0 overflow-hidden rounded-[20px] border border-[#ead8c8] bg-white shadow-[0_6px_24px_rgba(90,45,25,0.055)] lg:col-span-7 lg:rounded-[23px]">
          <header className="flex flex-wrap items-center justify-between gap-3 bg-[#7a1f2b] px-4 py-4 text-white sm:px-5">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-[11px] bg-white/15 text-[#ffe0a8]">
                <LuTrendingUp size={19} />
              </span>

              <div>
                <h2 className="m-0 text-[15px] font-bold sm:text-[17px]">
                  Sales Analytics
                </h2>
                <p className="m-0 mt-0.5 text-[10px] text-white/65">
                  Track your restaurant performance
                </p>
              </div>
            </div>

            <div className="w-full sm:w-auto">
              <RangeTabs
                tabs={RANGES}
                value={range}
                onChange={setRange}
                className="w-full sm:w-auto"
              />
            </div>
          </header>

          <div className="p-4 sm:p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <strong className="text-[25px] font-extrabold tracking-[-.04em] text-[#292524] sm:text-[30px]">
                  {sales.total}
                </strong>

                <div className="mt-1 flex items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#e4f4eb] px-2 py-1 text-[10px] font-bold text-[#32966a]">
                    <LuArrowUpRight size={12} />
                    {sales.delta}
                  </span>

                  <span className="text-[10px] text-[#968579] sm:text-[11px]">
                    {sales.cmp}
                  </span>
                </div>
              </div>

              <DashChip green>
                <LuTrendingUp /> Up this week
              </DashChip>
            </div>

            <div className="min-w-0 border-t border-dashed border-[#eee1d5] pt-4">
              <DashboardChart
                bars={sales.bars}
                labels={sales.labels}
                amounts={sales.amounts}
              />
            </div>
          </div>
        </section>

        {/* Order Desk */}
        <section className="min-w-0 overflow-hidden rounded-[20px] border border-[#ead8c8] bg-white shadow-[0_6px_24px_rgba(90,45,25,0.055)] lg:col-span-5 lg:rounded-[23px]">
          <header className="flex items-center gap-3 bg-[#7a1f2b] px-4 py-4 text-white sm:px-5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[11px] bg-white/15 text-[#ffe0a8]">
              <LuBell size={19} />
            </span>

            <div className="min-w-0 flex-1">
              <h2 className="m-0 text-[15px] font-bold sm:text-[17px]">
                Order Desk
              </h2>

              <p className="m-0 mt-0.5 text-[10px] text-white/70">
                {newCount} new orders · Keep service moving
              </p>
            </div>

            <Link
              href="/seller/orders"
              className="flex shrink-0 items-center gap-1 text-[10px] font-bold text-[#ffe0a8] sm:text-[11px]"
            >
              View all <LuArrowRight size={14} />
            </Link>
          </header>

          <div className="flex items-center justify-between border-b border-[#f1e6dc] px-4 py-3 sm:px-5">
            <span className="text-[11px] font-semibold text-[#887568]">
              Recent orders
            </span>

            <button
              type="button"
              onClick={() => setExpanded(!expanded)}
              className="flex cursor-pointer items-center gap-1 border-0 bg-transparent text-[11px] font-semibold text-[#7a1f2b] lg:hidden"
            >
              {expanded ? "Show less" : "Show more"}
              <LuChevronDown
                className={`transition ${expanded ? "rotate-180" : ""}`}
              />
            </button>
          </div>

          <ul
            className={
              "m-0 list-none p-0 " + (expanded ? "" : "hidden lg:block")
            }
          >
            {orders.length > 0 ? (
              orders.map((o) => <OrderItem key={o.id} order={o} />)
            ) : (
              <li className="px-5 py-9 text-center">
                <span className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-full bg-[#fff1e1] text-[#d98224]">
                  <LuShoppingBag size={20} />
                </span>

                <p className="m-0 text-[13px] font-semibold text-[#4a3931]">
                  No orders yet
                </p>

                <p className="mb-0 mt-1 text-[11px] text-[#968579]">
                  New customer orders will appear here.
                </p>
              </li>
            )}
          </ul>

          <footer className="border-t border-[#f1e6dc] px-4 py-3 text-center sm:px-5">
            <Link
              href="/seller/orders"
              className="text-[11px] font-bold text-[#7a1f2b]"
            >
              Manage all orders →
            </Link>
          </footer>
        </section>
      </div>

      {/* Footer */}
      <p className="m-0 flex flex-wrap items-center justify-between gap-2 px-1 text-[10px] text-[#968579] sm:text-[11px]">
        Numbers refresh as orders come in.
        <b className="font-semibold text-[#7a1f2b]">Updated just now</b>
      </p>
    </div>
  );
}
