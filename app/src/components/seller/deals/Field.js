export const INPUT =
  "w-full rounded-xl border border-[var(--seller-line)] bg-[var(--seller-bg)] px-3.5 py-3 text-sm text-[var(--seller-text)] outline-0 focus:border-[var(--seller-orange)]";

export default function Field({ label, children }) {
  return (
    <label className="mb-3.5 block">
      <span className="mb-1.5 block text-xs font-semibold">{label}</span>
      {children}
    </label>
  );
}