// Shared frame for wallet-handler login and sign-up: a burgundy backdrop with one centered card.
import "../../globals.css";
import { AppProvider } from "../../appcontext/AppContext";

export default function WalletHandlerAuthLayout({ children }) {
  return (
    <html>
      <body>
        <main className="relative grid min-h-dvh place-items-center overflow-hidden bg-gradient-to-br from-burgundy-dark via-burgundy to-burgundy-dark px-4 py-10">
          {/* Soft decorative glows */}
          <div className="pointer-events-none absolute -left-24 -top-24 size-72 rounded-full bg-golden/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-28 -right-20 size-80 rounded-full bg-orange/20 blur-3xl" />

          <div className="relative w-full max-w-md animate-rise overflow-hidden rounded-3xl border border-white/20 border-t-4 border-t-golden bg-white p-6 shadow-2xl shadow-black/30 sm:p-8">
            <AppProvider>{children}</AppProvider>
          </div>
        </main>
      </body>
    </html>
  );
}
