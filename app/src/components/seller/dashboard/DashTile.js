const tones = {
  default: "bg-[#f3e3df] text-[color:var(--seller-primary)]",
  hot: "bg-[#fde8d2] text-[color:var(--seller-orange)]",
  gold: "bg-[#fbefd2] text-[#c98a17]",
  ok: "bg-[#e0f3ea] text-[color:var(--seller-green)]",
  rose: "bg-[#f3e3df] text-[color:var(--seller-primary)]",
};

export default function DashTile({ tone = "default", size = "md", className = "", children }) {
  return (
    <span
      className={
        "grid flex-none place-items-center rounded-xl " +
        (size === "sm" ? "h-[34px] w-[34px] text-[15px] " : "h-[38px] w-[38px] text-[17px] ") +
        tones[tone] +
        " " +
        className
      }
    >
      {children}
    </span>
  );
}