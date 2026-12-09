"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LuStore, LuArrowRight } from "react-icons/lu";
import { RESTAURANT, fmt } from "../../../helper/SellerHelper";
import { useWallet } from "../common/SellerWallet";
import "../../../assets/css/seller/SellerTopup.css";

export default function SellerWalletBanner() {
  const pathname = usePathname();
  const { live, pending, min } = useWallet();
  if (live || pathname.startsWith("/seller/topup")) return null;

  return (
    <div className="tu-mini" role="status">
      <LuStore />
      <span>
        <b>{RESTAURANT.name} isn’t visible to guests yet.</b>{" "}
        {pending
          ? "Your top-up is under review."
          : `Top up at least ${fmt(min)} to go live.`}
      </span>
      <Link href="/seller/topup">
        {pending ? "View request" : "Top up now"} <LuArrowRight />
      </Link>
    </div>
  );
}
