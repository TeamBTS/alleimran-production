"use client";

import {
  Flame,
  Users,
  Sandwich,
  GraduationCap,
  PartyPopper,
  Moon,
  QrCode,
  ShieldCheck,
  Wallet,
  Clock,
} from "lucide-react";

import PageTopbar from "../../../../src/components/customer/deal/PageTopbar";
import DealRow from "../../../../src/components/customer/deal/DealRow";
import PerksBanner from "../../../../src/components/customer/deal/PerksBanner";
import CategoryTabs from "../../../../src/components/customer/home/CategoryTabs";
import DealModal from "../../../../src/components/customer/home/DealModal";
import BottomNav from "../../../../src/components/customer/home/BottomNav";
import useDealModal from "../../../../src/components/customer/deal/UseDealModal";

import { useState, useEffect, useContext } from "react";
import { useSearchParams } from "next/navigation";
import axios from "axios";
import AppContext from "../../../../appcontext/AppContext";

/* CATEGORIES */

const CATEGORIES = [
  { key: "all", name: "All deals", icon: Flame },
  { key: "family", name: "Family", icon: Users },
  { key: "combo", name: "Combo", icon: Sandwich },
  { key: "student", name: "Student", icon: GraduationCap },
  { key: "party", name: "Party", icon: PartyPopper },
  { key: "midnight", name: "Midnight", icon: Moon },
];

/* PERKS */

const PERKS = [
  {
    icon: QrCode,
    title: "Easy ordering",
    text: "Scan your table QR and order in seconds.",
  },
  {
    icon: ShieldCheck,
    title: "Fresh & clean",
    text: "Cooked fresh after you order.",
  },
  {
    icon: Wallet,
    title: "Cashback",
    text: "Earn on every deal you order.",
  },
  {
    icon: Clock,
    title: "Open late",
    text: "Midnight deals till 3 AM.",
  },
];

/* PAGE */

export default function DealsPage() {
  const { baseUrl, baseUrlForFile, customerToken } = useContext(AppContext);
  const searchParams = useSearchParams();

  // QR code URL se table code
  const tableCode = searchParams.get("table");
  const [cat, setCat] = useState("all");
  const [cartCount, setCartCount] = useState(0);
  const [adding, setAdding] = useState(false);
  const [toast, setToast] = useState("");

  const [deals, setDeals] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { selected, open, close } = useDealModal();

  /* FETCH ACTIVE DEALS */

  useEffect(() => {
    const fetchDeals = async () => {
      try {
        setLoading(true);
        setError("");

        if (!tableCode) {
          setError("Table QR code is missing.");
          setLoading(false);
          return;
        }

        const token = customerToken || localStorage.getItem("customerToken");

        if (!token) {
          setError("Please login first.");
          setLoading(false);
          return;
        }

        const response = await axios.get(`${baseUrl}/customer/deals/active`, {
          params: {
            table: tableCode,
          },
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        console.log("ACTIVE DEALS API:", response.data);

        if (response.data.success) {
          setDeals(response.data.deals || []);
        } else {
          setError(response.data.message || "Unable to load deals.");
        }
      } catch (err) {
        console.log("DEALS API ERROR:", err.response?.data || err);

        setError(
          err.response?.data?.message ||
            "Something went wrong while loading deals.",
        );
      } finally {
        setLoading(false);
      }
    };
  }, [baseUrl, customerToken, tableCode]);

  /* CART COUNT */

  const getCartCount = () => {
    const token = customerToken || localStorage.getItem("customerToken");
    if (!token || !tableCode) return;

    axios
      .get(`${baseUrl}/customer/picksCount`, {
        params: { table: tableCode },
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      })
      .then((res) => setCartCount(res.data.count))
      .catch((e) => console.log("CART COUNT ERROR:", e.response?.data || e));
  };

  useEffect(() => {
    if (baseUrl) getCartCount();
  }, [baseUrl, customerToken, tableCode]);

  /* TOAST */

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2500);
    return () => clearTimeout(timer);
  }, [toast]);

  /* CATEGORY FILTER */

  const list = deals.filter((d) => {
    if (cat === "all") return true;

    return (d.category || "").toLowerCase() === cat;
  });

  /* ADD TO ORDER */

  const handleAddToOrder = (deal) => {
    if (adding) return; // double click se bachne ke liye
    setAdding(true);

    const token = customerToken || localStorage.getItem("customerToken");

    axios
      .post(
        `${baseUrl}/customer/addMyPick`,
        {
          deal_id: deal.id,
          quantity: 1,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        },
      )
      .then((res) => {
        if (res.data.success) {
          getCartCount();
          close();
          setToast("Added to My Picks");
        }
      })
      .catch((e) => {
        console.log("ADD PICK ERROR:", e.response?.data || e);
        setToast(e.response?.data?.message || "Unable to add deal.");
      })
      .finally(() => setAdding(false));
  };

  return (
    <div className="min-h-screen w-full bg-beige pb-10">
      {/* TOP BAR */}

      <header className="sticky top-0 z-30 border-b border-line/70 bg-beige/95 backdrop-blur">
        <PageTopbar title="Explore deals" cartCount={cartCount} />
      </header>

      <main className="mx-auto w-full max-w-7xl space-y-6 px-4 pt-4 sm:px-6 lg:space-y-10 lg:px-8 lg:pt-8">
        {/* CATEGORIES */}

        <section>
          <h2 className="mb-3 font-display text-[1.5rem] text-burgundy-dark lg:text-3xl">
            Deals
          </h2>

          <CategoryTabs
            categories={CATEGORIES}
            value={cat}
            onChange={setCat}
            centered={false}
            as="div"
          />
        </section>

        {/* DEALS LIST */}

        <section>
          {loading ? (
            <p className="rounded-xl bg-white p-6 text-center text-sm text-stone-500">
              Loading deals...
            </p>
          ) : error ? (
            <p className="rounded-xl border border-red-200 bg-white p-6 text-center text-sm text-red-600">
              {error}
            </p>
          ) : (
            <>
              <p className="mb-3 text-[0.8rem] font-semibold text-stone-500 lg:text-sm">
                {list.length} {list.length === 1 ? "deal" : "deals"} found
              </p>

              {list.length === 0 ? (
                <p className="rounded-xl border border-line bg-white p-6 text-center text-sm text-stone-500">
                  No deals in this category yet.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-2">
                  {list.map((d) => {
                    const imageUrl = d.image
                      ? d.image.startsWith("http")
                        ? d.image
                        : `${baseUrlForFile.replace(/\/$/, "")}/${d.image.replace(/^\//, "")}`
                      : "";

                    const formattedDeal = {
                      ...d,
                      image: imageUrl,
                      rating: Number(d.rating ?? d.average_rating ?? 0),
                    };

                    return (
                      <DealRow
                        key={d.id}
                        deal={formattedDeal}
                        onView={() => open(formattedDeal)}
                      />
                    );
                  })}
                </div>
              )}
            </>
          )}
        </section>

        {/* PERKS */}

        <PerksBanner
          title="Hungry? We've got you."
          text="Fresh food, honest prices and deals for every mood, from lunch breaks to midnight cravings."
          perks={PERKS}
        />
      </main>

      {/* DEAL MODAL */}

      {selected && (
        <DealModal
          deal={selected}
          onClose={close}
          onAdd={handleAddToOrder}
          loading={adding}
        />
      )}

      {/* TOAST */}

      {toast && (
        <div
          role="status"
          className="fixed inset-x-0 bottom-28 z-[80] flex justify-center px-4 lg:bottom-8"
        >
          <p className="animate-rise rounded-full bg-burgundy-dark px-4 py-2.5 text-[0.8rem] font-semibold text-beige shadow-xl">
            {toast}
          </p>
        </div>
      )}

      <BottomNav tab="more" setTab={() => {}} />
    </div>
  );
}
