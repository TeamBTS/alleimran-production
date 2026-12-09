import Link from "next/link";

// Shared empty state
export default function EmptyState({ image, alt, title, text, href, cta }) {
  return (
    <section className="grid justify-items-center gap-2.5 py-3 text-center">
      <div className="mb-2.5 aspect-square w-[min(260px,70vw)] overflow-hidden rounded-full border-[6px] border-white shadow-[0_10px_28px_rgba(122,31,43,0.15)]">
        {image?.trim() ? <img src={image} alt={alt || "Empty state"} /> : null}
      </div>

      <h2 className="font-display text-[1.8rem] font-normal text-burgundy">
        {title}
      </h2>
      <p className="mb-2 text-[0.92rem] text-muted">{text}</p>

      <Link href={href} className="btn">
        {cta}
      </Link>
    </section>
  );
}
