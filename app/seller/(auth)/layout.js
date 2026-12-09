"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { DM_Sans, Playfair_Display } from "next/font/google";
import { LuUtensilsCrossed, LuAsterisk } from "react-icons/lu";

import "../../globals.css"; // Tailwind yahin se aata hai (seller layout me bhi yehi import hai)
import { AppProvider } from "../../appcontext/AppContext";
import { BRAND } from "../../src/helper/SellerHelper";

const sans = DM_Sans({
  subsets: ["latin"],
  variable: "--seller-font-sans",
});

const serif = Playfair_Display({
  subsets: ["latin"],
  variable: "--seller-font-serif",
});

// Banner aur right panel ke words, route ke hisaab se badalte hain.
const COPY = {
  login: {
    bannerKicker: "Your partner portal",
    banner: "Good food. A smoother service.",
    pill: "Made for restaurant teams",
    kicker: "A little more room to host",
    headline: ["More time for", "the people at", "your table."],
    text: "Orders, menu and table service — together, in one thoughtful place.",
    foot: ["Made around service", "From the first order to the last table."],
  },
  signup: {
    bannerKicker: "A place for your place",
    banner: "Bring your restaurant to the table.",
    pill: "A home for your restaurant",
    kicker: "The first step is yours",
    headline: ["Your tables.", "Your menu.", "Your way."],
    text: "Bring the details of your restaurant into one place made for service.",
    foot: [
      "Start with the essentials",
      "Restaurant, owner and contact details.",
    ],
  },
};

const SERIF = "font-[family-name:var(--seller-font-serif),Georgia,serif]";

export default function SellerAuthLayout({ children }) {
  const pathname = usePathname();
  const c = pathname?.includes("signup") ? COPY.signup : COPY.login;

  return (
    <html lang="en">
      <body>
        <AppProvider>
          <div
            className={`${sans.variable} ${serif.variable} grid min-h-[100dvh] grid-cols-[minmax(0,1fr)] bg-[#fff8ef] font-[family-name:var(--seller-font-sans),system-ui,sans-serif] text-[#292524] lg:h-screen lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:overflow-hidden`}
          >
            {/* ---------------- left: header, banner, form, footer ---------------- */}
            <section className="flex min-h-[100dvh] flex-col px-5 pb-[calc(16px+env(safe-area-inset-bottom))] pt-[calc(18px+env(safe-area-inset-top))] lg:h-screen lg:min-h-0 lg:overflow-y-auto lg:px-[clamp(32px,5vw,88px)] lg:pb-7 lg:pt-9">
              <header className="flex items-center justify-between gap-3">
                <Link href="/seller/login" className="flex items-center gap-3">
                  <span className="grid h-11 w-11 flex-none place-items-center rounded-[14px] bg-[#7a1f2b] text-xl text-white shadow-[0_8px_18px_rgba(122,31,43,0.25)]">
                    <LuUtensilsCrossed />
                  </span>
                  <span>
                    <div className="text-base font-bold leading-[1.1]">
                      {BRAND.name}
                    </div>
                    <div className="mt-[3px] text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8a7f78]">
                      {BRAND.tagline}
                    </div>
                  </span>
                </Link>
              </header>

              <div className="mb-5 mt-4 flex h-[120px] flex-col justify-end rounded-[22px] bg-[linear-gradient(180deg,rgba(40,12,16,.1),rgba(40,10,14,.85)),url('/images/seller-auth.jpg'),linear-gradient(160deg,#7a4a2e,#3a1a1a_60%,#2a0e12)] bg-cover bg-center bg-no-repeat px-[18px] py-4 text-white lg:hidden">
                <small className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#e9b44c]">
                  {c.bannerKicker}
                </small>
                <b className={`mt-1 ${SERIF} text-[21px] font-semibold leading-[1.15]`}>
                  {c.banner}
                </b>
              </div>

              {/* login / signup ka form yahan aata hai */}
              <div className="mx-auto flex w-full max-w-[430px] flex-1 flex-col pb-[18px] lg:max-w-[400px] lg:justify-center">
                {children}
              </div>

              <footer className="mt-auto flex justify-between gap-2.5 pt-4 text-[10.5px] text-[#a89d94]">
                <span>
                  © {new Date().getFullYear()} {BRAND.name}
                </span>
                <span>Restaurant partner workspace</span>
              </footer>
            </section>

            {/* ---------------- right: picture panel (desktop) ---------------- */}
            <aside className="relative hidden overflow-hidden rounded-[32px] bg-[linear-gradient(180deg,rgba(40,12,16,.1)_0%,rgba(40,12,16,.5)_45%,rgba(36,9,13,.96)_100%),url('/images/seller-auth.jpg'),linear-gradient(160deg,#7a4a2e,#3a1a1a_60%,#2a0e12)] bg-cover bg-center bg-no-repeat p-7 text-white after:pointer-events-none after:absolute after:-right-[110px] after:top-[34%] after:h-[280px] after:w-[280px] after:rounded-full after:border after:border-white/[0.12] after:content-[''] lg:my-5 lg:mr-5 lg:flex lg:flex-col lg:justify-between">
              <div className="flex items-center justify-between">
                <span className="rounded-full border border-white/20 bg-white/[0.14] px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.14em] backdrop-blur-[8px]">
                  {c.pill}
                </span>
                <span className="flex items-center gap-2 text-[11px] font-semibold">
                  <i className="h-2 w-2 rounded-full bg-[#e9b44c]" />
                  Partner space
                </span>
              </div>
              <div className="relative z-[1]">
                <LuAsterisk className="mb-3.5 block text-2xl text-[#f28c28]" />
                <div className="mb-3 text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#e9b44c]">
                  {c.kicker}
                </div>
                <h2
                  className={`mb-4 ${SERIF} text-[clamp(44px,5.2vw,80px)] font-medium leading-[0.98] tracking-[-0.035em]`}
                >
                  {c.headline.map((l) => (
                    <span key={l} className="block">
                      {l}
                    </span>
                  ))}
                </h2>
                <p className="max-w-[340px] text-sm leading-normal text-[#f3e6dc]">
                  {c.text}
                </p>
              </div>
              <div className="relative z-[1] flex items-center gap-3.5 border-t border-white/20 pt-5">
                <span className="grid h-[46px] w-[46px] flex-none place-items-center rounded-[14px] border border-white/[0.22] bg-white/[0.08] text-xl text-[#e9b44c]">
                  <LuUtensilsCrossed />
                </span>
                <div className="flex-1">
                  <b className="block text-[13px]">{c.foot[0]}</b>
                  <small className="text-[11.5px] text-[#f3e6dc]">
                    {c.foot[1]}
                  </small>
                </div>
                <i className="h-px w-7 bg-[#e9b44c]" />
              </div>
            </aside>
          </div>
        </AppProvider>
      </body>
    </html>
  );
}