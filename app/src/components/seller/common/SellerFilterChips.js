export default function SellerFilterChips({ options, value, onChange }) {
  return (
    <div className="mb-3.5 flex gap-2 overflow-x-auto pb-0.5">
      {options.map(([k, label]) => (
        <button
          key={k}
          type="button"
          onClick={() => onChange(k)}
          className={
            "cursor-pointer whitespace-nowrap rounded-full border px-4 py-2 text-[12.5px] font-semibold " +
            (value === k
              ? "border-[color:var(--seller-primary)] bg-[var(--seller-primary)] text-white"
              : "border-[color:var(--seller-line)] bg-white text-[color:var(--seller-text)]")
          }
        >
          {label}
        </button>
      ))}
    </div>
  );
}