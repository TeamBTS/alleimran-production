import Link from "next/link";
import DashTile from "./DashTile";

export default function ActivityItem({ href, tone, icon, title, sub, time }) {
  return (
    <li>
      <Link href={href} className="flex items-center gap-3 py-2.5 text-[13px]">
        <DashTile tone={tone}>{icon}</DashTile>
        <div className="min-w-0 flex-1">
          <b className="block text-[13px] font-bold">{title}</b>
          <small className="text-[12px] text-[color:var(--seller-muted)]">{sub}</small>
        </div>
        <time className="text-[11px] text-[color:var(--seller-muted)]">{time}</time>
      </Link>
    </li>
  );
}