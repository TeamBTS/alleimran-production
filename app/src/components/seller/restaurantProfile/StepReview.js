import { LuInfo, LuShieldCheck } from "react-icons/lu";
import ReviewSummary from "./ReviewSummary";

const chk =
  "flex cursor-pointer items-start gap-2.5 text-[13px] leading-normal";
const chkInput = "mt-px h-5 w-5 flex-none accent-[color:var(--seller-primary)]";
const link = "text-[color:var(--seller-primary)] underline";
const btn =
  "inline-flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-[14px] px-5 text-sm font-bold md:min-w-[170px] md:flex-none ";

// Step 3: summary, do checkboxes aur submit button
export default function StepReview({
  summaryProps,
  status,
  agree,
  setAgree,
  setErr,
  err,
  loading,
  onEdit,
  onBack,
  onSubmit,
}) {
  const tick = (key) => (e) => {
    setAgree({ ...agree, [key]: e.target.checked });
    setErr("");
  };

  return (
    <div className="flex flex-col gap-4">
      <ReviewSummary {...summaryProps} editable onEdit={onEdit} />

      <section className="flex flex-col gap-3.5 rounded-[22px] border border-[color:var(--seller-line)] bg-[color:var(--seller-white)] p-[18px] [box-shadow:var(--seller-shadow)] md:p-[22px]">
        <label className={chk}>
          <input
            type="checkbox"
            className={chkInput}
            checked={agree.terms}
            onChange={tick("terms")}
          />
          <span>
            I agree to the{" "}
            <a href="/terms" className={link} target="_blank" rel="noreferrer">
              Terms of Service
            </a>{" "}
            and{" "}
            <a
              href="/privacy"
              className={link}
              target="_blank"
              rel="noreferrer"
            >
              Privacy Policy
            </a>
            .
          </span>
        </label>
        <label className={chk}>
          <input
            type="checkbox"
            className={chkInput}
            checked={agree.kyc}
            onChange={tick("kyc")}
          />
          My documents must only be used to verify my restaurant.
        </label>
      </section>

      {err && (
        <div
          className="flex items-center gap-2 rounded-xl bg-[#fbe4e1] px-3.5 py-3 text-[13px] font-semibold text-[#b3261e]"
          role="alert"
        >
          <LuInfo /> {err}
        </div>
      )}
      <div className="flex gap-2.5 md:justify-end">
        <button
          type="button"
          className={
            btn +
            "border border-[color:var(--seller-line)] bg-white !text-[color:var(--seller-primary)] hover:bg-[color:var(--seller-bg)]"
          }
          onClick={onBack}
        >
          Back
        </button>
        <button
          type="button"
          className={
            btn +
            "bg-[color:var(--seller-primary)] !text-white shadow-[0_8px_16px_rgba(122,31,43,0.2)] hover:bg-[color:var(--seller-primary-dark)]"
          }
          onClick={onSubmit}
          disabled={loading}
        >
          <LuShieldCheck />{" "}
          {loading
            ? "Submitting..."
            : status === "rejected"
              ? "Resubmit for review"
              : "Submit for review"}
        </button>
      </div>
    </div>
  );
}
