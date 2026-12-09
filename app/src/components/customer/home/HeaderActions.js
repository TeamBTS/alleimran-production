"use client";

import { ShoppingCart } from "lucide-react";
import { useParams, useSearchParams } from "next/navigation";
import Icon from "./Icon";

export const iconBtn =
  "relative grid size-10 place-items-center rounded-xl border border-line bg-white text-burgundy-dark shadow-sm transition-colors hover:bg-burgundy hover:text-beige lg:size-11";

export const badgeDot =
  "absolute -top-1.5 -right-1.5 grid size-[18px] place-items-center rounded-md bg-burgundy text-[0.6rem] font-bold text-beige ring-2 ring-beige";

// Notifications + My Picks + Profile
export default function HeaderActions({
  notifs = 0,
  cartCount = 0,
  showProfile = false,
}) {
  const { slug } = useParams();
  const table = useSearchParams().get("table");

  const tableQuery = table ? `?table=${encodeURIComponent(table)}` : "";

  return (
    <div className="flex items-center gap-2 justify-self-end">
      {/* Notifications */}
      {/* <a
        href={`/restaurant/${slug}/notifications${tableQuery}`}
        aria-label="Notifications"
        className={iconBtn}
      >
        <Icon name="bell" />
        {notifs > 0 && <span className={badgeDot}>{notifs}</span>}
      </a> */}

      {/* My Picks */}
      <a
        href={`/restaurant/${slug}/my-picks${tableQuery}`}
        aria-label="My Picks"
        className={iconBtn}
      >
        <ShoppingCart className="size-[22px]" strokeWidth={1.8} />
        {cartCount > 0 && <span className={badgeDot}>{cartCount}</span>}
      </a>

      {/* Profile */}
      {showProfile && (
        <a
          href={`/restaurant/${slug}/profile${tableQuery}`}
          aria-label="Profile"
          className={iconBtn}
        >
          <Icon name="user" />
        </a>
      )}

    </div>
  );
}
