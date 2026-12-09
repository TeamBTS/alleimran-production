
export default function AmountInput({ value, onChange, min, inputRef }) {
  return (
    <div className="flex h-[54px] items-center gap-2.5 rounded-2xl border border-[color:var(--seller-line)] bg-[#fffcf7] px-4 focus-within:border-[color:var(--seller-orange)] focus-within:shadow-[0_0_0_3px_rgba(242,140,40,.15)]">
      <span className="text-[13px] font-bold text-[color:var(--seller-primary)]">
        Rs.
      </span>

      <input
        ref={inputRef}
        type="number"
        inputMode="numeric"
        min={min}
        value={value}
        onChange={(e) => {
          const val = e.target.value;
          if (val === "" || Number(val) >= min) {
            onChange(e);
          }
        }}
        aria-label="Amount"
        className="min-w-0 flex-1 border-0 bg-transparent text-[17px] font-bold text-[color:var(--seller-text)] outline-0"
      />

      <em className="text-[11px] not-italic text-[#b9aea4]">PKR</em>
    </div>
  );
}
