
import { LuUpload, LuX, LuFileCheck2 } from "react-icons/lu";

export default function ReceiptUpload({ file, onPick, onRemove }) {
  return (
    <div className="rounded-[16px] border-[1.5px] border-dashed border-[#dfc9b9] bg-[#fffcf8] p-4">
      {file ? (
        <div className="flex items-center gap-3">
          {file.image ? (
            <img
              src={file.url}
              alt="Receipt preview"
              className="h-11 w-11 flex-none rounded-xl object-cover"
            />
          ) : (
            <span className="grid h-11 w-11 flex-none place-items-center rounded-xl bg-[#fbe9dd] text-[#7a1f2b]">
              <LuFileCheck2 size={22} />
            </span>
          )}

          <div className="min-w-0 flex-1">
            <b className="block truncate text-[12px] text-[#292524]">
              {file.name}
            </b>
            <small className="text-[11px] text-[#94877e]">
              {(file.size / 1024).toFixed(0)} KB
            </small>
          </div>

          <button
            type="button"
            onClick={onRemove}
            aria-label="Remove receipt"
            className="grid h-9 w-9 flex-none place-items-center rounded-full bg-[#fbe3e3] text-[#b3261e]"
          >
            <LuX size={17} />
          </button>
        </div>
      ) : (
        <label className="flex cursor-pointer flex-col items-center justify-center py-3 text-center">
          <span className="mb-2 grid h-11 w-11 place-items-center rounded-full bg-[#fbe9dd] text-[#7a1f2b]">
            <LuUpload size={21} />
          </span>

          <b className="text-[13px] text-[#292524]">
            Upload payment receipt
          </b>

          <small className="mt-1 text-[11px] text-[#94877e]">
            JPG, PNG or PDF · Maximum 8 MB
          </small>

          <span className="mt-3 rounded-xl border border-[#e7d8cc] bg-white px-4 py-2 text-[11px] font-bold text-[#7a1f2b]">
            Browse files
          </span>

          <input
            type="file"
            accept=".jpg,.jpeg,.png,.pdf,image/*,application/pdf"
            hidden
            onChange={onPick}
          />
        </label>
      )}
    </div>
  );
}
