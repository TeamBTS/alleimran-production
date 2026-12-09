import { fallbackImg } from "./homeUtils";

// "Deal of the day" jaisa banner. Sab text props se aata hai.
export default function PromoBanner({ image, imageAlt = "", eyebrow, title, text, href = "/deals", cta = "View deal" }) {
  return (
    <section className="relative overflow-hidden rounded-[22px] bg-burgundy text-beige lg:rounded-[30px]">
      <img
        src={image}
        alt={imageAlt}
        className="absolute inset-y-0 right-0 h-full w-3/5 animate-[drift_8s_ease-in-out_infinite_alternate] object-cover opacity-90 lg:w-1/2"
        onError={fallbackImg}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-burgundy via-burgundy/85 to-transparent" />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 animate-[shine_6s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent"
      />
      <div className="relative z-10 max-w-[62%] px-5 py-6 sm:px-8 lg:max-w-[48%] lg:px-14 lg:py-14">
        <p className="text-[0.72rem] font-bold text-beige/80 lg:text-base">{eyebrow}</p>
        <h3 className="mt-1 font-display text-[1.6rem] leading-[1.05] lg:mt-2 lg:text-5xl">{title}</h3>
        <p className="mt-2 text-[0.75rem] text-beige/80 lg:text-base">{text}</p>
        <a
          href={href}
          className="mt-4 inline-block rounded-xl bg-beige px-5 py-3 text-[0.82rem] font-bold text-burgundy transition hover:brightness-95 active:scale-95 lg:mt-6 lg:px-8 lg:py-4 lg:text-base"
        >
          {cta}
        </a>
      </div>
    </section>
  );
}
