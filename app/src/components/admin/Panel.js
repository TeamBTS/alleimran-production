import Link from "next/link";

// White card with a title and an optional link on the right
export default function Panel({ title, action, children }) {
  return (
    <section className="min-w-0 rounded-[20px] border border-line bg-white p-5 shadow-[0_8px_24px_rgba(122,31,43,0.08)]">
      <div className="mb-3.5 flex items-baseline justify-between gap-3">
        <h2 className="font-display text-[1.35rem] font-normal text-burgundy">
          {title}
        </h2>
        {action && (
          <Link
            href={action.href}
            className="text-[0.82rem] font-semibold text-burgundy underline"
          >
            {action.label}
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}