// categories = [{ key, name, icon: LucideIcon }], value = active key
export default function CategoryTabs({ categories, value, onChange }) {
  return (
    <section className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:justify-center lg:gap-4 lg:px-0">
      {categories.map((c) => {
        const active = value === c.key;
        const CatIcon = c.icon;
        return (
          <button
            key={c.key}
            onClick={() => onChange(c.key)}
            className={`flex flex-none items-center gap-2 rounded-xl border px-4 py-2.5 text-[0.82rem] font-bold transition-all active:scale-95 lg:px-6 lg:py-3 lg:text-[0.95rem] ${
              active
                ? "border-burgundy bg-burgundy text-beige shadow-[0_6px_16px_rgba(122,31,43,0.35)]"
                : "border-line bg-white text-burgundy-dark hover:border-burgundy"
            }`}
          >
            <CatIcon className="size-[18px] lg:size-5" strokeWidth={2} />
            {c.name}
          </button>
        );
      })}
    </section>
  );
}
