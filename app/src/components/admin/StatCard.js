// delta = { text, dir: "up" | "down" } (optional). feature = filled burgundy version.
export default function StatCard({
  label,
  value,
  note,
  delta,
  feature = false,
}) {
  // Full class names are written out so Tailwind can find them
  const deltaColor = feature
    ? delta?.dir === "up"
      ? "text-[#9BE7BF]"
      : "text-[#FFB4AB]"
    : delta?.dir === "up"
      ? "text-[#1F7A47]"
      : "text-[#B3261E]";

  return (
    <article
      className={`min-w-0 rounded-[20px] border p-5 ${
        feature
          ? "border-burgundy bg-linear-to-br from-burgundy to-burgundy-dark text-white shadow-[0_8px_24px_rgba(122,31,43,0.25)]"
          : "border-line bg-white shadow-[0_8px_24px_rgba(122,31,43,0.08)]"
      }`}
    >
      <p
        className={`text-[0.82rem] font-semibold ${
          feature ? "text-golden" : "text-muted"
        }`}
      >
        {label}
      </p>
      <strong
        className={`mt-2 block font-display text-[2rem] leading-[1.1] font-normal ${
          feature ? "text-white" : "text-burgundy"
        }`}
      >
        {value}
      </strong>
      <p
        className={`mt-2 text-[0.8rem] ${
          feature ? "text-white/80" : "text-muted"
        }`}
      >
        {delta && (
          <span className={`font-bold ${deltaColor}`}>
            {delta.dir === "up" ? "▲" : "▼"} {delta.text}
          </span>
        )}
        {delta && note ? " " : ""}
        {note}
      </p>
    </article>
  );
}