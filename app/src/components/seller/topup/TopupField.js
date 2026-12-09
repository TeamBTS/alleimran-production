export default function TopupField(props) {
  return (
    <input
      {...props}
      className="h-[54px] w-full rounded-2xl border border-[color:var(--seller-line)] bg-[#fffcf7] px-4 text-[14px] text-[color:var(--seller-text)] outline-0 focus:border-[color:var(--seller-orange)] focus:shadow-[0_0_0_3px_rgba(242,140,40,.15)]"
    />
  );
}