import { ArrowLeft, Wallet } from "lucide-react";
import { formatPrice } from "../home/homeUtils";
import WaveBottom from "./WaveBottom";

// Burgundy profile header: back + avatar (email ka pehla letter) + email + wallet balance
// Neeche layered wave shape.
export default function MoreHeader({ email, balance, backHref = "/" }) {
  const initial = (email || "").trim().charAt(0).toUpperCase() || "?";

  return (
    <header className="relative mb-12 bg-burgundy px-5 pt-5 pb-5 text-beige lg:mb-16">
      <div className="mx-auto w-full max-w-xl">
        <div className="flex items-center gap-3">
          <a
            href={backHref}
            aria-label="Back"
            className="grid size-10 flex-none place-items-center rounded-xl bg-white/10 transition hover:bg-white/20"
          >
            <ArrowLeft className="size-5" strokeWidth={2} />
          </a>

          <span className="grid size-14 flex-none place-items-center rounded-full bg-beige font-display text-[1.7rem] leading-none text-burgundy ring-4 ring-white/20">
            {initial}
          </span>

          <div className="min-w-0 flex-1">
            <p className="truncate text-[1rem] font-semibold">{email}</p>
            <p className="text-[0.75rem] text-beige/70">Customer account</p>
          </div>
        </div>

        {/* wallet balance */}
        <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl bg-white/10 px-4 py-3.5 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <span className="grid size-10 flex-none place-items-center rounded-xl bg-beige text-burgundy">
              <Wallet className="size-5" strokeWidth={2} />
            </span>
            <div>
              <p className="text-[0.72rem] text-beige/75">Wallet balance</p>
              <p className="mt-0.5 font-display text-[1.5rem] leading-none">{formatPrice(balance)}</p>
            </div>
          </div>
        </div>
      </div>

      <WaveBottom />
    </header>
  );
}