"use client";
// Location: app/src/components/seller/common/SellerWallet.jsx
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import axios from "axios";
import AppContext from "../../../../appcontext/AppContext";
import {
  MIN_TOPUP,
  START_BALANCE,
  TOPUP_HISTORY,
  stamp,
} from "../../../helper/SellerHelper";

const WalletContext = createContext(null);
// const KEY = "seller-wallet-v1";
const fresh = () => ({ balance: START_BALANCE, requests: TOPUP_HISTORY });

// Dummy wallet kept in the browser for now. Replace with the Laravel API later.
// Seller overview (restaurant details) bhi yahin se milta hai, sirf seller layout ke andar.
export function SellerWalletProvider({ children }) {
  const { baseUrl, sellerToken, setRestaurant } = useContext(AppContext);
  const [w, setW] = useState(fresh());
  const [ready, setReady] = useState(false);
  const [sellerOverviewLoading, setSellerOverviewLoading] = useState(false);

  useEffect(() => {
    try {
      const s = localStorage.getItem(KEY);
      if (s) setW(JSON.parse(s));
    } catch {}
    setReady(true);
  }, []);
  // useEffect(() => {
  //   if (ready) {
  //     try {
  //       localStorage.setItem(KEY, JSON.stringify(w));
  //     } catch {}
  //   }
  // }, [w, ready]);

  // Fetch seller and restaurant details
  const fetchSellerOverview = useCallback(async () => {
    if (!sellerToken) {
      setRestaurant(null);
      return;
    }

    try {
      setSellerOverviewLoading(true);

      const response = await axios.get(
        `${baseUrl}/seller/dashboard/getDashboardOverview`,
        { headers: { Authorization: `Bearer ${sellerToken}` } },
      );

      if (response.data.success) {
        setRestaurant(response.data.restaurant || null);
      }
    } catch (error) {
      console.error(
        "Seller overview error:",
        error.response?.data || error.message,
      );
    } finally {
      setSellerOverviewLoading(false);
    }
  }, [baseUrl, sellerToken, setRestaurant]);

  // token milte hi (ya badalte hi) overview load
  useEffect(() => {
    fetchSellerOverview();
  }, [fetchSellerOverview]);

  const addRequest = (r) =>
    setW((p) => ({ ...p, requests: [r, ...p.requests] }));
  const decide = (id, status, reason) =>
    setW((p) => {
      const r = p.requests.find((x) => x.id === id);
      if (!r || r.status !== "pending") return p;
      return {
        balance: p.balance + (status === "approved" ? r.amount : 0),
        requests: p.requests.map((x) =>
          x.id === id
            ? { ...x, status, reason, decided: stamp().split(",")[0] }
            : x,
        ),
      };
    });
  const reset = () => setW(fresh());

  const value = {
    ...w,
    min: MIN_TOPUP,
    live: w.balance >= MIN_TOPUP,
    pending: w.requests.some((r) => r.status === "pending"),
    addRequest,
    decide,
    reset,
    sellerOverviewLoading,
    fetchSellerOverview,
  };
  return (
    <WalletContext.Provider value={value}>{children}</WalletContext.Provider>
  );
}

export const useWallet = () => useContext(WalletContext);
