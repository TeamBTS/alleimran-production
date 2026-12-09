import { LuCalendarDays } from "react-icons/lu";

function RatingBar({ label, count, total }) {
  const percentage = total > 0
    ? Math.round((count / total) * 100)
    : 0;

  return (
    <div className="grid grid-cols-[76px_minmax(0,1fr)_42px] items-center gap-2.5 sm:grid-cols-[85px_minmax(0,1fr)_48px] sm:gap-3">
      <span className="text-[12px] font-medium text-[color:var(--seller-text)] sm:text-[13px]">
        {label} Stars
      </span>

      <div className="h-[10px] overflow-hidden rounded-full bg-[#eee9e5]">
        <div
          className="h-full rounded-full bg-[#851d2c] transition-all duration-500"
          style={{ width: `${percentage}%` }}
        />
      </div>

      <span className="text-right text-[12px] font-bold text-[color:var(--seller-text)] sm:text-[13px]">
        {percentage}%
      </span>
    </div>
  );
}

export default function RatingBreakdown({
  split,
  total,
  days,
  onDaysChange,
}) {
  return (
    <section className="rounded-[20px] border border-[#eee1d9] bg-white p-4 shadow-[0_3px_12px_rgba(70,35,20,0.05)] sm:p-5">
      <div className="mb-5 flex items-center justify-between gap-2">
        <div>
          <h3 className="m-0 text-[16px] font-extrabold text-[color:var(--seller-text)] sm:text-[18px]">
            Rating Overview
          </h3>

          <p className="mb-0 mt-1 text-[11px] text-[color:var(--seller-muted)]">
            Customer ratings distribution
          </p>
        </div>

        <label className="flex shrink-0 items-center gap-1.5 rounded-lg bg-[#fff8f2] px-2.5 py-2 text-[11px] font-semibold text-[color:var(--seller-primary)]">
          <LuCalendarDays size={14} />

          <select
            value={days}
            onChange={(e) => onDaysChange(e.target.value)}
            className="max-w-[88px] border-0 bg-transparent outline-none"
          >
            <option value="7">Last 7 Days</option>
            <option value="30">Last 30 Days</option>
            <option value="90">Last 90 Days</option>
          </select>
        </label>
      </div>

      <div className="space-y-4">
        {split.map((count, index) => (
          <RatingBar
            key={5 - index}
            label={5 - index}
            count={count}
            total={total}
          />
        ))}
      </div>
    </section>
  );
}