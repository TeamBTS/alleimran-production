export default function Tabs({ tabs, value, onChange, badges = {}, className = "" }) {
  return (
    <div
      role="tablist"
      className={`flex max-w-full gap-1 overflow-x-auto rounded-[14px] bg-[#f7ecdf] p-1 ${className}`}
    >
      {tabs.map(([k, label]) => (
        <button
          key={k}
          role="tab"
          aria-selected={value === k}
          onClick={() => onChange(k)}
          className={`flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-[11px] px-3.5 py-[9px] text-[13px] font-semibold ${
            value === k
              ? "bg-white text-[var(--seller-text)] shadow-[var(--seller-shadow)]"
              : "text-[var(--seller-muted)]"
          }`}
        >
          {label}
          {badges[k] > 0 && (
            <i className="grid h-[18px] min-w-[18px] place-items-center rounded-[9px] bg-[var(--seller-orange)] text-[10px] not-italic text-white">
              {badges[k]}
            </i>
          )}
        </button>
      ))}
    </div>
  );
}