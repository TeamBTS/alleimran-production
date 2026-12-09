import { validate } from "../../../../src/helper/SellerHelper";

// Ek input ya textarea, label aur error ke saath
export default function FormField({ f, value, onChange, tried }) {
  const e = tried ? validate(f, value) : "";
  const props = {
    value,
    onChange: (ev) => onChange(f.k, ev.target.value),
    placeholder: f.ph,
    "aria-invalid": !!e,
  };

  const control =
    "w-full rounded-xl border bg-[color:var(--seller-bg)] text-sm font-normal text-[color:var(--seller-text)] outline-none focus:shadow-[0_0_0_3px_rgba(242,140,40,0.18)] " +
    (e
      ? "border-[#b3261e] focus:border-[#b3261e]"
      : "border-[color:var(--seller-line)] focus:border-[color:var(--seller-orange)]");

  return (
    <label
      className={
        "flex flex-col gap-1.5 text-xs font-semibold " +
        (f.half ? "col-auto" : "col-span-full")
      }
    >
      <span className="flex items-baseline justify-between gap-2">
        {f.label}
        {f.opt && (
          <em className="text-[11.5px] font-normal not-italic text-[color:var(--seller-muted)]">
            optional
          </em>
        )}
        {f.max && (
          <small className="text-xs leading-normal text-[color:var(--seller-muted)]">
            {value.length}/{f.max}
          </small>
        )}
      </span>
      {f.area ? (
        <textarea
          rows={4}
          maxLength={f.max}
          className={control + " h-auto min-h-[96px] resize-y px-3.5 py-3"}
          {...props}
        />
      ) : (
        <input
          type={f.type || "text"}
          className={control + " h-[46px] px-3.5"}
          {...props}
        />
      )}
      {e && (
        <small className="text-xs font-semibold leading-normal !text-[#b3261e]">
          {e}
        </small>
      )}
    </label>
  );
}