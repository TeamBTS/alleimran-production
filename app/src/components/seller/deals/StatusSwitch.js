export default function StatusSwitch({ on, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`flex cursor-pointer items-center gap-2 text-xs font-bold ${
        on ? "text-[var(--seller-green)]" : "text-[var(--seller-muted)]"
      }`}
    >
      <span
        className={`relative h-5 w-9 flex-none rounded-[10px] ${
          on ? "bg-[var(--seller-green)]" : "bg-[#d9cfc6]"
        }`}
      >
        <span
          className={`absolute top-[3px] h-3.5 w-3.5 rounded-full bg-white transition-[left] duration-150 ${
            on ? "left-[19px]" : "left-[3px]"
          }`}
        />
      </span>
      {on ? "Active" : "Inactive"}
    </button>
  );
}