
import Link from "next/link";
import { LuFlame, LuShoppingBag, LuClock, LuCheck } from "react-icons/lu";
import { fmt } from "../../../helper/SellerHelper";
import DashTile from "./DashTile";
import DashLinkButton from "./DashLinkButton";

const prep =
  "flex items-center gap-[5px] text-[12px] text-[color:var(--seller-muted)]";

export default function OrderItem({ order: o }) {
  const isNew = o.status === "new";
  const isPreparing = o.status === "preparing";
  const isCompleted = o.status === "completed";

  const statusLabel = isNew
    ? "New"
    : isPreparing
      ? "Preparing"
      : isCompleted
        ? "Completed"
        : "Served";

  return (
    <li className="flex gap-3 border-t border-[color:var(--seller-line)] p-4 lg:px-5">
      <DashTile tone={isNew ? "hot" : "default"}>
        {isNew ? <LuFlame /> : <LuShoppingBag />}
      </DashTile>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 text-[13px]">
          <Link href="/seller/orders">
            <b className="font-bold">Order #{o.id}</b>
          </Link>

          <em
            className={
              "rounded-full px-[9px] py-[3px] text-[11px] font-semibold not-italic " +
              (isPreparing
                ? "bg-[#f1ebe6] text-[color:var(--seller-muted)]"
                : isCompleted
                  ? "bg-[#e5f5ec] text-[#278653]"
                  : "bg-[#fdebd3] text-[#b8691a]")
            }
          >
            {statusLabel}
          </em>

          <time className="ml-auto text-[11px] text-[color:var(--seller-muted)]">
            {o.ago || ""}
          </time>
        </div>

        <div className="mt-2.5 text-[14px] font-semibold">
          Table {o.table}
        </div>

        <div className="text-[12px] text-[color:var(--seller-muted)]">
          Order #{o.id}
        </div>

        <div className="mt-2 flex items-center justify-between">
          <strong className="text-[15px] font-bold">{fmt(o.total)}</strong>

          {isNew ? (
            <DashLinkButton href="/seller/orders">
              Accept order
            </DashLinkButton>
          ) : isPreparing ? (
            <Link href="/seller/orders" className={prep}>
              <LuClock /> In preparation
            </Link>
          ) : isCompleted ? (
            <span className="flex items-center gap-[5px] text-[12px] font-medium text-[#278653]">
              <LuCheck /> Completed
            </span>
          ) : (
            <span className={prep}>
              <LuCheck /> Served
            </span>
          )}
        </div>
      </div>
    </li>
  );
}
