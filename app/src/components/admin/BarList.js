import Link from "next/link";

// Ranked list with a bar under each row. items = [{ id, name, sub, value, label, href? }]
export default function BarList({ items, empty = "No data for this period." }) {
  if (items.length === 0)
    return (
      <p className="py-3 text-center text-[0.88rem] text-muted">{empty}</p>
    );
  const max = Math.max(...items.map((i) => i.value), 1);

  return (
    <ol className="grid list-none gap-4">
      {items.map((it) => (
        <li key={it.id}>
          <div className="flex items-baseline justify-between gap-3">
            <div className="min-w-0">
              {it.href ? (
                <Link
                  href={it.href}
                  className="block truncate text-[0.92rem] font-semibold text-burgundy underline underline-offset-[3px]"
                >
                  {it.name}
                </Link>
              ) : (
                <strong className="block truncate text-[0.92rem] font-semibold">
                  {it.name}
                </strong>
              )}
              <small className="text-[0.76rem] text-muted">{it.sub}</small>
            </div>
            <span className="font-display text-[1.05rem] whitespace-nowrap text-burgundy-dark">
              {it.label}
            </span>
          </div>
          <div
            className="mt-2 h-2 overflow-hidden rounded-full bg-beige"
            aria-hidden="true"
          >
            <span
              className="block h-full rounded-full bg-burgundy"
              style={{ width: `${(it.value / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ol>
  );
}