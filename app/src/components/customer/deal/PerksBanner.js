// Burgundy banner: heading + chhote 4 cards (icon, title, text)
// perks = [{ icon: LucideIcon, title, text }]
export default function PerksBanner({ title, text, perks }) {
  return (
    <section className="relative overflow-hidden rounded-[22px] bg-burgundy px-5 py-7 text-beige sm:px-8 lg:rounded-[30px] lg:px-14 lg:py-12">
      <div className="pointer-events-none absolute -top-10 -right-10 size-40 rounded-full bg-white/10 lg:size-64" />
      <div className="pointer-events-none absolute -bottom-12 left-1/3 size-32 rounded-full bg-white/5 lg:size-52" />

      <div className="relative z-10 text-center">
        <h3 className="font-display text-[1.6rem] leading-[1.1] lg:text-4xl">{title}</h3>
        <p className="mx-auto mt-2 max-w-md text-[0.8rem] text-beige/80 lg:text-base">{text}</p>
      </div>

      <div className="relative z-10 mt-6 grid grid-cols-2 gap-3 lg:mt-8 lg:grid-cols-4 lg:gap-5">
        {perks.map((p) => {
          const PerkIcon = p.icon;
          return (
            <div
              key={p.title}
              className="flex flex-col items-center rounded-2xl bg-white/10 px-3 py-4 text-center backdrop-blur-sm lg:px-5 lg:py-6"
            >
              <span className="grid size-11 place-items-center rounded-xl bg-beige text-burgundy lg:size-12">
                <PerkIcon className="size-5 lg:size-6" strokeWidth={2} />
              </span>
              <p className="mt-2.5 font-display text-[1.05rem] lg:text-xl">{p.title}</p>
              <p className="mt-1 text-[0.68rem] text-beige/75 lg:text-sm">{p.text}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}