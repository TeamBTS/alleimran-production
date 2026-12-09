import { ChevronRight } from "lucide-react";

// Ek row: [icon] label ........ [>]
// href de to link banta hai, warna button (onClick). danger = laal (logout).
export default function MoreRow({ href, onClick, icon, label, danger = false }) {
  const cls =
    "flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors " +
    (danger ? "hover:bg-red-50 active:bg-red-50" : "hover:bg-beige active:bg-beige");

  const content = (
    <>
      <span
        className={
          "grid size-9 flex-none place-items-center rounded-xl " +
          (danger ? "bg-red-50 text-red-600" : "bg-beige text-burgundy")
        }
      >
        {icon}
      </span>
      <span className={"flex-1 text-[0.92rem] font-semibold " + (danger ? "text-red-600" : "text-burgundy-dark")}>
        {label}
      </span>
      {!danger && <ChevronRight className="size-[18px] flex-none text-stone-400" strokeWidth={2.2} />}
    </>
  );

  return href ? (
    <a href={href} className={cls}>
      {content}
    </a>
  ) : (
    <button type="button" onClick={onClick} className={cls}>
      {content}
    </button>
  );
}