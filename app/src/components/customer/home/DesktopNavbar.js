import Logo from "./Logo";
import HeaderActions from "./HeaderActions";

// Desktop navbar: [logo]  [nav links]  [bell cart profile]
// links = [{ label, href }], active = jis link ka label highlight karna hai
export default function DesktopNavbar({ links, active = "Home", notifs, cartCount }) {
  return (
    <div className="mx-auto hidden w-full max-w-7xl grid-cols-[auto_1fr_auto] items-center gap-8 px-8 py-3 lg:grid">
      <div className="justify-self-start">
        <Logo className="flex" row />
      </div>

      <div className="justify-self-center">
        <nav className="flex items-center gap-1">
          {links.map((l) => (
            <a
              key={l.label}
              href={l.href}
              className={`rounded-xl px-4 py-2 text-[0.9rem] font-semibold transition-colors hover:bg-burgundy/10 ${
                l.label === active ? "bg-burgundy/10 text-burgundy" : "text-burgundy-dark"
              }`}
            >
              {l.label}
            </a>
          ))}
        </nav>
      </div>

      <HeaderActions notifs={notifs} cartCount={cartCount} showProfile />
    </div>
  );
}
