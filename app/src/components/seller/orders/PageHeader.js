import Eyebrow from "./Eyebrow";

export default function PageHeader({ eyebrow, title, subtitle, children }) {
  return (
    <header className="mb-4 flex items-end justify-between gap-3">
      <div>
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h1 className="mb-1 mt-1.5 text-[30px] font-extrabold leading-[1.1] tracking-[-.02em] lg:text-[34px]">
          {title}
        </h1>
        {subtitle && (
          <p className="text-[13px] text-[var(--seller-muted)]">{subtitle}</p>
        )}
      </div>
      {children && <div className="flex items-center gap-2.5">{children}</div>}
    </header>
  );
}