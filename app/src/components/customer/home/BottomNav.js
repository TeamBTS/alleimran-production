"use client";

import Icon from "./Icon";
import NavBtn from "./NavBtn";
import { useParams, useSearchParams } from "next/navigation";

export default function BottomNav({ tab, setTab }) {
  const params = useParams();
  const searchParams = useSearchParams();

  const slug = params.slug;
  const table = searchParams.get("table");

  const getHref = (page) => {
    return `/restaurant/${slug}/${page}${
      table ? `?table=${encodeURIComponent(table)}` : ""
    }`;
  };

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 lg:hidden">
      <div className="relative flex items-end justify-between rounded-t-[24px] border-t border-line bg-white px-4 pt-2 pb-3 shadow-[0_-10px_30px_rgba(122,31,43,0.12)]">

        <NavBtn
  id="home"
  label="Home"
  icon="home"
  tab={tab}
  setTab={setTab}
  href={`/restaurant/${slug}${table ? `?table=${encodeURIComponent(table)}` : ""}`}
/>

        <NavBtn
          id="orders"
          label="Orders"
          icon="bag"
          tab={tab}
          setTab={setTab}
          href={getHref("orders")}
        />

        <a
          href={getHref("deals")}
          onClick={() => setTab("deals")}
          className="-mt-9 flex flex-col items-center"
        >
          <span className="grid size-[62px] animate-[floaty_3s_ease-in-out_infinite] place-items-center rounded-2xl border-4 border-white bg-burgundy text-beige shadow-[0_8px_20px_rgba(122,31,43,0.45)]">
            <Icon name="tag" className="size-7" />
          </span>

          <span className="mt-0.5 text-[0.65rem] font-bold text-burgundy-dark">
            Deals
          </span>
        </a>

        <NavBtn
          id="wallet"
          label="Wallet"
          icon="wallet"
          tab={tab}
          setTab={setTab}
          href={getHref("wallet")}
        />
<NavBtn
  id="more"
  label="More"
  icon="grid"
  tab={tab}
  setTab={setTab}
  href={getHref("more")}
/>

      </div>
    </nav>
  );
}