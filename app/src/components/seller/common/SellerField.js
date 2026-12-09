export default function SellerField({ label, ...inputProps }) {
  return (
    <label className="mb-3.5 block">
      <span className="mb-1.5 block text-xs font-semibold">{label}</span>
      <input
        {...inputProps}
        className="w-full rounded-xl border border-[color:var(--seller-line)] bg-[var(--seller-bg)] px-3.5 py-3 text-sm text-[color:var(--seller-text)] outline-0 focus:border-[color:var(--seller-orange)]"
      />
    </label>
  );
}