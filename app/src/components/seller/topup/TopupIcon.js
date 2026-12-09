const variants = {
  default: "bg-[#fde8d2] text-[color:var(--seller-primary)]",
  soft: "bg-[#fbe9dd] text-[color:var(--seller-primary)]",
  glass: "bg-white/[.14] text-[#f6d79a]",
};

export default function TopupIcon({ variant = "default", children }) {
  return (
    <span
      className={
        "grid h-[42px] w-[42px] flex-none place-items-center rounded-xl text-[18px] " +
        variants[variant]
      }
    >
      {children}
    </span>
  );
}