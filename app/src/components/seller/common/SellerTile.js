const tones = {
  default: "bg-[#f3e3df] text-[color:var(--seller-primary)]",
  hot: "bg-[#fde8d2] text-[color:var(--seller-orange)]",
  ok: "bg-[#e0f3ea] text-[color:var(--seller-green)]",
  gold: "bg-[#fbefd2] text-[#c98a17]",
};

export default function SellerTile({ tone = "default", children }) {
  return (
    <span
      className={
        "grid h-10 w-10 flex-none place-items-center rounded-xl text-[18px] " +
        tones[tone]
      }
    >
      {children}
    </span>
  );
}