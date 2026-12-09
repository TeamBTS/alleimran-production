import Icon from "./Icon";

// Mobile slide-in menu. open / onClose page se aate hain.
// links = [{ label, icon, href }], active = highlight wala label
export default function Sidebar({ open, onClose, links, active = "Home" }) {
  return (
    <>
      <div
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-black/50 transition-opacity duration-300 lg:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <aside
        className={`fixed top-0 left-0 z-50 flex h-full w-[78%] max-w-[320px] flex-col bg-burgundy text-beige shadow-2xl transition-transform duration-300 ease-out lg:hidden ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-hidden={!open}
      >
        <div className="flex items-center justify-between px-5 pt-6 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="grid size-10 place-items-center rounded-xl bg-beige text-burgundy">
              <Icon name="flame" className="size-5" stroke={2} />
            </span>
            <span className="font-display text-[1.3rem]">Al Imran</span>
          </div>
          <button
            onClick={onClose}
            aria-label="Close menu"
            className="grid size-9 place-items-center rounded-lg bg-white/10"
          >
            <Icon name="close" className="size-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 pb-6">
          {links.map((l, i) => (
            <a
              key={l.label}
              href={l.href}
              onClick={onClose}
              style={{ transitionDelay: open ? `${i * 35}ms` : "0ms" }}
              className={`mb-1 flex items-center gap-3 rounded-xl px-4 py-3 text-[0.9rem] font-semibold transition-all duration-300 hover:bg-white/10 ${
                open ? "translate-x-0 opacity-100" : "-translate-x-4 opacity-0"
              } ${l.label === active ? "bg-white/10" : ""}`}
            >
              <Icon name={l.icon} className="size-5 text-beige" />
              {l.label}
            </a>
          ))}
        </nav>

        <div className="border-t border-white/10 px-5 py-4 text-[0.72rem] text-beige/60">
          © Al Imran. All rights reserved.
        </div>
      </aside>
    </>
  );
}
