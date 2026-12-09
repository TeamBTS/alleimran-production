"use client";
import { useEffect, useState } from "react";
import Icon from "./Icon";
import { fallbackImg } from "./homeUtils";

const u = (id) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=70`;

// Static slides (title mein \n se line break)
const DEFAULT_SLIDES = [
  {
    id: 1,
    tag: "Today's special",
    title: "Fresh & Hot\nFamily Feast",
    text: "Share a big meal with your family at one great price.",
    image: u("1568901346375-23c9450c58cd"),
  },
  {
    id: 2,
    tag: "Student deal",
    title: "Lunch Break\nCombo",
    text: "A full meal at a student-friendly price.",
    image: u("1550547660-d9450f859349"),
  },
  {
    id: 3,
    tag: "Party pack",
    title: "Crispy & Spicy\nParty Box",
    text: "Enough for the whole group, perfect for get-togethers.",
    image: u("1562967914-608f82629710"),
  },
];

// slides optional hai: na do to DEFAULT_SLIDES use hongi
export default function HeroSlider({ slides = DEFAULT_SLIDES }) {
  const [slide, setSlide] = useState(0);
  const count = slides?.length || 0;

  const next = () => setSlide((s) => (s + 1) % count);
  const prev = () => setSlide((s) => (s - 1 + count) % count);

  useEffect(() => {
    if (count < 2) return;
    const t = setInterval(() => setSlide((s) => (s + 1) % count), 6000);
    return () => clearInterval(t);
  }, [slide, count]);

  if (!count) return null;

  return (
    <section className="relative min-h-[230px] overflow-hidden rounded-[22px] bg-burgundy-dark shadow-[0_14px_34px_rgba(122,31,43,0.25)] sm:min-h-[280px] lg:min-h-[340px] lg:rounded-[30px]">
      {slides.map((h, i) => (
        <div
          key={h.id}
          className={`absolute inset-0 transition-opacity duration-1000 ${
            i === slide ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        >
          <img
            src={h.image}
            alt=""
            className={`absolute inset-0 size-full object-cover ${
              i % 2 === 0
                ? "animate-[kenburns_9s_ease-in-out_infinite_alternate]"
                : "animate-[drift_9s_ease-in-out_infinite_alternate]"
            }`}
            onError={fallbackImg}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-burgundy-dark/95 via-burgundy-dark/75 to-burgundy-dark/25" />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 animate-[shine_5s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent"
          />

          {/* text */}
          <div
            key={i === slide ? `on-${slide}` : `off-${i}`}
            className="relative z-10 flex h-full max-w-[85%] animate-[rise-in_0.8s_ease-out_both] flex-col justify-center px-5 pb-8 sm:max-w-[70%] sm:px-8 lg:max-w-[560px] lg:px-14"
          >
            <span className="mb-2 w-fit rounded-lg bg-beige px-2.5 py-1 text-[0.65rem] font-bold text-burgundy lg:text-sm">
              {h.tag}
            </span>
            <h2 className="font-display text-[1.6rem] leading-[1.02] whitespace-pre-line text-beige sm:text-4xl lg:text-5xl">
              {h.title}
            </h2>
            <p className="mt-2 text-[0.78rem] text-beige/85 sm:text-base">
              {h.text}
            </p>
          </div>
        </div>
      ))}

      {/* dots */}
      <div className="absolute bottom-4 left-5 z-20 flex gap-1.5 sm:left-8 lg:left-14">
        {slides.map((h, i) => (
          <button
            key={h.id}
            onClick={() => setSlide(i)}
            aria-label={`Slide ${i + 1}`}
            className={`h-1.5 rounded-full transition-all ${
              i === slide ? "w-6 bg-beige" : "w-2 bg-beige/50"
            }`}
          />
        ))}
      </div>

      {/* arrows (desktop) */}
      <div className="absolute right-6 bottom-6 z-20 hidden gap-2 lg:flex">
        <button
          onClick={prev}
          aria-label="Previous slide"
          className="grid size-11 place-items-center rounded-xl border border-white/40 bg-white/10 text-beige backdrop-blur transition hover:bg-beige hover:text-burgundy"
        >
          <Icon name="chevron" className="size-5 rotate-180" stroke={2.5} />
        </button>
        <button
          onClick={next}
          aria-label="Next slide"
          className="grid size-11 place-items-center rounded-xl border border-white/40 bg-white/10 text-beige backdrop-blur transition hover:bg-beige hover:text-burgundy"
        >
          <Icon name="chevron" className="size-5" stroke={2.5} />
        </button>
      </div>
    </section>
  );
}