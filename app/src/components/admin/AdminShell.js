"use client";
import { useEffect, useState } from "react";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

export default function AdminShell({ pending, children }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="flex min-h-screen bg-beige">
      <Sidebar open={open} onClose={() => setOpen(false)} pending={pending} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          onMenu={() => setOpen(true)}
          alerts={pending.topups + pending.signups}
        />
        <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 pt-[22px] pb-10 md:px-8 md:pt-7 md:pb-12">
          {children}
        </main>
      </div>
      {open && (
        <div
          className="fixed inset-0 z-[90] animate-[fade_0.2s] bg-[rgba(41,37,36,0.55)] lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}
    </div>
  );
}