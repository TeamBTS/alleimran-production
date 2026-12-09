export default function SellerPageHeader({
  eyebrow,
  title,
  description,
  action,
  serif = false,
}) {
  return (
    <header className="mb-4 flex items-end justify-between gap-3">
      <div>
        {eyebrow && (
          <div className="text-[11px] font-bold uppercase tracking-[.12em] text-[color:var(--seller-muted)]">
            {eyebrow}
          </div>
        )}
        <h1
          className={
            "mb-1 mt-1.5 text-[30px] leading-[1.1] tracking-[-.02em] lg:text-[34px] " +
            (serif
              ? "font-medium [font-family:var(--seller-font-serif),Georgia,serif]"
              : "font-extrabold")
          }
        >
          {title}
        </h1>
        {description && (
          <p className="m-0 text-[13px] text-[color:var(--seller-muted)]">
            {description}
          </p>
        )}
      </div>
      {action}
    </header>
  );
}