
import { LuImagePlus } from "react-icons/lu";
import { IMG_MAX_MB } from "../../../../src/helper/SellerHelper";

export default function ImageUpload({ text, file, url, tried, onPick }) {
  return (
    <label
      className={
        "group relative flex h-[112px] cursor-pointer flex-col items-center justify-center gap-1 overflow-hidden rounded-2xl border-[1.5px] bg-[color:var(--seller-bg)] bg-cover bg-center p-2 text-center transition hover:border-[color:var(--seller-primary)] sm:h-[125px] " +
        (url
          ? "border-solid border-[color:var(--seller-primary)]"
          : "border-dashed border-[#dfc6b4] hover:bg-[#fff9f4]")
      }
      style={url ? { backgroundImage: `url(${url})` } : undefined}
    >
      {url ? (
        <>
          <span className="absolute inset-0 bg-black/15 transition group-hover:bg-black/30" />
          <span className="absolute bottom-2 right-2 z-10 rounded-lg bg-black/60 px-2.5 py-1 text-[11px] font-semibold text-white">
            Change
          </span>
        </>
      ) : (
        <>
          <span className="mb-1 grid h-9 w-9 place-items-center rounded-xl bg-[#f4e5df] text-[color:var(--seller-primary)]">
            <LuImagePlus size={19} />
          </span>

          <b className="text-[12px] font-bold text-[color:var(--seller-text)] sm:text-[13px]">
            {text}
          </b>

          <small className="text-[10px] leading-normal text-[color:var(--seller-muted)] sm:text-[11px]">
            Upload image · Max {IMG_MAX_MB} MB
          </small>
        </>
      )}

      <input
        type="file"
        accept="image/*"
        hidden
        onChange={onPick}
      />
    </label>
  );
}
