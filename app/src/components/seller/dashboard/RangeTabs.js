export default function RangeTabs({ tabs, value, onChange, className = "" }) {
  return (
    <div
      role="tablist"
      className={
        "grid grid-cols-3 gap-1 rounded-[14px] border border-[color:var(--seller-line)] bg-[var(--seller-bg)] p-1 " +
        className
      }
    >
      {tabs.map(([k, l]) => (
        <button
          key={k}
          type="button"
          role="tab"
          aria-selected={value === k}
          onClick={() => onChange(k)}
          className={
            "cursor-pointer rounded-[11px] px-2 py-[11px] text-[13px] font-bold " +
            (value === k
              ? "bg-[var(--seller-primary)] text-white"
              : "bg-transparent text-[color:var(--seller-muted)]")
          }
        >
          {l}
        </button>
      ))}
    </div>
  );
}