"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useContext, useEffect, useState } from "react";
import axios from "axios";
import AppContext from "../../../appcontext/AppContext";
import { initialOf } from "../../helper/AdminHelper";

const TITLES = {
  "/admin": "Dashboard",
  "/admin/approval-requests": "Approval Requests",
  "/admin/restaurants": "Restaurants",
  "/admin/topups": "Top-ups",
  "/admin/sellers": "Sellers",
  "/admin/customers": "Customers",
  "/admin/reports": "Reports",
  "/admin/settings": "Settings",
};

export default function Topbar({ onMenu, alerts }) {
  const pathname = usePathname();
  const { baseUrl, adminToken } = useContext(AppContext);
  const [admin, setAdmin] = useState(null);

  useEffect(() => {
    if (!adminToken) return;

    axios
      .get(`${baseUrl}/admin/profile`, {
        headers: {
          Authorization: `Bearer ${adminToken}`,
          Accept: "application/json",
        },
      })
      .then((res) => setAdmin(res.data.admin))
      .catch((e) =>
        console.log("TOPBAR PROFILE ERROR:", e.response?.data || e),
      );
  }, [adminToken]);

  const key = Object.keys(TITLES)
    .filter((k) => pathname === k || (k !== "/admin" && pathname.startsWith(k)))
    .sort((a, b) => b.length - a.length)[0];
  const title = pathname.startsWith("/admin/restaurants/")
    ? "Restaurant details"
    : pathname.startsWith("/admin/kyc/")
      ? "KYC details"
      : (TITLES[key] ?? "Admin");

  return (
    <header className="sticky top-0 z-40 flex h-[68px] items-center gap-3.5 border-b border-line bg-white px-4 md:px-8">
      <button
        type="button"
        onClick={onMenu}
        aria-label="Open menu"
        className="grid size-[42px] flex-none place-items-center rounded-xl border border-line text-burgundy lg:hidden"
      >
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="size-[22px]"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
        >
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>

      <h1 className="min-w-0 truncate font-display text-2xl leading-[1.1] font-normal text-burgundy">
        {title}
      </h1>

      <div className="ml-auto flex items-center gap-3">
        <Link
          href="/admin/topups"
          aria-label={`${alerts} items waiting for review`}
          className="relative grid size-[42px] place-items-center rounded-xl text-burgundy hover:bg-beige"
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="size-[22px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M6 9a6 6 0 1112 0c0 6 2 7.5 2 7.5H4S6 15 6 9zM10 20a2 2 0 004 0" />
          </svg>
          {alerts > 0 && (
            <span className="absolute top-[5px] right-1 grid h-[18px] min-w-[18px] place-items-center rounded-[9px] bg-orange px-[5px] text-[0.68rem] font-bold text-white">
              {alerts}
            </span>
          )}
        </Link>
        <span
          aria-label={admin?.name || "Admin"}
          title={admin?.name || "Admin"}
          className="grid size-10 place-items-center rounded-full bg-burgundy text-[0.85rem] font-bold text-golden"
        >
          {admin ? initialOf(admin.name) : ""}
        </span>
      </div>
    </header>
  );
}
