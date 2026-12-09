
import { cloneElement } from "react";

export default function InfoItem({ icon, label, value }) {
  return (
    <div className="flex min-w-0 items-start gap-3">
      <span className="grid h-9 w-9 flex-none place-items-center rounded-xl bg-[#f8eee7] text-[#7a1f2b]">
        {cloneElement(icon, { size: 19 })}
      </span>

      <div className="min-w-0 pt-0.5">
        <small className="mb-0.5 block text-[12px] text-[#806d60]">
          {label}
        </small>

        <b className="block break-words text-[13px] font-bold leading-relaxed text-[#391d1b] sm:text-[14px]">
          {value}
        </b>
      </div>
    </div>
  );
}
