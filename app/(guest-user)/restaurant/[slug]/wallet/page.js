"use client";
// Location: app/(guest-user)/restaurant/[slug]/wallet/page.js

import { useEffect, useState, useContext } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import {
  Wallet,
  Gift,
  Check,
  CalendarDays,
  ChevronRight,
  ArrowRight,
  Banknote,
  X,
} from "lucide-react";
import AppContext from "../../../../appcontext/AppContext";
import TransactionRow from "../../../../src/components/customer/TransactionRow";
import { formatPrice } from "../../../../src/components/customer/home/homeUtils";
import BottomNav from "../../../../src/components/customer/home/BottomNav";

export default function WalletPage() {
  const { baseUrl, customerToken } = useContext(AppContext);
  const { slug } = useParams();
  const router = useRouter();

  const [wallet, setWallet] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(false); // withdraw request submit hone ke baad

  const fetchWallet = async () => {
    try {
      const token = customerToken || localStorage.getItem("customerToken");

      if (!token) {
        router.replace(`/restaurant/${slug}/login`);
        return;
      }

      const res = await axios.get(`${baseUrl}/customer/wallet`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      if (res.data.success) {
        setWallet(res.data.wallet);
        setTransactions(res.data.transactions);
        setError("");
      }
    } catch (error) {
      setError(error.response?.data?.message || "Unable to load your wallet.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWallet();
  }, [baseUrl, customerToken]);

  // withdraw page se ?requested=1 ke saath wapas aane par success message
  useEffect(() => {
    if (!new URLSearchParams(window.location.search).get("requested")) return;
    setNotice(true);
    window.history.replaceState(null, "", window.location.pathname);
  }, []);

  const stats = wallet
    ? [
        {
          label: "Total Cashback Earned",
          value: wallet.total_earned,
          Icon: Gift,
        },
        {
          label: "Total Withdrawn",
          value: wallet.total_withdrawn,
          Icon: Check,
        },
        { label: "This Month", value: wallet.this_month, Icon: CalendarDays },
      ]
    : [];

  return (
    <main className="mx-auto w-full max-w-5xl px-4 pt-4 pb-28 sm:px-6 lg:px-8 lg:pb-10">
      {notice && (
        <div className="mb-4 flex animate-rise items-start gap-3 rounded-2xl bg-emerald-50 px-4 py-3 text-[0.85rem] font-semibold text-emerald-700">
          <Check className="mt-0.5 size-4 flex-none" strokeWidth={3} />
          <span className="flex-1">
            Request submitted. Your handler will review it soon.
          </span>
          <button
            type="button"
            aria-label="Close"
            onClick={() => setNotice(false)}
          >
            <X className="size-4" strokeWidth={2.4} />
          </button>
        </div>
      )}

      {loading ? (
        <div className="py-16 text-center text-burgundy">
          Loading your wallet...
        </div>
      ) : error ? (
        <div className="py-16 text-center text-red-700">
          <p>{error}</p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              fetchWallet();
            }}
            className="btn mt-3"
          >
            Try Again
          </button>
        </div>
      ) : (
        wallet && (
          <div className="grid gap-5 lg:grid-cols-2 lg:items-start lg:gap-6">
            <div className="space-y-5">
              {/* ============ BALANCE CARD ============ */}
              <section className="relative overflow-hidden rounded-[22px] bg-burgundy px-5 py-5 text-beige shadow-[0_14px_30px_rgba(122,31,43,0.25)]">
                <div className="pointer-events-none absolute -top-10 -right-8 size-36 rounded-full bg-white/10" />
                <div className="pointer-events-none absolute -bottom-12 right-1/4 size-28 rounded-full bg-white/5" />

                <div className="relative z-10 flex items-center gap-4">
                  <span className="grid size-16 flex-none place-items-center rounded-2xl bg-golden text-burgundy-dark">
                    <Wallet className="size-8" strokeWidth={1.8} />
                  </span>
                  <div>
                    <h1 className="font-display text-[1.7rem] leading-none">
                      My Wallet
                    </h1>
                    <p className="mt-1.5 text-[0.78rem] text-beige/75">
                      Your earnings and cash balance
                    </p>
                  </div>
                </div>

                <div className="relative z-10 mt-5 flex flex-wrap items-end gap-3">
                  <p className="font-display text-[2.6rem] leading-none">
                    {formatPrice(wallet.balance)}
                  </p>
                  <span className="mb-1 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[0.68rem] font-semibold">
                    <span className="grid size-4 place-items-center rounded-full bg-emerald-500">
                      <Check className="size-3" strokeWidth={3.5} />
                    </span>
                    Available Balance
                  </span>
                </div>

                <div className="relative z-10 mt-5 grid grid-cols-3 divide-x divide-white/15 border-t border-white/15 pt-4">
                  {stats.map(({ label, value, Icon }) => (
                    <div
                      key={label}
                      className="flex flex-col items-center gap-1 px-1 text-center"
                    >
                      <Icon className="size-5 text-golden" strokeWidth={2} />
                      <p className="text-[0.66rem] leading-tight text-beige/80">
                        {label}
                      </p>
                      <p className="text-[0.9rem] font-bold">
                        {formatPrice(value)}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* ============ REQUEST WITHDRAWAL ============ */}
              <Link
                href={`/restaurant/${slug}/wallet/withdraw`}
                className="flex items-center gap-3 rounded-[22px] border border-burgundy/20 bg-burgundy/5 p-4 transition hover:bg-burgundy/10"
              >
                <span className="grid size-12 flex-none place-items-center rounded-2xl bg-burgundy/10 text-burgundy">
                  <Banknote className="size-6" strokeWidth={1.8} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-burgundy-dark">
                    Request Cash Withdrawal
                  </span>
                  <span className="block text-[0.78rem] text-muted">
                    Turn your earnings into real cash
                  </span>
                </span>
                <ChevronRight
                  className="size-5 flex-none text-burgundy"
                  strokeWidth={2.2}
                />
              </Link>
            </div>

            {/* ============ RECENT TRANSACTIONS ============ */}
            <section className="overflow-hidden rounded-[22px] border border-line bg-white shadow-[0_8px_24px_rgba(122,31,43,0.08)]">
              <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3.5 sm:px-5">
                <h2 className="font-display text-[1.3rem] text-burgundy-dark">
                  Recent Transactions
                </h2>
                <Link
                  href={`/restaurant/${slug}/wallet/transactions`}
                  className="inline-flex items-center gap-1 text-[0.82rem] font-bold text-burgundy"
                >
                  View All
                  <ArrowRight className="size-4" strokeWidth={2.4} />
                </Link>
              </div>

              {transactions.length === 0 ? (
                <p className="px-4 py-10 text-center text-[0.85rem] text-muted">
                  No transactions yet.
                </p>
              ) : (
                <ul className="divide-y divide-line">
                  {transactions.map((tx) => (
                    <TransactionRow key={tx.id} tx={tx} />
                  ))}
                </ul>
              )}
            </section>

            <BottomNav tab="wallet" setTab={() => {}} />
          </div>
        )
      )}
    </main>
  );
}
