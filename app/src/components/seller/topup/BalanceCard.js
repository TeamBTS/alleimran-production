
import { LuWallet, LuShieldCheck, LuChevronRight } from "react-icons/lu";
import { fmt } from "../../../helper/SellerHelper";

export default function BalanceCard({ balance, min }) {
  return (
    <section className="relative overflow-hidden rounded-[20px] border border-[#f1dfce] bg-[#fffdfa] px-3 py-2.5 shadow-[0_7px_20px_rgba(87,45,24,.07)] sm:px-4 sm:py-3">
      <div className="flex items-center gap-2.5">
        <span className="grid h-[44px] w-[44px] flex-none place-items-center rounded-full bg-[#fff0d9] text-[#7a1f2b] sm:h-[48px] sm:w-[48px]">
          <LuWallet size={22} />
        </span>

        <div className="min-w-0 flex-1">
          <p className="mb-0.5 text-[11px] font-medium text-[#76685e] sm:text-[12px]">
            Restaurant Balance
          </p>
          <h2 className="mb-0 text-[22px] font-extrabold leading-tight tracking-tight text-[#7a1f2b] sm:text-[27px]">
            {fmt(balance)}
          </h2>
        </div>

        <LuChevronRight className="flex-none text-[#7a1f2b]" size={19} />
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-t border-[#f0e5da] pt-2">
        <span className="text-[10px] text-[#887b70] sm:text-[11px]">
          Minimum top-up: <b className="text-[#4a3932]">{fmt(min)}</b>
        </span>

        <span className="flex items-center gap-1 text-[9px] font-semibold text-[#39845f] sm:text-[10px]">
          <LuShieldCheck size={12} />
          Secure verification
        </span>
      </div>
    </section>
  );
}
