"use client";
import Link from "next/link";
import { useBasket } from "../../helper/CustomerHelper";
import { usePathname } from "next/navigation";

const ICONS = {
  deals: "M20 12l-8 8-9-9V3h8l9 9zM7.5 7.5h.01",
  picks: "M5 8h14l-1.5 11h-11L5 8zM9 8a3 3 0 016 0",
  orders: "M7 3h10v18l-3-2-2 2-2-2-3 2V3zM10 8h4M10 12h4",
  favorites: "M12 20s-7-4.5-7-10a4 4 0 017-2.5A4 4 0 0119 10c0 5.5-7 10-7 10z",
};

export default function Navbar({ slug, table }) {
  const pathname = usePathname();
  const { count } = useBasket(slug);
  const q = table ? `?table=${table}` : "";
  const tabs = [
  {
  key: "deals",
  label: "Deals",
  path: `/restaurant/${slug}`,
},
{
  key: "picks",
  label: "My Picks",
  path: `/restaurant/${slug}/my-picks`,
},
{
  key: "orders",
  label: "Orders",
  path: `/restaurant/${slug}/orders`,
},
{
  key: "favorites",
  label: "Favourites",
  path: `/restaurant/${slug}/favorites`,
},
  ];
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-white px-2 pt-1.5 pb-[calc(6px+env(safe-area-inset-bottom))] md:sticky md:top-0 md:bottom-auto md:flex md:items-center md:justify-between md:border-t-0 md:border-b md:px-8 md:py-2.5"
      aria-label="Main"
    >
      <span className="hidden font-display text-2xl text-burgundy md:block">
        All-e-Imran
      </span>
      <div className="flex">
        {tabs.map((t) => {
          const active = pathname === t.path;
          return (
            <Link
              key={t.key}
              href={t.path + q}
              className={`relative flex flex-1 flex-col items-center gap-[3px] rounded-xl px-1 py-[7px] text-[0.72rem] font-semibold md:flex-row md:gap-2 md:px-4 md:py-[9px] md:text-[0.9rem] ${
                active
                  ? "text-burgundy after:absolute after:top-0 after:h-[3px] after:w-7 after:rounded-[3px] after:bg-golden md:bg-beige md:after:top-auto md:after:bottom-0"
                  : "text-muted"
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                className="h-[23px] w-[23px]"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d={ICONS[t.key]} />
              </svg>
              {t.label}
              {t.key === "picks" && count > 0 && (
                <span className="absolute top-0.5 left-[calc(50%+6px)] grid h-[18px] min-w-[18px] place-items-center rounded-[9px] bg-orange px-[5px] text-[0.68rem] text-white md:static md:ml-0.5">
                  {count}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
