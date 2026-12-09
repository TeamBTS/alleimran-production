export default function TopupEyebrow({ line = false, light = false, children }) {
  return (
    <div
      className={
        "flex items-center gap-2.5 text-[10.5px] font-bold uppercase tracking-[.16em] " +
        (light ? "text-[#f3d9cf]" : "text-[#b07a45]")
      }
    >
      {line && <i className="h-px w-[22px] bg-[#d9b98f]" />}
      {children}
    </div>
  );
}