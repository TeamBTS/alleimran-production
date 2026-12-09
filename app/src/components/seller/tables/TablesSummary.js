
import {
  LuArmchair,
  LuCheck,
  LuUtensils,
} from "react-icons/lu";
import SellerCard from "../common/SellerCard";

function StatCard({ value, label, icon: Icon, color, }) {
  return (
    <SellerCard className="relative flex min-h-[112px] flex-col items-center justify-center gap-1.5 overflow-hidden border border-[#f0dfd2] bg-white p-2 shadow-[0_5px_18px_rgba(90,50,30,.04)] sm:min-h-[105px] sm:flex-row sm:justify-start sm:gap-3 sm:p-5">

      {/* Main Icon */}
      <div
        className="relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full text-white shadow-sm sm:h-14 sm:w-14"
        style={{ backgroundColor: color }}
      >
        <Icon size={19} className="sm:hidden" />
        <Icon size={25} className="hidden sm:block" />
      </div>

      {/* Stat Details */}
      <div className="relative z-10 min-w-0 text-center sm:text-left">
        <b className="block text-[23px] font-extrabold leading-none tracking-[-.02em] text-[#32171b] sm:text-[32px]">
          {value}
        </b>

        <small className="mt-1 block text-[10px] font-medium leading-tight text-[#806f64] sm:text-sm">
          {label}
        </small>
      </div>

    </SellerCard>
  );
}

export default function TablesSummary({ total, ready, busy }) {
  return (
    <div className="mb-4 grid grid-cols-3 gap-2 sm:gap-4">
      <StatCard
        value={total}
        label="Total Tables"
        icon={LuArmchair}
        color="#781b2a"
        soft="#781b2a"
      />

      <StatCard
        value={ready}
        label="Ready Tables"
        icon={LuCheck}
        color="#24996c"
        soft="#24996c"
      />

      <StatCard
        value={busy}
        label="Ordering"
        icon={LuUtensils}
        color="#f28b20"
        soft="#f28b20"
      />
    </div>
  );
}
