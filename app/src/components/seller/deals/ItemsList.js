import { LuCheck } from "react-icons/lu";

// items: array, JSON string, ya comma / new line / | / " + " separated string
export function parseItems(value) {
  if (Array.isArray(value)) {
    return value
      .map((x) => (typeof x === "object" && x ? (x.name ?? "") : String(x)))
      .map((s) => s.trim())
      .filter(Boolean);
  }
  if (typeof value === "string") {
    const t = value.trim();
    if (!t) return [];
    if (t.startsWith("[")) {
      try {
        const arr = JSON.parse(t);
        if (Array.isArray(arr)) return parseItems(arr);
      } catch {}
    }
    return t
      .split(/\r?\n|,|\||\s\+\s/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

export default function ItemsList({ items }) {
  if (items.length === 0)
    return <span className="text-[13px] text-[var(--seller-muted)]">—</span>;

  return (
    <ul className="grid gap-2">
      {items.map((item, i) => (
        <li
          key={i}
          className="flex items-center gap-2.5 text-[13px] font-medium leading-[1.3] text-[var(--seller-text)]"
        >
          <span className="grid h-[18px] w-[18px] flex-none place-items-center rounded-md bg-[var(--seller-orange)] text-xs text-white">
            <LuCheck strokeWidth={3} />
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}