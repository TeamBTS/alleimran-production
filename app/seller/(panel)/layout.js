import { Inter, Playfair_Display } from "next/font/google";

import SellerSidebar from "../../src/components/seller/sellersidebar/SellerSidebar";
import SellerTopbar from "../../src/components/seller/sellertopbar/SellerTopbar";
import "../../globals.css";
import SellerBottomNav from "../../src/components/seller/sellerbottombar/SellerBottomNav";
import { SellerWalletProvider } from "../../src/components/seller/common/SellerWallet";
// import SellerWalletBanner from "../../src/components/seller/common/SellerWalletBanner";
import { AppProvider } from "../../appcontext/AppContext";

const sans = Inter({ subsets: ["latin"], variable: "--seller-font-sans" });
const serif = Playfair_Display({
  subsets: ["latin"],
  variable: "--seller-font-serif",
});

// seller-theme.css ki jagah: colors (CSS variables) + shell layout, sab Tailwind me.
const SHELL = [
  // theme variables
  "[--seller-primary:#7a1f2b]",
  "[--seller-primary-dark:#5e1520]",
  "[--seller-orange:#f28c28]",
  "[--seller-gold:#e9b44c]",
  "[--seller-bg:#fff8ef]",
  "[--seller-white:#fff]",
  "[--seller-text:#292524]",
  "[--seller-muted:#8a7f78]",
  "[--seller-line:#f0e6d9]",
  "[--seller-soft:#f7e9dc]",
  "[--seller-green:#3a9d70]",
  "[--seller-shadow:0_6px_20px_rgba(122,31,43,0.07)]",
  // base look
  "min-h-[100dvh] overflow-x-clip bg-[color:var(--seller-bg)] text-[color:var(--seller-text)] font-[family-name:var(--seller-font-sans),system-ui,sans-serif]",
  // desktop: sidebar + body
  "lg:grid lg:h-screen lg:grid-cols-[260px_1fr] lg:overflow-hidden",
  // keyboard focus (a aur button)
  "[&_a:focus-visible]:outline [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-2 [&_a:focus-visible]:outline-[color:var(--seller-orange)]",
  "[&_button:focus-visible]:outline [&_button:focus-visible]:outline-2 [&_button:focus-visible]:outline-offset-2 [&_button:focus-visible]:outline-[color:var(--seller-orange)]",
].join(" ");

export default function SellerPanelLayout({ children }) {
  return (
    <html>
      <body>
        <AppProvider>
          <div className={`${SHELL} ${sans.variable} ${serif.variable}`}>
            <SellerWalletProvider>
              <SellerSidebar />

              <div className="flex min-w-0 flex-col lg:h-screen lg:overflow-hidden">
                <SellerTopbar />
                <main className="mx-auto w-full max-w-[760px] px-4 pb-[calc(96px+env(safe-area-inset-bottom))] pt-4 lg:m-0 lg:max-w-none lg:flex-1 lg:overflow-y-auto lg:px-8 lg:pb-10 lg:pt-7">
                  {/* <SellerWalletBanner /> */}
                  {children}
                </main>
              </div>

              <SellerBottomNav />
            </SellerWalletProvider>
          </div>
        </AppProvider>
      </body>
    </html>
  );
}