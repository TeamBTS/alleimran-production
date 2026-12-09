const base =
  "flex cursor-pointer items-center justify-center gap-2 rounded-[14px] font-bold disabled:cursor-not-allowed disabled:opacity-[.55] ";

const sizes = {
  default:
    "bg-[var(--seller-primary)] px-5 py-3.5 text-[13px] text-white shadow-[0_8px_16px_rgba(122,31,43,.25)] active:bg-[var(--seller-primary-dark)] disabled:shadow-none",
  full: "h-[54px] w-full bg-[var(--seller-primary)] px-5 py-3.5 text-[14px] text-white shadow-[0_8px_16px_rgba(122,31,43,.25)] active:bg-[var(--seller-primary-dark)] disabled:shadow-none",
  small:
    "border border-[color:var(--seller-line)] bg-white px-3 py-[9px] text-[12px] text-[color:var(--seller-primary)]",
};

export default function TopupButton({
  size = "default",
  type = "button",
  className = "",
  children,
  ...props
}) {
  return (
    <button
      type={type}
      className={base + sizes[size] + " " + className}
      {...props}
    >
      {children}
    </button>
  );
}