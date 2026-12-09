
import { Check } from "lucide-react";

export default function ItemChecks({ items, limit, big = false }) {
  // Backend data ko array mein convert karna
  const list = Array.isArray(items)
    ? items
    : typeof items === "string"
      ? items.split(",").map((item) => item.trim()).filter(Boolean)
      : [];

  const shown = limit ? list.slice(0, limit) : list;
  const more = list.length - shown.length;

  return (
    <ul className={big ? "space-y-2" : "space-y-1"}>
      {shown.map((it, i) => (
        <li
          key={i}
          className={`flex items-center gap-1.5 text-stone-600 ${
            big ? "gap-2.5 text-[0.95rem]" : "text-[0.68rem] sm:text-[0.82rem]"
          }`}
        >
          <span
            className={`grid flex-none place-items-center rounded-[4px] bg-burgundy text-beige ${
              big ? "size-5 rounded-md" : "size-3.5 sm:size-4"
            }`}
          >
            <Check
              className={big ? "size-3.5" : "size-2.5 sm:size-3"}
              strokeWidth={3.5}
            />
          </span>

          <span className={big ? "" : "truncate"}>
            {typeof it === "object" ? it?.name || "" : it}
          </span>
        </li>
      ))}

      {more > 0 && (
        <li className="pl-5 text-[0.65rem] font-semibold text-burgundy sm:text-xs">
          +{more} more
        </li>
      )}
    </ul>
  );
}
