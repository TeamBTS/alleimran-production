import { LuSearch } from "react-icons/lu";

export default function SellerSearch({ value, onChange, placeholder = "Search" }) {
  return (
    <div className="mb-4 flex flex-wrap gap-2.5">
      <label className="flex h-11 flex-[1_1_220px] items-center gap-2 rounded-[14px] border border-[color:var(--seller-line)] bg-white px-3.5 text-[color:var(--seller-muted)]">
        <LuSearch />
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="min-w-0 flex-1 border-0 bg-transparent text-[13px] text-[color:var(--seller-text)] outline-0"
        />
      </label>
    </div>
  );
}