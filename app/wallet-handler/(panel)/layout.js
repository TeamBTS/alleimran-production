"use client";
// Location: app/wallet-handler/(panel)/layout.js
// Wallet handler panel frame: sidebar + topbar on desktop, bottom bar on mobile.
import { useContext, useEffect } from "react";
import { useRouter } from "next/navigation";
import "../../globals.css";
import AppContext, { AppProvider } from "../../appcontext/AppContext";
import Sidebar from "../../src/components/wallet-handler/Sidebar";
import Topbar from "../../src/components/wallet-handler/Topbar";
import BottomTab from "../../src/components/wallet-handler/BottomTab";

// Login ke bina panel ka koi page nahi khulta
function PanelFrame({ children }) {
  const { handlerToken } = useContext(AppContext);
  const router = useRouter();

  useEffect(() => {
    if (!handlerToken && !localStorage.getItem("handlerToken")) {
      router.replace("/wallet-handler/auth");
    }
  }, [handlerToken, router]);

  // token aane (ya redirect hone) tak panel nahi dikhana
  if (!handlerToken) return null;

  return (
    <div className="min-h-dvh bg-beige lg:grid lg:grid-cols-[250px_1fr]">
      <Sidebar />
      <div className="min-w-0">
        <Topbar />
        <main className="p-4 pb-28 md:p-8 lg:pb-8">{children}</main>
      </div>
      <BottomTab />
    </div>
  );
}

export default function WalletHandlerPanelLayout({ children }) {
  return (
    <html>
      <body>
        <AppProvider>
          <PanelFrame>{children}</PanelFrame>
        </AppProvider>
      </body>
    </html>
  );
}
