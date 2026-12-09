export default function TopupHeader({ restaurantName, area }) {
  return (
    <section className="relative isolate mb-5 min-h-[190px] overflow-hidden rounded-[22px] bg-[#7a1f2b] shadow-[0_10px_25px_rgba(87,31,43,.16)] sm:min-h-[210px]">

      {/* Background Image */}
      <img
        src="/images/wallet-banner2.png"
        alt="Wallet banner"
        className="absolute inset-0 z-0 h-full w-full object-cover object-[70%_center]"
      />

      <div className="absolute inset-0 z-10 bg-[linear-gradient(90deg,rgba(104,21,34,0.98)_0%,rgba(104,21,34,0.94)_35%,rgba(104,21,34,0.72)_48%,rgba(104,21,34,0.18)_68%,rgba(104,21,34,0.02)_100%)]" />

      {/* Decorative Circles */}
      <div className="pointer-events-none absolute -right-10 -top-20 z-20 h-56 w-56 rounded-full border border-white/10" />
      <div className="pointer-events-none absolute right-10 top-8 z-20 h-36 w-36 rounded-full border border-white/10" />

      {/* Content */}
      <div className="relative z-20 flex min-h-[190px] w-[62%] flex-col justify-center px-5 py-6 sm:min-h-[210px] sm:w-[58%] sm:px-7">

        <p className="mb-2 flex items-center gap-1.5 whitespace-nowrap text-[9px] font-extrabold uppercase tracking-[1.2px] text-[#f5cf83] sm:text-[11px]">
          ✦ Restaurant Partner Wallet
        </p>

        <h1 className="mb-2 text-[25px] font-extrabold leading-[1.08] tracking-tight text-white sm:text-[34px]">
          Keep Your
          <span className="block whitespace-nowrap text-[#f5c96c]">
            Wallet Active
          </span>
        </h1>

        <p className="max-w-[230px] text-[11px] leading-[1.5] text-white/90 sm:max-w-[290px] sm:text-[13px]">
          Top up your wallet and stay visible to guests.
        </p>

        <p className="mt-2 text-[10px] font-medium text-white/70">
          {area}
        </p>
      </div>
    </section>
  );
}