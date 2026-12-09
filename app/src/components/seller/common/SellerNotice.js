export default function SellerNotice({ hint, onClick, children }) {
  return (
    <div
      role="status"
      onClick={onClick}
      className="mb-4 flex items-center gap-3 rounded-[18px] bg-[#fdebd3] px-4 py-3.5 text-[13px] text-[color:var(--seller-primary)]"
    >
      {children}
      {hint && <small className="block text-[12px] text-inherit opacity-80">{hint}</small>}
    </div>
  );
}