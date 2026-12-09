export default function SellerBadge({ children }) {
  return (
    <span className="flex items-center gap-2 rounded-xl border border-[color:var(--seller-line)] bg-white px-3.5 py-2.5 text-[12px] font-semibold">
      {children}
    </span>
  );
}