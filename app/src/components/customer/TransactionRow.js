"use client";
// Location: app/src/components/customer/TransactionRow.jsx

import { useContext } from "react";
import { Banknote, Gift, Check, X, FileText } from "lucide-react";
import AppContext from "../../../appcontext/AppContext";
import { formatPrice } from "./home/homeUtils";

// row ki 4 shaklein: cashback, pending / completed / rejected withdrawal
const KIND = {
  earned: {
    title: "Cashback Earned",
    Icon: Gift,
    tint: "bg-emerald-100 text-emerald-700",
  },
  pending: {
    title: "Withdrawal Request",
    Icon: Banknote,
    tint: "bg-orange/15 text-orange-dark",
  },
  completed: {
    title: "Withdrawal Completed",
    Icon: Check,
    tint: "bg-emerald-100 text-emerald-700",
  },
  rejected: {
    title: "Withdrawal Rejected",
    Icon: X,
    tint: "bg-red-100 text-red-700",
  },
};

const BADGE = {
  pending: "bg-golden/25 text-amber-800",
  rejected: "bg-red-100 text-red-700",
};

const when = (iso) => {
  const d = new Date(iso);
  const date = d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const time = d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
  return `${date} • ${time}`;
};

export default function TransactionRow({ tx }) {
  const { baseUrlForFile } = useContext(AppContext);

  const kind = tx.type === "earned" ? "earned" : tx.status;
  const { title, Icon, tint } = KIND[kind];
  const proofUrl = tx.payment_proof
    ? `${baseUrlForFile.replace(/\/$/, "")}/${tx.payment_proof.replace(/^\/+/, "")}`
    : "";

  return (
    <li className="flex gap-3 px-4 py-3.5 sm:px-5">
      <span
        className={`grid size-11 flex-none place-items-center rounded-full ${tint}`}
      >
        <Icon className="size-5" strokeWidth={2.2} />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[0.92rem] font-semibold text-ink">{title}</p>
            <p className="text-[0.74rem] text-muted">{when(tx.created_at)}</p>
          </div>

          {kind === "earned" && (
            <span className="flex-none font-bold text-emerald-700">
              + {formatPrice(tx.amount)}
            </span>
          )}
          {kind === "completed" && (
            <span className="flex-none font-bold text-burgundy-dark">
              - {formatPrice(tx.amount)}
            </span>
          )}
          {BADGE[kind] && (
            <span
              className={`flex-none rounded-full px-3 py-1 text-[0.72rem] font-bold ${BADGE[kind]}`}
            >
              {kind === "pending" ? "Pending" : "Rejected"}
            </span>
          )}
        </div>

        {kind === "pending" && (
          <>
            <p className="mt-1.5 font-display text-[1.2rem] leading-none text-burgundy-dark">
              {formatPrice(tx.amount)}
            </p>
            <p className="mt-1 text-[0.76rem] text-muted">
              {tx.commission_percent}% commission will be deducted.
            </p>
          </>
        )}

        {kind === "completed" && (
          <>
            <p className="mt-1.5 text-[0.76rem] text-muted">
              You received {formatPrice(tx.net_amount)} after{" "}
              {tx.commission_percent}% commission.
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1">
              {proofUrl && (
                <a
                  href={proofUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[0.76rem] font-semibold text-burgundy underline"
                >
                  <FileText className="size-3.5" strokeWidth={2.2} />
                  View proof
                </a>
              )}
              {tx.transaction_id && (
                <span className="text-[0.74rem] text-muted">
                  Txn ID: {tx.transaction_id}
                </span>
              )}
            </div>
          </>
        )}

        {kind === "rejected" && (
          <>
            <p className="mt-1.5 text-[0.76rem] text-muted">
              {formatPrice(tx.amount)} was returned to your wallet.
            </p>
            {tx.reason && (
              <p className="mt-0.5 text-[0.76rem] font-semibold text-red-700">
                Reason: {tx.reason}
              </p>
            )}
          </>
        )}
      </div>
    </li>
  );
}
