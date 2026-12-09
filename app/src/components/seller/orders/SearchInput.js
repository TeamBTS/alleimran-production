import { LuSearch } from "react-icons/lu";

export default function SearchInput({ value, onChange, placeholder, className = "" }) {
  return (
    <label
      className={`flex h-11 min-w-0 items-center gap-2 rounded-[14px] border border-[var(--seller-line)] bg-white px-3.5 text-[var(--seller-muted)] ${className}`}
    >
      <LuSearch />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="min-w-0 flex-1 border-0 bg-transparent text-[13px] text-[var(--seller-text)] outline-0"
      />
    </label>
  );
}