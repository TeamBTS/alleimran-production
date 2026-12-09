import { LuCheck, LuFileText, LuInfo, LuUpload, LuX } from "react-icons/lu";
import {
  KYC_DOCS,
  KYC_ALLOWED,
  KYC_MAX_MB,
  TYPES,
  kb,
} from "../../../../src/helper/SellerHelper";

const small = "text-xs leading-normal text-[color:var(--seller-muted)]";
const btn =
  "inline-flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-[14px] px-5 text-sm font-bold md:min-w-[170px] md:flex-none ";

// Step 2: PDF upload aur admin ke liye note
export default function StepDocuments({
  doc,
  setDoc,
  note,
  setNote,
  pickDoc,
  err,
  onBack,
  onNext,
}) {
  return (
    <form className="flex flex-col gap-4" onSubmit={onNext}>
      <section className="flex flex-col gap-3.5 rounded-[22px] border border-[color:var(--seller-line)] bg-[color:var(--seller-white)] p-[18px] [box-shadow:var(--seller-shadow)] md:p-[22px]">
        <h2 className="text-[15px] font-bold">Required documents</h2>
        <ul className="m-0 grid list-none gap-2.5 p-0">
          {KYC_DOCS.map((d) => (
            <li key={d} className="flex items-center gap-2.5 text-[13px]">
              <LuCheck className="h-5 w-5 flex-none rounded-full bg-[color:var(--seller-primary)] p-1 text-white" />{" "}
              {d}
            </li>
          ))}
        </ul>

        {doc ? (
          <div className="flex items-center gap-3 rounded-[14px] border border-[color:var(--seller-line)] bg-[color:var(--seller-bg)] px-3.5 py-3">
            <span className="grid h-[38px] w-[38px] flex-none place-items-center rounded-xl bg-[#f3e3df] text-lg text-[color:var(--seller-primary)]">
              <LuFileText />
            </span>
            <div className="min-w-0 flex-1">
              <b className="block break-words text-sm">{doc.name}</b>
              <small className={small}>{kb(doc.size)}</small>
            </div>
            <button
              type="button"
              className="grid h-9 w-9 flex-none cursor-pointer place-items-center rounded-[10px] border border-[color:var(--seller-line)] bg-white text-[color:var(--seller-text)]"
              aria-label="Remove file"
              onClick={() => setDoc(null)}
            >
              <LuX />
            </button>
          </div>
        ) : (
          <label className="flex cursor-pointer flex-col items-center gap-1 rounded-2xl border-[1.5px] border-dashed border-[#e3c9a8] bg-[color:var(--seller-bg)] px-3.5 py-[26px] text-center text-[22px] text-[color:var(--seller-primary)] hover:border-[color:var(--seller-orange)]">
            <LuUpload />
            <b className="text-sm">Upload single {TYPES}</b>
            <small className={small}>
              {TYPES} only · Max {KYC_MAX_MB} MB
            </small>
            <input
              type="file"
              hidden
              accept={KYC_ALLOWED.map((e) => "." + e).join(",")}
              onChange={pickDoc(false)}
            />
          </label>
        )}

        <label className="col-span-full flex flex-col gap-1.5 text-xs font-semibold">
          <span className="flex items-baseline justify-between gap-2">
            Note for admin
            <em className="text-[11.5px] font-normal not-italic text-[color:var(--seller-muted)]">
              optional
            </em>
          </span>
          <textarea
            rows={3}
            className="h-auto min-h-[96px] w-full resize-y rounded-xl border border-[color:var(--seller-line)] bg-[color:var(--seller-bg)] px-3.5 py-3 text-sm font-normal text-[color:var(--seller-text)] outline-none focus:border-[color:var(--seller-orange)] focus:shadow-[0_0_0_3px_rgba(242,140,40,0.18)]"
            value={note}
            placeholder="Anything we should know?"
            onChange={(e) => setNote(e.target.value)}
          />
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
          type="submit"
          className={
            btn +
            "bg-[color:var(--seller-primary)] !text-white shadow-[0_8px_16px_rgba(122,31,43,0.2)] hover:bg-[color:var(--seller-primary-dark)]"
          }
        >
          Continue
        </button>
      </div>
    </form>
  );
}