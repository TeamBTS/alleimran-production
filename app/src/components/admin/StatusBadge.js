import { STATE_LABEL } from "../../helper/AdminHelper";

// Full class names are listed here (not built from the state name),
// because Tailwind only finds classes that are written out completely.
const STYLE = {
  active: "border-burgundy bg-white text-burgundy",
  low: "border-golden bg-[#fdf1d4] text-[#8a5a00]",
  out: "border-transparent bg-burgundy text-white",
  suspended: "border-transparent bg-[#efe9e2] text-[#5f5650]",
};

// The glyph + text keep the meaning clear without relying on colour alone
const GLYPH = { active: "●", low: "▲", out: "✕", suspended: "–" };

export default function StatusBadge({ state }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-[11px] py-[5px] text-[0.72rem] font-bold whitespace-nowrap ${STYLE[state]}`}
    >
      <span aria-hidden="true">{GLYPH[state]}</span>
      {STATE_LABEL[state]}
    </span>
  );
}