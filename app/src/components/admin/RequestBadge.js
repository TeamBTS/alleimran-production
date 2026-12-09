const LABEL = {
  pending: "Waiting",
  submitted: "Waiting",
  approved: "Approved",
  rejected: "Rejected",
};
const GLYPH = { pending: "…", submitted: "…", approved: "✓", rejected: "✕" };

// Full class names are listed (not built from the state name) so Tailwind can find them
const STYLE = {
  pending: "border-golden bg-[#FDF1D4] text-[#8A5A00]",
  submitted: "border-golden bg-[#FDF1D4] text-[#8A5A00]",
  approved: "border-burgundy bg-white text-burgundy",
  rejected: "border-transparent bg-burgundy text-white",
};

// Status pill for top-up requests and sign-up requests
export default function RequestBadge({ state }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-[11px] py-[5px] text-[0.72rem] font-bold whitespace-nowrap ${STYLE[state]}`}
    >
      <span aria-hidden="true">{GLYPH[state]}</span>
      {LABEL[state]}
    </span>
  );
}
