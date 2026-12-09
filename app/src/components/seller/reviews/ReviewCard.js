
"use client";

import { useState } from "react";
import {
  LuCalendarDays,
  LuReply,
  LuSend,
} from "react-icons/lu";

import SellerCard from "../common/SellerCard";
import SellerStars from "../common/SellerStars";

function getCustomerInitials(email) {
  const emailName = email?.split("@")[0] || "Guest";

  const words = emailName
    .replace(/[._-]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (words.length > 1) {
    return words
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();
  }

  return emailName.slice(0, 2).toUpperCase();
}

export default function ReviewCard({ review: r }) {
  const [showReply, setShowReply] = useState(false);
  const [reply, setReply] = useState("");

  const customerEmail = r.email || "Guest";
  const initials = getCustomerInitials(customerEmail);

  return (
    <SellerCard
      as="article"
      className="overflow-hidden rounded-[20px] border border-[#eee1d9] bg-white p-4 shadow-[0_3px_12px_rgba(70,35,20,0.05)] sm:p-5"
    >
      {/* Customer Details */}
      <div className="flex items-start gap-3">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#f5e4dc] text-[14px] font-extrabold uppercase text-[#781b2a] ring-2 ring-[#f9eee8]">
          {initials}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h3 className="m-0 break-all text-[13px] font-extrabold text-[color:var(--seller-text)] sm:text-[14px]">
              {customerEmail}
            </h3>

            <span className="shrink-0 rounded-full bg-[#edf7ef] px-2 py-0.5 text-[9px] font-bold text-[#27834a]">
              Verified Order
            </span>
          </div>

          <div className="mt-1.5 flex items-center gap-2">
            <SellerStars n={r.stars} />
            <span className="text-[11px] font-semibold text-[color:var(--seller-muted)]">
              {r.stars}.0
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1 text-[10px] text-[color:var(--seller-muted)] sm:text-xs">
          <LuCalendarDays size={13} />
          <span>{r.time}</span>
        </div>
      </div>

      {/* Review Text + Food Image */}
      <div className="mt-4 flex items-start gap-3">
        <p className="m-0 min-w-0 flex-1 text-[13px] leading-[1.65] text-[color:var(--seller-text)] sm:text-[14px]">
          {r.text}
        </p>

        {r.foodImage && (
          <img
            src={r.foodImage}
            alt="Food shared with review"
            className="h-[68px] w-[76px] shrink-0 rounded-xl object-cover sm:h-[78px] sm:w-[88px]"
          />
        )}
      </div>

      {/* Order Information */}
      <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 border-b border-[#f0e7e1] pb-3 text-[10px] text-[color:var(--seller-muted)]">
        {r.order && <span>Order {r.order}</span>}
        {r.items && <span>{r.items}</span>}
      </div>

      {/* Reply */}
      <div className="pt-3">
        <button
          type="button"
          onClick={() => setShowReply(!showReply)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[color:var(--seller-muted)] transition hover:text-[color:var(--seller-primary)]"
        >
          <LuReply size={15} />
          {showReply ? "Close reply" : "Reply to customer"}
        </button>
      </div>

      {/* Temporary Reply UI */}
      {showReply && (
        <div className="mt-3 flex flex-col gap-2 rounded-xl bg-[#fff8f2] p-3 sm:flex-row">
          <input
            type="text"
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            placeholder="Write a reply..."
            className="h-10 min-w-0 flex-1 rounded-lg border border-[#eadbd2] bg-white px-3 text-xs outline-none focus:border-[#781b2a]"
          />

          <button
            type="button"
            onClick={() => {
              setReply("");
              setShowReply(false);
            }}
            disabled={!reply.trim()}
            className="flex h-10 items-center justify-center gap-2 rounded-lg bg-[#781b2a] px-4 text-xs font-bold text-white transition hover:bg-[#641522] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <LuSend size={14} />
            Send
          </button>
        </div>
      )}
    </SellerCard>
  );
}
