export default function TopupLabel({ hint, children }) {
  return (
    <div className="mb-[7px] mt-[18px] flex justify-between gap-2 text-[12px] font-bold">
      <span>{children}</span>
      {hint && (
        <small className="text-[12px] font-semibold text-[color:var(--seller-muted)]">
          {hint}
        </small>
      )}
    </div>
  );
}