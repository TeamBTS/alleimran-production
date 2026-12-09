
import { fmt } from "../../../helper/SellerHelper";

export default function AmountChips({ options, value, onPick }) {
  return (
    <div className="mt-3 grid grid-cols-3 gap-2">
      {options.map((q) => {
        const active = Number(value) === q;

        return (
          <button
            type="button"
            key={q}
            onClick={() => onPick(q)}
            className={
              "min-h-[46px] rounded-xl border px-2 py-2 text-[12px] font-bold transition " +
              (active
                ? "border-[#7a1f2b] bg-[#7a1f2b] text-white shadow-[0_5px_12px_rgba(122,31,43,.18)]"
                : "border-[#e8ded8] bg-white text-[#292524] hover:border-[#c98d80]")
            }
          >
            {fmt(q)}
          </button>
        );
      })}
    </div>
  );
}
