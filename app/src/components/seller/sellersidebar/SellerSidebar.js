"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useContext, useEffect } from "react";
import AppContext from "../../../../appcontext/AppContext";

import {
  LuLayoutDashboard,
  LuClipboardList,
  LuUtensilsCrossed,
  LuGift,
  LuQrCode,
  LuMessageSquareText,
  LuStore,
  LuSettings,
  LuChevronDown,
  LuChevronRight,
  LuLogOut,
  LuWallet,
  LuShieldCheck,
  LuMapPin,
} from "react-icons/lu";

import { NAV_ITEMS } from "../../../helper/SellerHelper";
import { useWallet } from "../../seller/common/SellerWallet";

const ICONS = {
  dashboard: LuLayoutDashboard,
  orders: LuClipboardList,
  menu: LuUtensilsCrossed,
  deals: LuGift,
  tables: LuQrCode,
  reviews: LuMessageSquareText,
  profile: LuStore,
  settings: LuSettings,
  topup: LuWallet,
  verification: LuShieldCheck,
};

// Tailwind classes
const navLink =
  "flex items-center gap-3 rounded-xl px-3 py-[11px] text-[13.5px] font-medium no-underline transition-[background] duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--seller-orange)] ";

const navLinkActive =
  "bg-[color:var(--seller-primary)] text-white shadow-[0_8px_18px_rgba(122,31,43,0.28)]";

const navLinkIdle =
  "text-[color:var(--seller-text)] hover:bg-[color:var(--seller-bg)]";

const subLink =
  "flex items-center gap-2.5 rounded-[10px] px-3 py-[9px] text-[13px] no-underline before:h-1.5 before:w-1.5 before:rounded-full before:content-[''] ";

const subLinkActive =
  "bg-[#fbe9dd] font-semibold text-[color:var(--seller-primary)] before:bg-[color:var(--seller-orange)]";

const subLinkIdle = "text-[color:var(--seller-muted)] before:bg-[#d9cfc6]";

export default function SellerSidebar() {
  const { loggedInSeller, setLoggedInSeller, setSellerToken, setRestaurant } =
    useContext(AppContext);
  const pathname = usePathname();
  const router = useRouter();
  const { live } = useWallet();

  const isActive = (href) =>
    pathname === href || pathname.startsWith(href + "/");

  useEffect(() => {
    setSellerToken(localStorage.getItem("sellerToken"));
  }, []);

  // Dynamic seller initials
  const sellerInitials =
    loggedInSeller?.name
      ?.trim()
      .split(/\s+/)
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "S";

  const handleLogout = () => {
    localStorage.removeItem("sellerToken");
    localStorage.removeItem("loggedInSeller");

    setSellerToken(null);
    setLoggedInSeller(null);
    setRestaurant(null);

    router.push("/seller/login");
  };

  return (
    <>
      {/* DESKTOP SIDEBAR */}
      <aside className="hidden lg:flex w-[210px] min-w-[210px] min-h-screen flex-col overflow-y-auto bg-[#79091F] px-2.5 pb-4 pt-7 text-white">
        {/* Brand */}
        <Link
          href="/seller/dashboard"
          className="mb-10 flex flex-col items-center text-center text-white no-underline"
        >
          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border border-white/40 bg-white p-1 shadow-inner sm:h-[54px] sm:w-[54px]">
            <img
              src="/images/all-e-imran-logo.png"
              alt="All e Imran"
              className="h-full w-full rounded-full object-cover"
            />
          </div>

          <div className="mt-2 font-serif text-[25px] font-bold leading-none tracking-[-0.7px]">
            All e Imran
          </div>

          <div className="mt-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-[#F6D9C7]">
            Restaurant Partner
          </div>
        </Link>

        {/* Navigation */}
        <nav className="flex flex-1 flex-col gap-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = ICONS[item.icon];
            const active = isActive(item.href);
            const href = item.children ? item.children[0].href : item.href;

            return (
              <div key={item.key}>
                <Link
                  href={href}
                  className={`group flex min-h-[48px] items-center gap-3 rounded-[11px] px-3.5 text-[13px] font-medium no-underline transition-all duration-200 ${active
                    ? "bg-gradient-to-r from-[#F7A52B] to-[#F6B33F] text-[#32140D] shadow-[0_5px_14px_rgba(30,0,0,0.18)]"
                    : "text-white hover:bg-white/10"
                    }`}
                >
                  {Icon && <Icon className="shrink-0 text-[19px]" />}

                  <span className="min-w-0 flex-1">{item.label}</span>

                  {item.badge ? (
                    <span className="grid h-5 min-w-[20px] place-items-center rounded-full bg-[#F04444] px-1.5 text-[10px] font-bold text-white">
                      {item.badge}
                    </span>
                  ) : null}

                  {item.key === "topup" && !live ? (
                    <span className="h-2 w-2 rounded-full bg-[#F6B33F]" />
                  ) : null}

                  {item.children &&
                    (active ? (
                      <LuChevronDown className="text-[14px]" />
                    ) : (
                      <LuChevronRight className="text-[14px]" />
                    ))}
                </Link>

                {item.children && active && (
                  <div className="mb-2 ml-7 mt-1.5 flex flex-col gap-1 border-l border-white/25 pl-3">
                    {item.children.map((child) => (
                      <Link
                        key={child.href}
                        href={child.href}
                        className={`rounded-lg px-2.5 py-2 text-[12px] no-underline transition-colors ${pathname === child.href
                          ? "bg-white/15 font-semibold text-[#FFD18A]"
                          : "text-white/75 hover:bg-white/10 hover:text-white"
                          }`}
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Seller Profile */}
        <div className="flex items-center gap-2.5 border-t border-white/20 px-2 pt-4">
          <div className="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-full border border-white/40 bg-[#FFF3E8] text-[12px] font-bold text-[#79091F]">
            {sellerInitials}
          </div>

          <div className="min-w-0 flex-1">
            <div className="truncate text-[12px] font-semibold text-white">
              {loggedInSeller?.name || "Seller"}
            </div>

            <span className="block text-[10px] text-white/65">
              Restaurant owner
            </span>
          </div>

          <button
            type="button"
            aria-label="Sign out"
            onClick={handleLogout}
            className="grid h-[31px] w-[31px] shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-[#A83B28] text-[16px] text-white transition hover:bg-[#C64B31]"
          >
            <LuLogOut />
          </button>
        </div>
      </aside>
    </>
  );
}
