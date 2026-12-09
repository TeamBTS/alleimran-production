import Link from "next/link";
import SellerCard from "../common/SellerCard";
import DashTile from "./DashTile";

export default function StatCard({ href, tone, icon, label, value, unit, note }) {
  return (
    <SellerCard as={Link} href={href} className="relative block p-4">
      <DashTile tone={tone} size="sm" className="absolute right-3.5 top-3.5">
        {icon}
      </DashTile>
      <small className="block text-[12px] text-[color:var(--seller-muted)]">
        {label}
      </small>
      <strong className="mb-1.5 mt-2 block text-[26px] font-extrabold tracking-[-.02em]">
        {value}
        {unit && (
          <>
            {" "}
            <span className="text-[13px] font-medium text-[color:var(--seller-muted)]">
              {unit}
            </span>
          </>
        )}
      </strong>
      {note && (
        <em className="block text-[12px] not-italic text-[color:var(--seller-muted)]">
          {note}
        </em>
      )}
    </SellerCard>
  );
}