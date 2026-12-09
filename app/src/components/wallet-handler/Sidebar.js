"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { NAV, PanelIcon, isActive } from "./PanelNav";

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 hidden h-dvh flex-col bg-burgundy-dark text-white lg:flex">
      <div className="flex items-center gap-3 px-6 py-6">
        <div className="grid size-10 flex-none place-items-center rounded-xl bg-white/10 font-display text-xl text-golden">
          A
        </div>
        <div>
          <p className="font-display text-lg leading-tight">All-e-Imran</p>
          <p className="text-xs tracking-wide text-white/60">Wallet Handler</p>
        </div>
      </div>

      <nav className="grid content-start gap-1 px-3 pt-2">
        {NAV.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`relative flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
                active
                  ? "bg-white/10 text-golden"
                  : "text-white/70 hover:bg-white/5 hover:text-white"
              }`}
            >
              {active && (
                <span className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-golden" />
              )}
              <PanelIcon path={item.icon} />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
