"use client";
import { useState } from "react";
import Dialog from "../customer/Dialog";

// Asks the admin for a reason before rejecting. The Reject button stays off until a reason is written.
export default function RejectDialog({
  title,
  subtitle,
  reasons,
  onConfirm,
  onClose,
}) {
  const [reason, setReason] = useState("");
  const ready = reason.trim().length >= 5;

  return (
    <Dialog
      title={title}
      subtitle={subtitle}
      onClose={onClose}
      actions={
        <>
          <button
            type="button"
            className="btn disabled:cursor-not-allowed disabled:opacity-45"
            disabled={!ready}
            onClick={() => onConfirm(reason.trim())}
          >
            Reject
          </button>

          <button type="button" className="text-btn" onClick={onClose}>
            Cancel
          </button>
        </>
      }
    >
      <div className="mt-4 grid gap-2.5 text-left">
        <label
          htmlFor="reject-reason"
          className="text-[0.82rem] font-semibold text-burgundy-dark"
        >
          Reason (the restaurant will see this)
        </label>

        <textarea
          id="reject-reason"
          rows={3}
          autoFocus
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Write why you are rejecting this"
          className="w-full resize-y rounded-[14px] border border-line bg-white px-3.5 py-3 text-[0.9rem] text-ink"
        />

        <div className="flex flex-wrap gap-2">
          {reasons.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setReason(r)}
              className="rounded-full border border-line bg-white px-3 py-1.5 text-left text-[0.76rem] hover:border-burgundy hover:text-burgundy"
            >
              {r}
            </button>
          ))}
        </div>
      </div>
    </Dialog>
  );
}
