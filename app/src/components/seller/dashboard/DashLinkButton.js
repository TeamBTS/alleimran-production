import Link from "next/link";

export default function DashLinkButton({ href, big = false, badge, children }) {
  return (
    <Link
      href={href}
      className={
        "inline-flex items-center gap-2 rounded-[14px] bg-[var(--seller-primary)] px-[18px] text-[13px] font-bold text-white shadow-[0_8px_16px_rgba(122,31,43,.25)] active:bg-[var(--seller-primary-dark)] " +
        (big ? "py-3.5" : "py-3")
      }
    >
      {children}
      {badge !== undefined && (
        <i className="grid h-5 min-w-[20px] place-items-center rounded-[10px] bg-[var(--seller-orange)] text-[11px] not-italic">
          {badge}
        </i>
      )}
    </Link>
  );
}