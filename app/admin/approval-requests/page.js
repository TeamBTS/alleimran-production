"use client";
import { useContext, useEffect, useState } from "react";
import axios from "axios";
import AppContext from "../../appcontext/AppContext";
import RestaurantRequests from "../../src/components/admin/RestaurantRequests";
import HandlerRequests from "../../src/components/admin/HandlerRequests";
import {
  RestaurantIcon,
  WalletIcon,
} from "../../src/components/admin/kycShared";

export default function KycPage() {
  const { baseUrl, adminToken, baseUrlForFile } = useContext(AppContext);
  const [restaurantRequests, setRestaurantRequests] = useState([]);
  const [handlerRequests, setHandlerRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("restaurant");

  useEffect(() => {
    if (!adminToken) return;
    getAllRequests();
  }, [adminToken]);

  const getAllRequests = () => {
    setLoading(true);
    setError("");
    axios
      .get(`${baseUrl}/admin/restaurant/viewAllRequests`, {
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
      })
      .then((response) => {
        console.log(response.data);
        const { restaurantRequests: rr, handlerRequests: hr } =
          response.data || {};
        setRestaurantRequests(Array.isArray(rr) ? rr : []);
        setHandlerRequests(Array.isArray(hr) ? hr : []);
      })
      .catch((err) => {
        console.log(err);
        setError("Could not load requests. Please try again.");
      })
      .finally(() => setLoading(false));
  };

  const tabs = [
    {
      key: "restaurant",
      label: "Restaurant Requests",
      count: restaurantRequests.length,
      Icon: RestaurantIcon,
    },
    {
      key: "handler",
      label: "Wallet Handler Requests",
      count: handlerRequests.length,
      Icon: WalletIcon,
    },
  ];

  return (
    <div className="grid gap-4">
      {/* Top pill tabs */}
      <div
        role="tablist"
        aria-label="KYC request type"
        className="flex flex-wrap gap-3 border-b border-line"
      >
        {tabs.map(({ key, label, count, Icon }) => {
          const active = key === tab;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(key)}
              className={`-mb-px inline-flex items-center gap-2.5 rounded-full border px-6 py-3 text-[0.92rem] font-semibold transition-colors duration-200 ${
                active
                  ? "border-burgundy bg-burgundy text-white shadow-[0_6px_16px_rgba(122,31,43,0.25)]"
                  : "border-line bg-white text-burgundy hover:bg-beige"
              }`}
            >
              <Icon className="h-5 w-5" />
              {label} ({count})
            </button>
          );
        })}
      </div>

      {tab === "restaurant" ? (
        <RestaurantRequests
          requests={restaurantRequests}
          baseUrlForFile={baseUrlForFile}
          loading={loading}
          error={error}
        />
      ) : (
        <HandlerRequests
          requests={handlerRequests}
          loading={loading}
          error={error}
        />
      )}
    </div>
  );
}
