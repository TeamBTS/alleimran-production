
import {
  LuInfo,
  LuUserRound,
  LuStore,
} from "react-icons/lu";

import { OWNER, REST } from "../../../../src/helper/SellerHelper";
import FormField from "./FormField";
import ImageUpload from "./ImageUpload";

const card =
  "flex flex-col gap-4 rounded-[20px] border border-[color:var(--seller-line)] bg-[color:var(--seller-white)] p-4 shadow-[0_5px_18px_rgba(90,50,30,.04)] sm:p-5 md:p-6";

const grid = "grid grid-cols-2 gap-x-3 gap-y-4";

function SectionHeading({ icon: Icon, title, description }) {
  return (
    <div className="flex items-start gap-3">
      <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-[#f8ece8] text-lg text-[color:var(--seller-primary)]">
        <Icon size={19} />
      </span>

      <div className="min-w-0">
        <h2 className="text-[15px] font-bold text-[color:var(--seller-text)]">
          {title}
        </h2>
        <p className="mt-0.5 text-xs leading-relaxed text-[color:var(--seller-muted)]">
          {description}
        </p>
      </div>
    </div>
  );
}

// Step 1: owner + restaurant details aur logo
export default function StepDetails({
  values,
  onChange,
  logo,
  logoUrl,
  pickImg,
  tried,
  err,
  onNext,
}) {
  return (
    <form className="flex flex-col gap-4" onSubmit={onNext} noValidate>
      {/* Owner Information */}
      <section className={card}>
        <SectionHeading
          icon={LuUserRound}
          title="Owner Information"
          description="Add your personal contact details."
        />

        <div className={grid}>
          {OWNER.map((f) => (
            <FormField
              key={f.k}
              f={f}
              value={values[f.k]}
              onChange={onChange}
              tried={tried}
            />
          ))}
        </div>
      </section>

      {/* Restaurant Information */}
      <section className={card}>
        <h2 className="text-[15px] font-bold">Restaurant</h2>
        <ImageUpload
          text="Logo"
          file={logo}
          url={logoUrl}
          tried={tried}
          onPick={pickImg("logo")}
        />
        <div className={grid}>
          {REST.map((f) => (
            <FormField
              key={f.k}
              f={f}
              value={values[f.k]}
              onChange={onChange}
              tried={tried}
            />
          ))}
        </div>
      </section>

      {/* Error */}
      {err && (
        <div
          className="flex items-center gap-2 rounded-xl bg-[#fbe4e1] px-3.5 py-3 text-[13px] font-semibold text-[#b3261e]"
          role="alert"
        >
          <LuInfo className="flex-none" />
          {err}
        </div>
      )}

      {/* Continue */}
      <div className="flex gap-2.5 md:justify-end">
        <button
          type="submit"
          className="inline-flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-[14px] bg-[color:var(--seller-primary)] px-5 text-sm font-bold !text-white shadow-[0_8px_16px_rgba(122,31,43,0.2)] transition hover:bg-[color:var(--seller-primary-dark)] md:min-w-[170px] md:flex-none"
        >
          Continue
        </button>
      </div>
    </form>
  );
}
