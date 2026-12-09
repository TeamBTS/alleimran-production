import Link from "next/link";

// convert slug pizza-club to Pizza Club
const pretty = (s) =>
  String(s || "")
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

/*
  Shared screen for the customer login, signup and verify pages.
  footer (optional): { text, href, label }  ->  "New here? Create an account"
*/
export default function AuthLayout({
  slug,
  title,
  subtitle,
  footer,
  children,
}) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-[18px] bg-linear-160 from-burgundy to-burgundy-dark px-4 py-6 text-white">
      <div className="flex flex-wrap items-center justify-center gap-2 text-center">
        <span className="w-full font-display text-[30px] font-normal">
          All-e-Imran
        </span>
        <span className="rounded-full bg-white/15 px-3 py-[5px] text-[13px] font-semibold">
          {pretty(slug)}
        </span>
      </div>

      <section className="w-full max-w-[400px] rounded-[20px] bg-white px-5 py-6 text-ink shadow-[0_18px_40px_rgba(0,0,0,0.28)]">
        <h1 className="mb-1.5 font-display text-2xl font-normal text-burgundy">
          {title}
        </h1>
        <p className="mb-[18px] text-sm leading-normal text-stone-600">
          {subtitle}
        </p>

        {children}

        {footer && (
          <div className="mt-[18px] border-t border-line pt-4 text-center text-sm text-stone-600">
            {footer.text}
            <Link
              href={footer.href}
              className="ml-1 font-bold text-burgundy underline hover:text-burgundy-dark"
            >
              {footer.label}
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
