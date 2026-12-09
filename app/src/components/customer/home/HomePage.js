"use client";

import { useEffect, useState, useContext } from "react";
import {
  Flame,
  Users,
  Sandwich,
  GraduationCap,
  PartyPopper,
  Moon,
} from "lucide-react";
import axios from "axios";
import AppContext from "../../../appcontext/AppContext";
import MobileTopbar from "./MobileTopbar";
import DesktopNavbar from "./DesktopNavbar";
import Sidebar from "./Sidebar";
import BottomNav from "./BottomNav";
import HeroSlider from "./HeroSlider";
import CategoryTabs from "./CategoryTabs";
import PromoBanner from "./PromoBanner";
import HomeDealCard from "./HomeDealCard";
import ViewMoreCard from "./ViewMoreCard";
import DealModal from "./DealModal";

/* ------------------------------------------------------------------ */
/*  DUMMY DATA  (baad mein API / props se replace kar lena)            */
/* ------------------------------------------------------------------ */
const u = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=70`;

const HERO = [
  { id: 1, tag: "Today's special", title: "Flame-Grilled\nFamily Feast", text: "Burgers, fries and drinks in one deal.", image: u("1568901346375-23c9450c58cd") },
  { id: 2, tag: "Student deal", title: "Lunch Break\nCombo", text: "A full meal at a student-friendly price.", image: u("1550547660-d9450f859349") },
  { id: 3, tag: "Party pack", title: "Crispy & Spicy\nParty Box", text: "Chicken and fries for the whole group.", image: u("1562967914-608f82629710") },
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
const DESKTOP_LINKS = ["Home", "Deals", "My orders", "Cashback", "Reviews", "Contact us"];

const CART_COUNT = 1;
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
      const name = it?.name || it?.item_name || it?.title || it?.product?.name || "";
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

  const [loading, setLoading] = useState(true);
  const [restaurant, setRestaurant] = useState(null);
  const [apiDeals, setApiDeals] = useState([]);

  const [sidebar, setSidebar] = useState(false);
  const [tab, setTab] = useState("home");
  const [cat, setCat] = useState("all");
  const [selected, setSelected] = useState(null); // modal mein jo deal khuli hai

  useEffect(() => {
    const getDeals = async () => {
      try {
        const table = new URLSearchParams(window.location.search).get("table");
        const token = localStorage.getItem("customerToken");

        const res = await axios.get(`${baseUrl}/customer/deals/active`, {
          params: { table },
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setRestaurant(res.data.restaurant);
        setApiDeals(res.data.deals || []);
      } catch (error) {
        console.log("Deals API Error:", error.response?.data || error);
        setApiDeals([]);
      } finally {
        setLoading(false);
      }
    };

    getDeals();
  }, [baseUrl]);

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
    // TODO: yahan apni cart / order API call lagao
    console.log("Add to order:", deal);
    setSelected(null);
  };

  const deals = apiDeals
    .filter((d) => cat === "all" || d.category?.toLowerCase() === cat.toLowerCase())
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

  return (
    <div className="min-h-screen w-full bg-beige pb-28 lg:pb-0">
      {/* ============ TOP BAR (mobile) + NAVBAR (desktop) ============ */}
      <header className="sticky top-0 z-30 border-b border-line/70 bg-beige/95 backdrop-blur">
        <MobileTopbar onMenu={() => setSidebar(true)} notifs={NOTIFS} cartCount={CART_COUNT} />
        <DesktopNavbar
          links={NAV_LINKS.filter((l) => DESKTOP_LINKS.includes(l.label))}
          active="Home"
          notifs={NOTIFS}
          cartCount={CART_COUNT}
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
            <h3 className="font-display text-[1.5rem] text-burgundy-dark lg:text-4xl">Popular deals</h3>
            <a
              href="/deals"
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
                <HomeDealCard key={d.id} deal={d} onView={() => setSelected(d)} />
              ))}
              <ViewMoreCard />
            </div>
          )}
        </section>

        {/* ============ DEAL OF THE DAY ============ */}
        <PromoBanner
          image={u("1513104890138-7c749659a591")}
          imageAlt="Pizza night pack"
          eyebrow="Deal of the day"
          title="Burger + Fries + Drink"
          text="Limited time only. Save 20% when you order today."
        />
      </main>

      {/* ============ BOTTOM BAR (mobile only) ============ */}
      <BottomNav tab={tab} setTab={setTab} />

      {/* ============ SIDEBAR (mobile only) ============ */}
      <Sidebar open={sidebar} onClose={() => setSidebar(false)} links={NAV_LINKS} active="Home" />

      {/* ============ DEAL DETAIL MODAL ============ */}
      {selected && (
        <DealModal deal={selected} onClose={() => setSelected(null)} onAdd={handleAddToOrder} />
      )}
    </div>
  );
}
