
import { useState } from "react";
import {
  LuCopy,
  LuCheck,
  LuLandmark,
  LuChevronRight,
} from "react-icons/lu";

export default function BankCard({ paymentDetails, loading }) {
  const [copied, setCopied] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const copy = async () => {
    if (!paymentDetails?.account_number) return;

    try {
      await navigator.clipboard.writeText(
        paymentDetails.account_number.replace(/\s/g, "")
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="overflow-hidden rounded-[20px] border border-[#f3d5df] bg-[#fff4f6]">
      <button
        type="button"
        onClick={() => setShowDetails(!showDetails)}
        className="flex w-full items-center gap-3 p-4 text-left"
      >
        <span className="grid h-[46px] w-[46px] flex-none place-items-center rounded-[14px] bg-white text-[#7a1f2b]">
          <LuLandmark size={24} />
        </span>

        <span className="min-w-0 flex-1">
          <b className="block text-[14px] text-[#38272a]">
            {paymentDetails?.payment_method || "Payment Details"}
          </b>
          <small className="mt-1 block text-[11px] text-[#806d70]">
            Transfer payment to our official account
          </small>
        </span>

        <span className="flex items-center gap-1 text-[11px] font-bold text-[#7a1f2b]">
          {showDetails ? "Hide" : "View"}
          <LuChevronRight
            size={17}
            className={showDetails ? "rotate-90" : ""}
          />
        </span>
      </button>

      {showDetails && (
        <div className="mx-4 mb-4 rounded-[15px] border border-[#f0dce0] bg-white p-3.5">
          {loading ? (
            <p className="mb-0 text-[12px] text-[#806d70]">
              Loading payment details...
            </p>
          ) : paymentDetails ? (
            <>
              <small className="block text-[11px] text-[#887b70]">
                Account title
              </small>

              <b className="mt-0.5 block text-[13px] text-[#292524]">
                {paymentDetails.account_title || "Not available"}
              </b>

              <div className="mt-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <small className="block text-[11px] text-[#887b70]">
                    Account number
                  </small>

                  <b className="mt-0.5 block break-all font-mono text-[13px] text-[#292524]">
                    {paymentDetails.account_number || "Not available"}
                  </b>
                </div>

                {paymentDetails.account_number && (
                  <button
                    type="button"
                    onClick={copy}
                    className="flex flex-none items-center gap-1.5 rounded-xl bg-[#7a1f2b] px-3 py-2.5 text-[11px] font-bold text-white"
                  >
                    {copied ? <LuCheck size={14} /> : <LuCopy size={14} />}
                    {copied ? "Copied" : "Copy"}
                  </button>
                )}
              </div>

              {paymentDetails.payment_instructions && (
                <p className="mb-0 mt-3 text-[10px] leading-relaxed text-[#9a817e]">
                  {paymentDetails.payment_instructions}
                </p>
              )}
            </>
          ) : (
            <p className="mb-0 text-[12px] text-[#806d70]">
              Payment details are currently unavailable.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
