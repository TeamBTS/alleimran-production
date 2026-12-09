// Row of pill buttons with a count on each: options = [{ key, label, count }]
export default function FilterChips({ options, value, onChange, label }) {
  return (
    <div
      className="flex gap-2 overflow-x-auto pb-1"
      role="group"
      aria-label={label}
    >
      {options.map((o) => {
        const on = value === o.key;
        return (
          <button
            key={o.key}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.key)}
            className={`inline-flex flex-none items-center gap-2 rounded-full border px-3.5 py-2 text-[0.82rem] font-semibold ${
              on
                ? "border-burgundy bg-burgundy text-white"
                : "border-line bg-white"
            }`}
          >
            {o.label}
            <b
              className={`min-w-[22px] rounded-full px-[7px] py-px text-center text-[0.72rem] ${
                on ? "bg-white/20" : "bg-beige"
              }`}
            >
              {o.count}
            </b>
          </button>
        );
      })}
    </div>
  );
}