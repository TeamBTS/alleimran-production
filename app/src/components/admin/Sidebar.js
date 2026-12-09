"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useContext, useEffect, useState } from "react";
import axios from "axios";
import AppContext from "../../../appcontext/AppContext";
import { initialOf } from "../../helper/AdminHelper";

const ICONS = {
  dashboard: "M4 13h6V4H4v9zm0 7h6v-5H4v5zm10 0h6v-9h-6v9zm0-16v5h6V4h-6z",
  kyc: "M15 19v-1a4 4 0 00-4-4H7a4 4 0 00-4 4v1M9 10a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM19 8v6M22 11h-6",
  sellers:
    "M20 7H4a2 2 0 00-2 2v10a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2zM16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16",
  restaurants:
    "M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9a2.7 2.7 0 005.3 0 2.7 2.7 0 005.4 0A2.7 2.7 0 0020 9M10 20v-5h4v5",
  handlers:
    "M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM16 11l2 2 4-4",
  payouts: "M2 6h20v12H2zM12 15a3 3 0 100-6 3 3 0 000 6zM6 12h.01M18 12h.01",
  customers:
    "M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75",
  topups:
    "M3 7h15a2 2 0 012 2v10a1 1 0 01-1 1H5a2 2 0 01-2-2V7zm0 0V6a2 2 0 012-2h11M16 14h.01",
  reports: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  settings:
    "M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4",
};

// Link styles live here so the active and idle looks stay easy to compare
const LINK_BASE =
  "flex items-center gap-3 rounded-xl px-3 py-[11px] text-[0.92rem] transition-colors duration-150";
const LINK_IDLE =
  "font-medium text-white/80 hover:bg-white/10 hover:text-white";
const LINK_ACTIVE = "bg-beige font-bold text-burgundy";

export default function Sidebar({ open, onClose, pending }) {
  const { baseUrl, setAdminToken, adminToken } = useContext(AppContext);
  const pathname = usePathname();
  const router = useRouter();
  const [admin, setAdmin] = useState(null);
  const links = [
    { key: "dashboard", label: "Dashboard", href: "/admin" },
    {
      key: "kyc",
      label: "Approval Requests",
      href: "/admin/approval-requests",
      count: pending.kyc,
    },
    // { key: "sellers", label: "Sellers", href: "/admin/sellers" },
    { key: "restaurants", label: "Restaurants", href: "/admin/restaurants" },
    {
      key: "handlers",
      label: "Wallet Handlers",
      href: "/admin/wallet-handlers",
    },
    { key: "payouts", label: "Payouts", href: "/admin/handler-payouts" },
    // { key: "customers", label: "Customers", href: "/admin/customers" },
    {
      key: "topups",
      label: "Top-ups",
      href: "/admin/topups",
      count: pending.topups,
    },
    // { key: "reports", label: "Reports", href: "/admin/reports" },
    { key: "settings", label: "Settings", href: "/admin/settings" },
  ];

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    setAdminToken(token);
  }, []);

  // admin ka naam backend se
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
        console.log("SIDEBAR PROFILE ERROR:", e.response?.data || e),
      );
  }, [adminToken]);

  const isActive = (href) =>
    href === "/admin" ? pathname === href : pathname.startsWith(href);

  return (
    <aside
      aria-label="Admin menu"
      className={`fixed top-0 bottom-0 left-0 z-[100] flex w-[268px] max-w-[84vw] flex-col gap-2 overflow-y-auto bg-linear-to-b from-burgundy to-burgundy-dark px-3.5 pt-[22px] pb-4 text-white transition-transform duration-250 ease-in-out lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:flex-none lg:translate-x-0 lg:self-start lg:transition-none ${
        open ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <div className="border-b border-white/14 px-3 pt-1 pb-[18px]">
        <strong className="block font-display text-[1.65rem] leading-[1.1] font-normal">
          All-e-Imran
        </strong>
        <span className="text-[0.8rem] text-golden">Super admin</span>
      </div>

      <nav className="mt-2.5 grid gap-1">
        {links.map((l) => (
          <Link
            key={l.key}
            href={l.href}
            onClick={onClose}
            className={`${LINK_BASE} ${isActive(l.href) ? LINK_ACTIVE : LINK_IDLE}`}
            aria-current={isActive(l.href) ? "page" : undefined}
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="size-5 flex-none"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d={ICONS[l.key]} />
            </svg>
            {l.label}
            {l.count > 0 && (
              <span className="ml-auto min-w-[22px] rounded-full bg-orange px-[7px] py-0.5 text-center text-[0.72rem] font-bold text-white">
                {l.count}
              </span>
            )}
          </Link>
        ))}
      </nav>

      <div className="mt-auto flex items-center gap-3 border-t border-white/14 px-3 pt-3.5 pb-1">
        <span
          aria-hidden="true"
          className="grid size-10 flex-none place-items-center rounded-full bg-golden text-[0.85rem] font-bold text-burgundy-dark"
        >
          {admin ? initialOf(admin.name) : ""}
        </span>
        <p className="min-w-0 text-[0.88rem] leading-[1.3] font-bold">
          <span className="block truncate">{admin?.name || "Admin"}</span>
          <small className="block text-xs font-normal opacity-75">
            Marketplace owner
          </small>
        </p>
      </div>
    </aside>
  );
}
