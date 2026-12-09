const tones = {
  default: "bg-[#fdebd3] text-[#b8691a]",
  green: "bg-[#e0f3ea] text-[color:var(--seller-green)]",
  grey: "bg-[#f1ebe6] text-[color:var(--seller-muted)]",
};

export default function SellerChip({ tone, green = false, children }) {
  const t = tone ?? (green ? "green" : "default");
  return (
    <span
      className={
        "inline-flex items-center gap-[5px] rounded-full px-2.5 py-1 text-[11px] font-bold " +
        tones[t]
      }
    >
      {children}
    </span>
  );
}