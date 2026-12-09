const TONES = {
  green:
    "bg-[#e0f3ea] text-[var(--seller-green)] uppercase tracking-[.04em]",
  grey: "bg-[#f1ebe6] text-[var(--seller-muted)]",
  orange: "bg-[#fdebd3] text-[#b8691a]",
};

export default function Chip({ tone = "green", children }) {
  return (
    <i
      className={`inline-flex items-center gap-[5px] rounded-full px-2.5 py-1 text-[11px] font-bold not-italic ${TONES[tone]}`}
    >
      {children}
    </i>
  );
}