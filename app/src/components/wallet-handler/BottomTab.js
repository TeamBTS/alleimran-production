"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { MAIN_NAV, PanelIcon, isActive } from "./PanelNav";
import { useContext, useEffect } from "react";
import AppContext from "../../../appcontext/AppContext";

export default function BottomTab() {
  const { setLoggedInHandler, setHandlerToken } = useContext(AppContext);
  const pathname = usePathname();

  useEffect(() => {
    setHandlerToken(localStorage.getItem("handlerToken"));
    setLoggedInHandler(JSON.parse(localStorage.getItem("loggedInHandler")));
  }, []);

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_20px_rgba(122,31,43,0.07)] lg:hidden">
      {MAIN_NAV.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`relative flex flex-col items-center gap-1 py-2.5 text-[0.68rem] font-semibold ${
              active ? "text-burgundy" : "text-muted"
            }`}
          >
            {active && (
              <span className="absolute top-0 h-0.5 w-8 rounded-b-full bg-golden" />
            )}
            <PanelIcon path={item.icon} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
