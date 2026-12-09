
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LuLayoutGrid, LuLayoutDashboard, LuClipboardList, LuQrCode } from "react-icons/lu";

import { TAB_ITEMS } from "../../../helper/SellerHelper";
import { useWallet } from "../../seller/common/SellerWallet";

const ICONS = {
  dashboard: LuLayoutDashboard,
  orders: LuClipboardList,
  tables: LuQrCode,
};

const TAB =
  "relative flex min-h-[68px] flex-col items-center justify-center gap-1 rounded-[22px] px-1 py-2 text-center no-underline transition-all duration-200";

export default function SellerBottomNav() {
  const pathname = usePathname();
  const { live } = useWallet();

  const moreActive = pathname === "/seller/more";

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#F0DCCD] bg-[#FFF9F2]/95 px-2 pt-2 pb-[calc(8px+env(safe-area-inset-bottom))] shadow-[0_-6px_22px_rgba(92,38,22,0.09)] backdrop-blur-md lg:hidden"
      aria-label="Main navigation"
    >
      <div className="mx-auto grid max-w-[560px] grid-cols-4 gap-1">
        {TAB_ITEMS.map((item) => {
          const Icon = ICONS[item.icon];

          const active =
            pathname === item.href ||
            pathname.startsWith(item.href + "/");

          return (
            <Link
              key={item.key}
              href={item.href}
              className={`${TAB} ${
                active
                  ? "bg-[#8D1029] text-white shadow-[0_4px_12px_rgba(122,31,43,0.20)]"
                  : "text-[#581421] hover:bg-[#F8EADF]"
              }`}
            >
              <Icon className="text-[25px]" />

              <span className="text-[11px] font-semibold">
                {item.label}
              </span>

              {item.badge ? (
                <span className="absolute right-[calc(50%-23px)] top-1 grid h-[16px] min-w-[16px] place-items-center rounded-full bg-[#F28C28] px-1 text-[9px] font-bold text-white">
                  {item.badge}
                </span>
              ) : null}
            </Link>
          );
        })}

        <Link
          href="/seller/more"
          className={`${TAB} ${
            moreActive
              ? "bg-[#8D1029] text-white shadow-[0_4px_12px_rgba(122,31,43,0.20)]"
              : "text-[#581421] hover:bg-[#F8EADF]"
          }`}
        >
          <LuLayoutGrid className="text-[25px]" />

          <span className="text-[11px] font-semibold">More</span>

          {!live && (
            <span className="absolute right-[calc(50%-20px)] top-2 h-2 w-2 rounded-full bg-[#F28C28]" />
          )}
        </Link>
      </div>
    </nav>
  );
}
