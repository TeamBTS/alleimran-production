"use client";
import { useState } from "react";
import Link from "next/link";
import Dialog from "../customer/Dialog";
import StatusBadge from "./StatusBadge";
import Toast from "./Toast";
import { initialOf, balanceState } from "../../../src/helper/AdminHelper";

export default function RestaurantHeader({ restaurant: r }) {
  const [status, setStatus] = useState(r.status);
  const [confirm, setConfirm] = useState(false);
  const [toast, setToast] = useState("");
  const suspended = status === "suspended";

  // Replace with the Laravel suspend / reactivate API call later
  const apply = () => {
    setStatus(suspended ? "active" : "suspended");
    setToast(`${r.name} ${suspended ? "reactivated" : "suspended"}`);
    setConfirm(false);
  };

  return (
    <section className="grid gap-[18px] rounded-[22px] border border-line bg-white p-[22px] shadow-[0_8px_24px_rgba(122,31,43,0.08)]">
      <Link
        href="/admin/restaurants"
        className="justify-self-start text-[0.85rem] font-semibold text-burgundy underline"
      >
        ← All restaurants
      </Link>

      <div className="flex flex-wrap items-center gap-4">
        <span
          className="grid size-16 flex-none place-items-center rounded-[18px] bg-linear-to-br from-burgundy to-burgundy-dark font-display text-[2rem] text-golden"
          aria-hidden="true"
        >
          {initialOf(r.name)}
        </span>
        <div className="min-w-0 flex-[1_1_220px]">
          <h2 className="font-display text-[1.9rem] leading-[1.1] font-normal text-burgundy">
            {r.name}
          </h2>
          <Link
            href={`/restaurant/${r.slug}`}
            target="_blank"
            className="text-[0.8rem] text-muted underline"
          >
            /restaurant/{r.slug}
          </Link>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge state={balanceState({ status, balance: r.balance })} />
          <button
            type="button"
            className={suspended ? "btn btn-sm" : "ghost-btn"}
            onClick={() => setConfirm(true)}
          >
            {suspended ? "Reactivate" : "Suspend"}
          </button>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-dashed border-line pt-4 min-[900px]:grid-cols-5">
        {[
          ["City", r.city],
          ["Owner", r.owner],
          ["Phone", r.phone],
          ["Email", r.email],
          ["Joined", r.joined],
        ].map(([label, value]) => (
          <div key={label}>
            <dt className="text-[0.74rem] text-muted">{label}</dt>
            <dd className="mt-0.5 text-[0.88rem] font-semibold [overflow-wrap:anywhere]">
              {value}
            </dd>
          </div>
        ))}
      </dl>

      {confirm && (
        <Dialog
          title={
            suspended
              ? "Reactivate this restaurant?"
              : "Suspend this restaurant?"
          }
          subtitle={r.name}
          onClose={() => setConfirm(false)}
          note={
            suspended
              ? "Its deals will show to customers again and it can take orders."
              : "Its deals will be hidden from customers and it cannot take new orders until you reactivate it."
          }
          actions={
            <>
              <button type="button" className="btn btn-orange" onClick={apply}>
                {suspended ? "Yes, reactivate" : "Yes, suspend"}
              </button>

              <button
                type="button"
                className="text-btn"
                onClick={() => setConfirm(false)}
              >
                Cancel
              </button>
            </>
          }
        />
      )}

      <Toast message={toast} onDone={() => setToast("")} />
    </section>
  );
}
