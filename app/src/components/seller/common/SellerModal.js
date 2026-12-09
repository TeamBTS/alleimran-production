
"use client";

import { LuX } from "react-icons/lu";
import SellerButton from "./SellerButton";

export default function SellerModal({
  title,
  onClose,
  onSubmit,
  submitLabel = "Save",
  children,
}) {
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <button
        type="button"
        className="absolute inset-0 cursor-pointer border-0 bg-transparent"
        aria-label="Close"
        onClick={onClose}
      />

      <form
        className="relative z-10 max-h-[88dvh] w-full max-w-[480px] overflow-y-auto rounded-[24px] border border-[#f0dfd0] bg-[#fffdfa] p-5 shadow-[0_20px_60px_rgba(40,20,15,.22)] sm:p-6"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
      >
        <header className="mb-5 flex items-center justify-between gap-3 border-b border-[#f0e5da] pb-4">
          <div>
            <p className="mb-1 text-[10px] font-bold uppercase tracking-[1.5px] text-[color:var(--seller-primary)]">
              Account settings
            </p>
            <h3 className="m-0 text-[17px] font-bold text-[color:var(--seller-text)]">
              {title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid h-9 w-9 flex-none cursor-pointer place-items-center rounded-full bg-[#f5ece6] text-[color:var(--seller-primary)] transition hover:bg-[#ead8ce]"
          >
            <LuX size={18} />
          </button>
        </header>

        <div className="flex flex-col gap-3">
          {children}
        </div>

        <footer className="mt-5 flex justify-end gap-2.5 border-t border-[#f0e5da] pt-4">
          <SellerButton variant="ghost" onClick={onClose}>
            Cancel
          </SellerButton>

          <SellerButton type="submit">
            {submitLabel}
          </SellerButton>
        </footer>
      </form>
    </div>
  );
}
