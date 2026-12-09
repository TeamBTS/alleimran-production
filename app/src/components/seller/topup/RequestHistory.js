import { useState } from "react";
import { LuRotateCcw } from "react-icons/lu";
import { fmt } from "../../../helper/SellerHelper";
import SellerCard from "../common/SellerCard";
import TopupButton from "./TopupButton";

const TABS = [
  ["all", "All"],
  ["pending", "Pending"],
  ["approved", "Approved"],
  ["rejected", "Rejected"],
];
const LABEL = {
  pending: "Pending review",
  approved: "Approved",
  rejected: "Rejected",
};
const STATUS_CLS = {
  pending: "bg-[#fdebd3] text-[#b8691a]",
  approved: "bg-[#e0f3ea] text-[#1f6b4b]",
  rejected: "bg-[#fbe3e3] text-[#b3261e]",
};
const small = "block text-[12px] text-[color:var(--seller-muted)]";

function RequestRow({ r, onRetry }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[color:var(--seller-line)] py-3.5 first:border-t-0">
      <div>
        <b className="block text-[15px]">{fmt(r.amount)}</b>
        <small className={small}>Transaction ID: {r.transaction_id}</small>
        <small className={small}>
          Requested {new Date(r.created_at).toLocaleDateString()}
        </small>
        {r.status === "rejected" && (
          <div className="mt-2 rounded-[10px] bg-[#fbe3e3] px-2.5 py-2 text-[12px] text-[#b3261e]">
            {r.admin_remarks || "No reason provided"}
          </div>
        )}
      </div>
      <div className="flex items-center gap-2.5">
        <span
          className={
            "rounded-full px-3 py-[5px] text-[11px] font-bold " +
            STATUS_CLS[r.status]
          }
        >
          {LABEL[r.status]}
        </span>
        {r.status === "rejected" && (
          <TopupButton size="small" onClick={() => onRetry(r)}>
            <LuRotateCcw /> Submit again
          </TopupButton>
        )}
      </div>
    </div>
  );
}

export default function RequestHistory({ requests, onRetry }) {
  const [tab, setTab] = useState("all");
  const shown = requests.filter((r) => tab === "all" || r.status === tab);

  return (
    <SellerCard as="section" className="mt-3.5 p-5 lg:p-6">
      <h3 className="text-[15px] font-bold">Your top-up requests</h3>

      <div className="mb-1.5 mt-3.5 flex gap-1 overflow-x-auto rounded-[14px] bg-[#f7ecdf] p-1">
        {TABS.map(([k, l]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={
              "cursor-pointer whitespace-nowrap rounded-[11px] px-3.5 py-[9px] text-[13px] font-semibold " +
              (tab === k
                ? "bg-white text-[color:var(--seller-text)] shadow-[var(--seller-shadow)]"
                : "bg-transparent text-[color:var(--seller-muted)]")
            }
          >
            {l}
          </button>
        ))}
      </div>

      {shown.length === 0 && (
        <p className="m-0 py-4 text-[13px] leading-[1.5] text-[color:var(--seller-muted)]">
          No requests here yet.
        </p>
      )}
      {shown.map((r) => (
        <RequestRow key={r.id} r={r} onRetry={onRetry} />
      ))}
    </SellerCard>
  );
}