const TONES = {
  default: "bg-[#f3e3df] text-[var(--seller-primary)]",
  rose: "bg-[#f3e3df] text-[var(--seller-primary)]",
  hot: "bg-[#fde8d2] text-[var(--seller-orange)]",
  gold: "bg-[#fbefd2] text-[#c98a17]",
  ok: "bg-[#e0f3ea] text-[var(--seller-green)]",
  onDark: "bg-white/20 text-white",
};

const SIZES = {
  sm: "h-[34px] w-[34px] text-[15px]",
  lg: "h-[38px] w-[38px] text-[17px]",
  xl: "h-10 w-10 text-lg",
};

export default function Tile({ tone = "default", size = "lg", className = "", children }) {
  return (
    <span
      className={`grid flex-none place-items-center rounded-xl ${SIZES[size]} ${TONES[tone] || TONES.default} ${className}`}
    >
      {children}
    </span>
  );
}