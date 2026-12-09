import Link from "next/link";

export default function PulseItem({ href, icon, label, value, unit, tight = false, note, noteUp = false }) {
  return (
    <Link
      href={href}
      className="block border-l border-[color:var(--seller-line)] px-2 first:border-0 first:pl-0"
    >
      <small className="flex items-center gap-[5px] text-[10px] font-bold uppercase tracking-[.08em] text-[color:var(--seller-muted)]">
        {icon} {label}
      </small>
      <strong className="mb-0.5 mt-1.5 block text-[24px] font-extrabold">
        {value}
        {!tight && " "}
        <span className="text-[13px] font-medium text-[color:var(--seller-muted)]">
          {unit}
        </span>
      </strong>
      <em
        className={
          "text-[11px] not-italic " +
          (noteUp
            ? "inline-flex items-center gap-[3px] font-semibold text-[color:var(--seller-green)]"
            : "text-[color:var(--seller-muted)]")
        }
      >
        {note}
      </em>
    </Link>
  );
}