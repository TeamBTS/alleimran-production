import { ArrowRight } from "lucide-react";

// 6th card: click par /deals page khulta hai
export default function ViewMoreCard() {
  return (
    <a
      href="/deals"
      className="group flex min-h-[220px] flex-col items-center justify-center gap-3 rounded-[16px] border border-burgundy bg-burgundy p-4 text-center text-beige shadow-[0_8px_20px_rgba(122,31,43,0.08)] transition hover:bg-burgundy-dark hover:shadow-[0_14px_30px_rgba(122,31,43,0.16)] sm:rounded-[22px]"
    >
      <span className="grid size-12 place-items-center rounded-full bg-beige text-burgundy transition-transform group-hover:translate-x-1 sm:size-14">
        <ArrowRight className="size-6" strokeWidth={2.5} />
      </span>
      <span className="font-display text-[1.15rem] leading-tight sm:text-[1.6rem]">View more deals</span>
    </a>
  );
}
