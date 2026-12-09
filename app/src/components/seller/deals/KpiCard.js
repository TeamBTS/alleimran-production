export default function Eyebrow({ className = "", children }) {
  return (
    <div
      className={`text-[11px] font-bold uppercase tracking-[.12em] text-[var(--seller-muted)] ${className}`}
    >
      {children}
    </div>
  );
}