import { LuCamera, LuInfo, LuUpload, LuX } from "react-icons/lu";
import {
  REST,
  KYC_ALLOWED,
  KYC_MAX_MB,
  TYPES,
  kb,
} from "../../../../src/helper/SellerHelper";
import FormField from "./FormField";

const card =
  "flex flex-col gap-3.5 rounded-[22px] border border-[color:var(--seller-line)] bg-[color:var(--seller-white)] p-[18px] [box-shadow:var(--seller-shadow)] md:p-[22px]";
const small = "text-xs leading-normal text-[color:var(--seller-muted)]";
const btn =
  "inline-flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-[14px] px-5 text-sm font-bold md:min-w-[170px] md:flex-none ";

// Approved profile ka edit mode. Save / Cancel neechy hain, error ke bilkul sath.
export default function ProfileEdit({
  values,
  onChange,
  logoUrl,
  pickImg,
  doc,
  docName,
  pickDoc,
  onClearDoc,
  tried,
  err,
  onSave,
  onCancel,
}) {
  // index ki jagah key se field uthao, taake REST badalne par kuch na tute
  const F = Object.fromEntries(REST.map((f) => [f.k, f]));

  const field = (f) => (
    <FormField
      key={f.k}
      f={f}
      value={values[f.k]}
      onChange={onChange}
      tried={tried}
    />
  );

  return (
    <form
      id="spf-edit"
      className="flex flex-col gap-4"
      onSubmit={onSave}
      noValidate
    >
      <div className="flex items-start gap-3 rounded-2xl border border-[color:var(--seller-line)] bg-[#fdebd3] px-4 py-3.5">
        <span className="grid h-[38px] w-[38px] flex-none place-items-center rounded-xl bg-white/70 text-lg text-[color:var(--seller-primary)]">
          <LuInfo />
        </span>
        <div>
          <b className="mb-0.5 block text-sm">
            Your previous data will be replaced
          </b>
          <p className="text-[13px] leading-normal text-[color:var(--seller-text)] opacity-80">
            If you update your details or documents, the previous information
            will be lost and cannot be recovered.
          </p>
        </div>
      </div>

      {/* logo + restaurant name (cover ke bina) */}
      <section className={card}>
        <div className="flex items-start gap-4">
          <div className="relative flex-none">
            <label
              className="grid h-[76px] w-[76px] cursor-pointer place-items-center overflow-hidden rounded-[22px] border border-[color:var(--seller-line)] bg-[color:var(--seller-primary)] font-[family-name:var(--seller-font-serif),Georgia,serif] text-[32px] text-white"
              title="Change logo"
            >
              {logoUrl ? (
                <img
                  src={logoUrl}
                  alt="Restaurant logo"
                  className="h-full w-full object-cover"
                />
              ) : (
                (values.restName || "R").charAt(0)
              )}
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={pickImg("logo")}
              />
            </label>
            <span className="pointer-events-none absolute -bottom-1 -right-1 grid h-7 w-7 place-items-center rounded-full border-2 border-white bg-[color:var(--seller-primary)] text-xs text-white">
              <LuCamera />
            </span>
          </div>
          <div className="min-w-0 flex-1">{field(F.restName)}</div>
        </div>
      </section>

      <div className="grid items-start gap-4 md:grid-cols-2 md:gap-5">
        <section className={card}>
          <h2 className="text-[15px] font-bold">About your restaurant</h2>
          {field(F.desc)}
        </section>
        <section className={card}>
          <h2 className="text-[15px] font-bold">Contact and location</h2>
          <div className="grid grid-cols-2 gap-x-3 gap-y-3.5">
            {[F.restPhone, F.street, F.city].map(field)}
          </div>
        </section>
      </div>

      <section className={card}>
        <h2 className="text-[15px] font-bold">Verification document</h2>
        <div className="flex items-center gap-3 rounded-[14px] border border-[color:var(--seller-line)] bg-[color:var(--seller-bg)] px-3.5 py-3">
          <div className="min-w-0 flex-1">
            <b className="block break-words text-sm">
              {doc ? doc.name : docName || "No document"}
            </b>
            <small className={small}>
              {doc ? `New file · ${kb(doc.size)}` : "Current document"}
            </small>
          </div>
          {doc && (
            <button
              type="button"
              className="grid h-9 w-9 flex-none cursor-pointer place-items-center rounded-[10px] border border-[color:var(--seller-line)] bg-white text-[color:var(--seller-text)]"
              onClick={onClearDoc}
              aria-label="Remove new document"
            >
              <LuX />
            </button>
          )}
        </div>
        <label className="inline-flex h-[38px] cursor-pointer items-center justify-center gap-2 rounded-[14px] border border-[color:var(--seller-line)] bg-white px-3.5 text-[13px] font-bold !text-[color:var(--seller-primary)] hover:bg-[color:var(--seller-bg)]">
          <LuUpload /> {doc ? "Choose a different file" : "Upload new document"}
          <input
            type="file"
            hidden
            accept={KYC_ALLOWED.map((e) => "." + e).join(",")}
            onChange={pickDoc()}
          />
        </label>
        <small className={small}>
          Only {TYPES} files, up to {KYC_MAX_MB} MB. Your old document will be
          replaced.
        </small>
      </section>

      <p className="text-center text-[13px] leading-normal text-[color:var(--seller-muted)]">
        Your changes are saved right away, and our team will be notified.
      </p>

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
          onClick={onCancel}
        >
          Cancel
        </button>
        <button
          type="submit"
          className={
            btn +
            "bg-[color:var(--seller-primary)] !text-white shadow-[0_8px_16px_rgba(122,31,43,0.2)] hover:bg-[color:var(--seller-primary-dark)]"
          }
        >
          Save changes
        </button>
      </div>
    </form>
  );
}
