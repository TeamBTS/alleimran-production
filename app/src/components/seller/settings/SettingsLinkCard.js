
import SellerCard from "../common/SellerCard";

export default function SettingsLinkCard({
  icon,
  tone,
  title,
  desc,
  action,
  onClick,
}) {
  const isHot = tone === "hot";

  return (
    <SellerCard
      as="button"
      onClick={onClick}
      className="group mt-4 flex w-full cursor-pointer items-center justify-between gap-3 rounded-[22px] border border-[#f0dfd0] bg-white px-4 py-4 text-left text-[color:var(--seller-text)] shadow-[0_8px_25px_rgba(87,45,24,.055)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(87,45,24,.10)] sm:px-5 sm:py-[18px]"
    >
      <span className="flex min-w-0 flex-1 items-center gap-3.5">
        <span
          className={
            "grid h-[52px] w-[52px] flex-none place-items-center rounded-full " +
            (isHot
              ? "bg-[#fff0dc] text-[#a34a13]"
              : "bg-[#f8e5df] text-[#7a1f2b]")
          }
        >
          {icon}
        </span>

        <span className="min-w-0">
          <b className="block text-[14px] font-bold text-[#681522] sm:text-[16px]">
            {title}
          </b>

          <small className="mt-1 block text-[11px] leading-relaxed text-[#806d60] sm:text-[13px]">
            {desc}
          </small>
        </span>
      </span>

      <span className="flex-none">{action}</span>
    </SellerCard>
  );
}
