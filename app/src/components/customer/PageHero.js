// Reusable top banner + breadcrumb. Pass the trail as children, e.g. Home / <span>Deals</span>
export default function PageHero({ title, tagline, cover, children }) {
  return (
    <header
      className="relative grid min-h-[200px] place-items-center bg-cover bg-center px-5 pt-9 pb-13 text-center text-white before:absolute before:inset-0 before:bg-[linear-gradient(rgba(41,37,36,0.55),rgba(122,31,43,0.72))] before:content-['']"
      style={{ backgroundImage: `url(${cover})` }}
    >
      <h1 className="relative font-display text-[2.1rem] leading-[1.1] font-normal sm:text-[2.8rem]">
        {title}
      </h1>
      {tagline && (
        <p className="relative mt-2 text-[0.92rem] opacity-92">{tagline}</p>
      )}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 rounded-t-[10px] bg-white px-6 py-[9px] text-[0.75rem] font-bold tracking-[0.1em] whitespace-nowrap text-ink uppercase [&_span]:text-golden">
        {children}
      </div>
    </header>
  );
}
