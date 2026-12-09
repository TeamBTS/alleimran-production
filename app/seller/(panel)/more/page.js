"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useContext } from "react";
import AppContext from "../../../appcontext/AppContext";

import {
  LuArrowLeft,
  LuGift,
  LuMessageSquareText,
  LuWallet,
  LuStore,
  LuSettings,
  LuChevronRight,
  LuLogOut,
} from "react-icons/lu";

import { MORE_ITEMS } from "../../../src/helper/SellerHelper";

const ICONS = {
  deals: LuGift,
  reviews: LuMessageSquareText,
  topup: LuWallet,
  profile: LuStore,
  settings: LuSettings,
};

export default function SellerMorePage() {
  const router = useRouter();

  const { setSellerToken, setLoggedInSeller, setRestaurant } =
    useContext(AppContext);

  const logoutSeller = () => {
    localStorage.removeItem("sellerToken");
    localStorage.removeItem("loggedInSeller");

    setSellerToken(null);
    setLoggedInSeller(null);
    setRestaurant(null);

    router.push("/seller/login");
  };

  return (
    <div className="mx-auto w-full max-w-[760px] pb-5 lg:hidden">
      {/* Header */}
      <div className="relative mb-5 overflow-hidden rounded-[22px] border border-[#F0DFD1] bg-gradient-to-br from-[#FFF0E1] via-[#FFF8EF] to-[#FBE5D5] px-4 py-5 sm:px-6 sm:py-6">
        <div className="absolute -right-8 -top-10 h-32 w-32 rounded-full bg-[#E9B44C]/10 blur-2xl" />

        <div className="relative flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            aria-label="Go back"
            className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full border border-[#EED8C6] bg-white/80 text-[#7A1F2B] shadow-sm transition hover:bg-white"
          >
            <LuArrowLeft className="text-[20px]" />
          </button>

          <div>
            <h1 className="font-[family-name:var(--seller-font-serif)] text-[25px] font-bold leading-tight text-[#7A1F2B] sm:text-[29px]">
              More Options
            </h1>

            <p className="mt-1 text-[12px] text-[#806E63] sm:text-[13px]">
              Manage your restaurant account
            </p>
          </div>
        </div>
      </div>

      {/* Options from SellerHelper */}
      <div className="space-y-2.5">
        {MORE_ITEMS.map((item) => {
          const Icon = ICONS[item.icon];

          if (!Icon) return null;

          return (
            <Link
              key={item.key}
              href={item.href}
              className="group flex min-h-[76px] items-center gap-3.5 rounded-[19px] border border-[#F0E3D8] bg-white px-3.5 py-3 text-inherit no-underline shadow-[0_3px_12px_rgba(122,31,43,0.035)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#E9B44C] hover:shadow-[0_6px_16px_rgba(122,31,43,0.08)] sm:px-4"
            >
              <span className="grid h-[47px] w-[47px] shrink-0 place-items-center rounded-[15px] bg-[#FBE9DD] text-[#7A1F2B] transition-colors group-hover:bg-[#F8DDC8]">
                <Icon className="text-[22px]" />
              </span>

              <span className="min-w-0 flex-1">
                <span className="block text-[14px] font-bold text-[#292524]">
                  {item.label}
                </span>

                <span className="mt-0.5 block text-[11.5px] text-[#96847A]">
                  {item.sub}
                </span>
              </span>

              <LuChevronRight className="shrink-0 text-[19px] text-[#A18E82] transition-transform group-hover:translate-x-0.5 group-hover:text-[#7A1F2B]" />
            </Link>
          );
        })}
      </div>

      {/* Sign Out */}
      <div className="mt-5 border-t border-[#EEDFD3] pt-4">
        <button
          type="button"
          onClick={logoutSeller}
          className="flex min-h-[66px] w-full cursor-pointer items-center gap-3.5 rounded-[18px] border border-[#F3DADA] bg-[#FFF3F1] px-3.5 py-3 text-left transition hover:bg-[#FCE7E4] sm:px-4"
        >
          <span className="grid h-[44px] w-[44px] shrink-0 place-items-center rounded-[14px] bg-[#FBE0DE] text-[#B3261E]">
            <LuLogOut className="text-[21px]" />
          </span>

          <span className="flex-1">
            <span className="block text-[14px] font-bold text-[#A52620]">
              Sign Out
            </span>

            <span className="mt-0.5 block text-[11.5px] text-[#A17A75]">
              Leave your restaurant account
            </span>
          </span>

          <LuChevronRight className="text-[19px] text-[#B86B65]" />
        </button>
      </div>
    </div>
  );
}
