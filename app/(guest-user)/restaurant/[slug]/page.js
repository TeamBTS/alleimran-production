"use client";

import { useEffect, useState, useContext } from "react";
import {
  Flame,
  Users,
  Sandwich,
  GraduationCap,
  PartyPopper,
  Moon,
  Star,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import AppContext from "../../../appcontext/AppContext";
import MobileTopbar from "../../../src/components/customer/home/MobileTopbar";
import DesktopNavbar from "../../../src/components/customer/home/DesktopNavbar";
import Sidebar from "../../../src/components/customer/home/Sidebar";
import BottomNav from "../../../src/components/customer/home/BottomNav";
import HeroSlider from "../../../src/components/customer/home/HeroSlider";
import CategoryTabs from "../../../src/components/customer/home/CategoryTabs";
import HomeDealCard from "../../../src/components/customer/home/HomeDealCard";
import DealModal from "../../../src/components/customer/home/DealModal";

/* ------------------------------------------------------------------ */
/*  DUMMY DATA  (baad mein API / props se replace kar lena)            */
/* ------------------------------------------------------------------ */
const u = (id) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=70`;

const HERO = [
  {
    id: 1,
    tag: "Today's special",
    title: "Flame-Grilled\nFamily Feast",
    text: "Burgers, fries and drinks in one deal.",
    image: u("1568901346375-23c9450c58cd"),
  },
  {
    id: 2,
    tag: "Student deal",
    title: "Lunch Break\nCombo",
    text: "A full meal at a student-friendly price.",
    image: u("1550547660-d9450f859349"),
  },
  {
    id: 3,
    tag: "Party pack",
    title: "Crispy & Spicy\nParty Box",
    text: "Chicken and fries for the whole group.",
    image: u("1562967914-608f82629710"),
  },
];

// emoji ki jagah lucide icons
const CATEGORIES = [
  { key: "all", name: "All deals", icon: Flame },
  { key: "family", name: "Family", icon: Users },
  { key: "combo", name: "Combo", icon: Sandwich },
  { key: "student", name: "Student", icon: GraduationCap },
  { key: "party", name: "Party", icon: PartyPopper },
  { key: "midnight", name: "Midnight", icon: Moon },
];

const NAV_LINKS = [
  { label: "Home", icon: "home", href: "/" },
  { label: "Deals", icon: "tag", href: "/deals" },
  { label: "My orders", icon: "bag", href: "/orders" },
  { label: "Cashback", icon: "coin", href: "/cashback" },
  { label: "Reviews", icon: "star", href: "/reviews" },
  { label: "Favourites", icon: "heart", href: "/favourites" },
  { label: "Addresses", icon: "pin", href: "/addresses" },
  { label: "Contact us", icon: "phone", href: "/contact" },
  { label: "Profile", icon: "user", href: "/profile" },
];
// desktop top bar mein sirf ye dikhte hain
const DESKTOP_LINKS = [
  "Home",
  "Deals",
  "My orders",
  "Cashback",
  "Reviews",
  "Contact us",
];

const NOTIFS = 2;

// Backend ke items (array / JSON string / "a, b, c" string) ko simple list of text bana deta hai
const parseItems = (raw) => {
  if (!raw) return [];
  let list = raw;
  if (typeof raw === "string") {
    try {
      const p = JSON.parse(raw);
      list = Array.isArray(p) ? p : raw.split(/[,\n]+/);
    } catch {
      list = raw.split(/[,\n]+/);
    }
  }
  if (!Array.isArray(list)) return [];
  return list
    .map((it) => {
      if (typeof it === "string") return it.trim();
      const name =
        it?.name || it?.item_name || it?.title || it?.product?.name || "";
      const qty = it?.quantity ?? it?.qty;
      return name ? (qty > 1 ? `${qty}x ${name}` : name) : "";
    })
    .filter(Boolean);
};

/* ------------------------------------------------------------------ */
/*  PAGE                                                               */
/* ------------------------------------------------------------------ */
export default function HomePage() {
  const { baseUrl, baseUrlForFile } = useContext(AppContext);
  const params = useParams();
  const slug = params.slug;

  const [loading, setLoading] = useState(true);
  const [cartCount, setCartCount] = useState(0);
  const [adding, setAdding] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [toast, setToast] = useState("");
  const [restaurant, setRestaurant] = useState(null);
  const [apiDeals, setApiDeals] = useState([]);
  const [authChecking, setAuthChecking] = useState(true);
  const router = useRouter();
  const [sidebar, setSidebar] = useState(false);
  const [tab, setTab] = useState("home");
  const [cat, setCat] = useState("all");
  const [selected, setSelected] = useState(null); // modal mein jo deal khuli hai

  useEffect(() => {
    if (!baseUrl || !slug) return;

    const getDeals = async () => {
      const params = new URLSearchParams(window.location.search);
      const table = params.get("table");
      const token = localStorage.getItem("customerToken");

      const loginUrl = `/restaurant/${slug}/login?table=${encodeURIComponent(table || "")}`;

      if (!token) {
        router.replace(loginUrl);
        return;
      }

      try {
        const res = await axios.get(`${baseUrl}/customer/deals/active`, {
          params: { table },
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        });

        setRestaurant(res.data.restaurant);
        setApiDeals(res.data.deals || []);
        setLoading(false);
        setAuthChecking(false);
      } catch (error) {
        console.log(
          "Customer Authentication Error:",
          error.response?.data || error,
        );

        if (error.response?.status === 401 || error.response?.status === 403) {
          localStorage.removeItem("customerToken");
          router.replace(loginUrl);
          return;
        }

        setLoading(false);
        setAuthChecking(false);
      }

      getDeals();
    };
  }, [baseUrl, slug, router]);

  // sidebar ya modal khula ho to page scroll band
  useEffect(() => {
    document.body.style.overflow = sidebar || selected ? "hidden" : "";
    return () => (document.body.style.overflow = "");
  }, [sidebar, selected]);

  // Escape dabane se modal band
  useEffect(() => {
    if (!selected) return;
    const onKey = (e) => e.key === "Escape" && setSelected(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  const handleAddToOrder = (deal) => {
    if (adding) return; // double click se bachne ke liye
    setAdding(true);

    const token = localStorage.getItem("customerToken");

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
          setSelected(null);
          setToast("Added to My Picks");
        }
      })
      .catch((error) => {
        console.log("ADD PICK ERROR:", error.response?.data || error);
        setToast(error.response?.data?.message || "Unable to add deal.");
      })
      .finally(() => setAdding(false));
  };

  const deals = apiDeals
    .filter(
      (d) => cat === "all" || d.category?.toLowerCase() === cat.toLowerCase(),
    )
    .map((d) => ({
      id: d.id,
      name: d.name,
      items: parseItems(d.items),
      description: d.description || "",
      price: d.price ?? d.deal_price,
      old: d.original_price ?? 0,
      image: d.image
        ? d.image.startsWith("http")
          ? d.image
          : `${baseUrlForFile.replace(/\/$/, "")}/${d.image.replace(/^\//, "")}`
        : "",
      badge: "",
    }));
  const getCartCount = () => {
    axios
      .get(`${baseUrl}/customer/picksCount`, {
        params: {
          table: new URLSearchParams(window.location.search).get("table"),
        },
        headers: {
          Authorization: `Bearer ${localStorage.getItem("customerToken")}`,
          Accept: "application/json",
        },
      })
      .then((res) => setCartCount(res.data.count))
      .catch((e) => console.log("CART COUNT ERROR:", e.response?.data || e));
  };

  useEffect(() => {
    if (baseUrl) getCartCount();
  }, [baseUrl]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2500);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!baseUrl) return;

    axios
      .get(`${baseUrl}/customer/reviews`, {
        params: {
          table: new URLSearchParams(window.location.search).get("table"),
        },
        headers: {
          Authorization: `Bearer ${localStorage.getItem("customerToken")}`,
          Accept: "application/json",
        },
      })
      .then((res) => setReviews(res.data.reviews || []))
      .catch((e) => console.log("REVIEWS ERROR:", e.response?.data || e));
  }, [baseUrl]);

  if (authChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-beige">
        <p className="text-sm font-semibold text-burgundy">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-beige pb-28 lg:pb-0">
      {/* ============ TOP BAR (mobile) + NAVBAR (desktop) ============ */}
      <header className="sticky top-0 z-30 border-b border-line/70 bg-beige/95 backdrop-blur">
        <MobileTopbar
          onMenu={() => setSidebar(true)}
          notifs={NOTIFS}
          cartCount={cartCount}
          onCart={() => {
            const table = new URLSearchParams(window.location.search).get(
              "table",
            );

            router.push(
              `/restaurant/${slug}/my-picks${
                table ? `?table=${encodeURIComponent(table)}` : ""
              }`,
            );
          }}
        />
        <DesktopNavbar
          links={NAV_LINKS.filter((l) => DESKTOP_LINKS.includes(l.label))}
          active="Home"
          notifs={NOTIFS}
          cartCount={cartCount}
          onCart={() => {
            const table = new URLSearchParams(window.location.search).get(
              "table",
            );

            router.push(
              `/restaurant/${slug}/my-picks${
                table ? `?table=${encodeURIComponent(table)}` : ""
              }`,
            );
          }}
        />
      </header>

      <main className="mx-auto w-full max-w-7xl space-y-7 px-4 pt-4 sm:px-6 lg:space-y-12 lg:px-8 lg:pt-8 lg:pb-14">
        {/* ============ HERO SLIDER ============ */}
        <HeroSlider slides={HERO} />

        {/* ============ DEAL TYPES ============ */}
        <CategoryTabs categories={CATEGORIES} value={cat} onChange={setCat} />

        {/* ============ DEALS ============ */}
        <section>
          <div className="mb-4 flex items-end justify-between">
            <h3 className="font-display text-[1.5rem] text-burgundy-dark lg:text-4xl">
              Popular deals
            </h3>
            <a
              href={`/restaurant/${slug}/deals?table=${new URLSearchParams(window.location.search).get("table") || ""}`}
              className="rounded-xl border border-burgundy px-4 py-2 text-[0.78rem] font-bold text-burgundy transition hover:bg-burgundy hover:text-beige lg:text-sm"
            >
              View all
            </a>
          </div>

          {loading ? (
            <p className="rounded-xl border border-line bg-white p-6 text-center text-sm text-stone-500">
              Loading deals...
            </p>
          ) : deals.length === 0 ? (
            <p className="rounded-xl border border-line bg-white p-6 text-center text-sm text-stone-500">
              No deals available.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
              {deals.slice(0, 5).map((d) => (
                <HomeDealCard
                  key={d.id}
                  deal={d}
                  onView={() => setSelected(d)}
                />
              ))}
              {/* <ViewMoreCard /> */}
            </div>
          )}
        </section>

        {/* ============ REVIEWS ============ */}
        <section>
          <h3 className="mb-4 font-display text-[1.5rem] text-burgundy-dark lg:text-4xl">
            Customer reviews
          </h3>

          {reviews.length === 0 && (
            <p className="rounded-xl border border-line bg-white p-6 text-center text-sm text-stone-500">
              No reviews yet.
            </p>
          )}

          <div className="grid grid-cols-1 gap-3 sm:gap-5 md:grid-cols-3">
            {reviews.map((r) => (
              <article
                key={r.id}
                className="rounded-[22px] border border-line bg-white p-5 shadow-[0_8px_24px_rgba(122,31,43,0.08)]"
              >
                <div
                  className="flex gap-1"
                  aria-label={`${r.rating} out of 5 stars`}
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      className={`size-4 ${n <= r.rating ? "fill-orange text-orange" : "text-stone-300"}`}
                    />
                  ))}
                </div>
                <p className="mt-3 text-[0.88rem] text-stone-600">{r.text}</p>
                <p className="mt-3 text-[0.82rem] font-bold text-burgundy-dark">
                  {r.name}
                </p>
              </article>
            ))}
          </div>
        </section>
      </main>

      {/* ============ BOTTOM BAR (mobile only) ============ */}
      <BottomNav tab={tab} setTab={setTab} slug={slug} />
      {/* ============ SIDEBAR (mobile only) ============ */}
      <Sidebar
        open={sidebar}
        onClose={() => setSidebar(false)}
        links={NAV_LINKS}
        active="Home"
      />

      {/* ============ DEAL DETAIL MODAL ============ */}
      {selected && (
        <DealModal
          deal={selected}
          onClose={() => setSelected(null)}
          onAdd={handleAddToOrder}
          loading={adding}
        />
      )}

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
    </div>
  );
}
