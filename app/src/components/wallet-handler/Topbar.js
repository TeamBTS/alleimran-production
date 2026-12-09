"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import {
  NAV,
  SETTINGS_NAV,
  USER,
  LOGIN_HREF,
  isActive,
  PanelIcon,
} from "./PanelNav";

const LOGOUT_ICON = "M9 4H5a1 1 0 00-1 1v14a1 1 0 001 1h4M16 8l4 4-4 4M20 12H9";

const initials = USER.name
  .split(" ")
  .map((w) => w[0])
  .join("")
  .slice(0, 2);

export default function Topbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  const title =
    NAV.find((item) => isActive(pathname, item.href))?.label ??
    "Wallet Handler";

  function logout() {
    // DUMMY: clear session / call logout API here
    router.push(LOGIN_HREF);
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-line bg-beige/90 px-4 backdrop-blur md:px-8">
      <div className="flex items-center gap-3">
        <div className="grid size-9 flex-none place-items-center rounded-xl bg-burgundy font-display text-lg text-golden lg:hidden">
          A
        </div>
        <h1 className="font-display text-xl text-burgundy-dark md:text-2xl">
          {title}
        </h1>
      </div>

      <div className="relative">
        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Open user menu"
          aria-expanded={menuOpen}
          className="flex items-center gap-2 rounded-full border border-line bg-white py-1 pl-1 pr-3 transition-shadow hover:shadow-md"
        >
          <span className="grid size-8 place-items-center rounded-full bg-burgundy text-xs font-bold text-golden">
            {initials}
          </span>
          <span className="hidden text-sm font-semibold text-ink sm:block">
            {USER.name}
          </span>
        </button>

        {menuOpen && (
          <>
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setMenuOpen(false)}
              className="fixed inset-0 z-10 cursor-default"
            />
            <div className="absolute right-0 top-full z-20 mt-2 w-60 animate-fade rounded-2xl border border-line bg-white p-2 shadow-xl">
              <div className="border-b border-line px-3 py-2.5">
                <p className="text-sm font-semibold text-ink">{USER.name}</p>
                <p className="truncate text-xs text-muted">{USER.email}</p>
              </div>
              <Link
                href={SETTINGS_NAV.href}
                onClick={() => setMenuOpen(false)}
                className="mt-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-ink hover:bg-beige"
              >
                <PanelIcon path={SETTINGS_NAV.icon} className="size-4" />
                {SETTINGS_NAV.label}
              </Link>
              <button
                type="button"
                onClick={logout}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-orange-dark hover:bg-orange/10"
              >
                <PanelIcon path={LOGOUT_ICON} className="size-4" />
                Log out
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
