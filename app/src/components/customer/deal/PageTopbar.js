"use client";

import { ArrowLeft, ShoppingCart } from "lucide-react";
import { useParams, useSearchParams } from "next/navigation";
import { iconBtn, badgeDot } from "../home/HeaderActions";

// Inner pages ka top bar: [back]  title  [cart]
// <header> wrapper (sticky) page mein hai.
export default function PageTopbar({ title, backHref, cartCount = 0 }) {
  const { slug } = useParams();
  const table = useSearchParams().get("table");

  const tableQuery = table ? `?table=${encodeURIComponent(table)}` : "";

  return (
    <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
      <a
        href={backHref || `/restaurant/${slug}${tableQuery}`}
        aria-label="Back"
        className={iconBtn}
      >
        <ArrowLeft className="size-5" strokeWidth={2} />
      </a>
      <h1 className="font-display text-[1.3rem] text-burgundy-dark lg:text-2xl">
        {title}
      </h1>
      <a
        href={`/restaurant/${slug}/my-picks${tableQuery}`}
        aria-label="My Picks"
        className={iconBtn}
      >
        <ShoppingCart className="size-[22px]" strokeWidth={1.8} />
        {cartCount > 0 && <span className={badgeDot}>{cartCount}</span>}
      </a>
    </div>
  );
}
