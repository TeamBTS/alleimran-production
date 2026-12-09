const variants = {
  primary:
    "bg-[var(--seller-primary)] text-white shadow-[0_8px_16px_rgba(122,31,43,.25)] active:bg-[var(--seller-primary-dark)]",
  ghost:
    "border border-[color:var(--seller-line)] bg-white text-[color:var(--seller-primary)]",
};

export default function SellerButton({
  variant = "primary",
  className = "",
  children,
  ...props
}) {
  return (
    <button
      type="button"
      className={
        "inline-flex cursor-pointer items-center justify-center gap-2 rounded-[14px] px-[18px] py-3 text-[13px] font-bold " +
        variants[variant] +
        " " +
        className
      }
      {...props}
    >
      {children}
    </button>
  );
}