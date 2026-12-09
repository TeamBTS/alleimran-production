"use client";

import { DM_Sans, DM_Serif_Display } from "next/font/google";
import "../globals.css";
import AdminShell from "../src/components/admin/AdminShell";
import AppContext, { AppProvider } from "../appcontext/AppContext";
import { usePathname, useRouter } from "next/navigation";
import { useContext, useEffect } from "react";

const sans = DM_Sans({ subsets: ["latin"], variable: "--font-sans" });
const serif = DM_Serif_Display({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-serif",
});

// export const metadata = {
//   title: "All-e-Imran | Super admin",
//   robots: { index: false },
// };

// Dummy counts for the sidebar badges: replace with an API call later
const pending = { signups: 3, topups: 0 };

// Login ke bina admin panel ka koi page nahi khulta
function AdminFrame({ children }) {
  const { adminToken } = useContext(AppContext);
  const pathname = usePathname();
  const router = useRouter();
  const isLoginPage = pathname?.startsWith("/admin/login");

  useEffect(() => {
    if (!isLoginPage && !adminToken && !localStorage.getItem("adminToken")) {
      router.replace("/admin/login");
    }
  }, [adminToken, isLoginPage, router]);

  // login page par guard nahi lagana, warna redirect ke baad blank rahega
  if (isLoginPage) return children;

  // token aane (ya redirect hone) tak panel nahi dikhana
  if (!adminToken) return null;

  return <AdminShell pending={pending}>{children}</AdminShell>;
}

export default function AdminLayout({ children }) {
  return (
    <html>
      <body className={`${sans.variable} ${serif.variable}`}>
        <AppProvider>
          <AdminFrame>{children}</AdminFrame>
        </AppProvider>
      </body>
    </html>
  );
}
