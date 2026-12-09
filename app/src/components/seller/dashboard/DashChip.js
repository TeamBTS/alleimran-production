export default function DashChip({ green = false, children }) {
  return (
    <i
      className={
        "inline-flex items-center gap-[5px] rounded-full px-2.5 py-1 text-[11px] font-bold not-italic " +
        (green
          ? "bg-[#e0f3ea] uppercase tracking-[.04em] text-[color:var(--seller-green)]"
          : "bg-[#fdebd3] text-[#b8691a]")
      }
    >
      {children}
    </i>
  );
}