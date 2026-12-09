"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useContext } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { AppContext } from "../appcontext/AppContext";
import logo from "../src/images/logo.png";
// Hero image
const HERO_IMG =
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1600&q=70";

// Corner marks of the scanner frame
const CORNERS = [
  "top-0 left-0 rounded-tl-3xl border-r-0 border-b-0",
  "top-0 right-0 rounded-tr-3xl border-l-0 border-b-0",
  "bottom-0 left-0 rounded-bl-3xl border-t-0 border-r-0",
  "bottom-0 right-0 rounded-br-3xl border-t-0 border-l-0",
];

// har line mein 2 cards (mobile par bhi), desktop par 3 / 4
const gridClass = "grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4";

/* ---------- helpers ---------- */

function shuffle(list) {
  const a = [...list];

  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }

  return a;
}

const formatPrice = (n) => `Rs. ${Number(n || 0).toLocaleString()}`;

const discountOf = (price, old) =>
  old > 0 && price > 0 ? Math.round((1 - price / old) * 100) : 0;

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

// Image load na ho to placeholder lag jaye
const fallbackImg = (e) => {
  const el = e.currentTarget;
  if (el.dataset.fb) return (el.style.display = "none");
  el.dataset.fb = "1";
  el.src = `https://picsum.photos/seed/${encodeURIComponent(el.alt || "food")}${Math.floor(Math.random() * 99)}/800/600`;
};

/* ---------- icons ---------- */

const Icon = ({ size = 22, children, className = "" }) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    {children}
  </svg>
);

const QrIcon = ({ size = 26 }) => (
  <Icon size={size}>
    <rect x="3" y="3" width="7" height="7" rx="1.5" />
    <rect x="14" y="3" width="7" height="7" rx="1.5" />
    <rect x="3" y="14" width="7" height="7" rx="1.5" />
    <path d="M14 14h3v3h-3zM20 14v3M14 20h3M20 20h1" />
  </Icon>
);

const ShuffleIcon = ({ size = 18 }) => (
  <Icon size={size}>
    <path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />
  </Icon>
);

const StoreIcon = ({ size = 12 }) => (
  <Icon size={size}>
    <path d="M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0A2.7 2.7 0 0 0 20 9M10 20v-5h4v5" />
  </Icon>
);

const CheckIcon = ({ size = 10 }) => (
  <Icon size={size}>
    <path d="m5 12 5 5L20 7" />
  </Icon>
);

/* ---------- deal card (2 per row ke liye chhota) ---------- */

function ExploreCard({ deal, fileBase }) {
  const price = deal.price ?? deal.deal_price;
  const old = deal.original_price ?? 0;
  const off = discountOf(price, old);
  const items = parseItems(deal.items).slice(0, 2);

  const image = deal.image
    ? deal.image.startsWith("http")
      ? deal.image
      : `${(fileBase || "").replace(/\/$/, "")}/${deal.image.replace(/^\//, "")}`
    : "";

  return (
    <article className="group flex flex-col overflow-hidden rounded-[18px] border border-line bg-white shadow-[0_8px_20px_rgba(122,31,43,0.08)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_32px_rgba(122,31,43,0.16)] sm:rounded-[22px]">
      <div className="relative aspect-[4/3] overflow-hidden bg-line/40">
        <div className="size-full transition-transform duration-500 ease-out group-hover:scale-110">
          <img
            src={image}
            alt={deal.name || "deal"}
            loading="lazy"
            className="size-full object-cover"
            onError={fallbackImg}
          />
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-black/55 to-transparent" />

        {off > 0 && (
          <span className="absolute top-0 left-0 rounded-br-[12px] bg-burgundy px-2.5 py-1 text-[0.6rem] font-bold text-white sm:px-3 sm:py-1.5 sm:text-[0.72rem]">
            {off}% off
          </span>
        )}

        {/* restaurant ka naam */}
        {deal.restaurant_name && (
          <span className="absolute right-2 bottom-2 left-2 inline-flex w-fit max-w-[calc(100%-1rem)] items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-[0.6rem] font-bold text-burgundy-dark backdrop-blur sm:text-[0.7rem]">
            <StoreIcon />
            <span className="truncate">{deal.restaurant_name}</span>
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col px-2.5 pt-2.5 pb-3 sm:px-4 sm:pt-3.5 sm:pb-4">
        <h3 className="line-clamp-2 font-display text-[0.98rem] leading-[1.1] text-burgundy-dark sm:text-[1.25rem]">
          {deal.name}
        </h3>

        {items.length > 0 && (
          <ul className="mt-1.5 flex-1 space-y-1">
            {items.map((it, i) => (
              <li key={i} className="flex items-center gap-1.5 text-[0.64rem] text-stone-600 sm:text-[0.78rem]">
                <span className="grid size-3.5 flex-none place-items-center rounded-[4px] bg-burgundy text-white sm:size-4">
                  <CheckIcon />
                </span>
                <span className="truncate">{it}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-2.5 flex items-baseline gap-1.5 border-t border-dashed border-line pt-2">
          <span className="text-[0.92rem] font-bold text-burgundy sm:text-[1.1rem]">{formatPrice(price)}</span>
          {old > 0 && (
            <span className="text-[0.64rem] text-stone-400 line-through sm:text-[0.78rem]">{formatPrice(old)}</span>
          )}
        </div>
      </div>
    </article>
  );
}

/* ---------- QR scanner (logic bilkul wahi) ---------- */

function QrScanner({ onClose }) {
  const router = useRouter();
  const videoRef = useRef(null);
  const [error, setError] = useState("");
  const [starting, setStarting] = useState(true);

  useEffect(() => {
    let stream = null;
    let raf = 0;
    let stopped = false;

    const handleResult = (text) => {
      let target = "";

      try {
        let u;

        if (text.startsWith("/")) {
          u = new URL(text, window.location.origin);
        } else {
          u = new URL(text);
        }

        if (
          u.pathname.startsWith("/restaurant/") &&
          u.origin === window.location.origin
        ) {
          const token = localStorage.getItem("customerToken");

          if (token) {
            // Already logged in
            target = u.pathname + u.search;
          } else {
            // Not logged in, go to login page
            target = `${u.pathname}/login${u.search}`;
          }
        }
      } catch {}

      if (!target) {
        setError("Please scan a valid restaurant QR code.");
        return false;
      }

      stopped = true;
      router.push(target);
      onClose();

      return true;
    };

    const start = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          setError("Camera is not available. Open the site over https.");
          setStarting(false);
          return;
        }

        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });

        if (stopped) {
          return stream.getTracks().forEach((t) => t.stop());
        }

        const video = videoRef.current;
        video.srcObject = stream;

        await video.play();
        setStarting(false);

        let detector = null;

        if ("BarcodeDetector" in window) {
          try {
            detector = new window.BarcodeDetector({
              formats: ["qr_code"],
            });
          } catch {}
        }

        let jsQR = null;

        if (!detector) {
          jsQR = (await import("jsqr")).default;
        }

        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d", {
          willReadFrequently: true,
        });

        let lastBad = 0;

        const tick = async () => {
          if (stopped) return;

          if (video.readyState === video.HAVE_ENOUGH_DATA) {
            let value = "";

            try {
              if (detector) {
                const codes = await detector.detect(video);
                value = codes[0]?.rawValue || "";
              } else {
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;

                ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

                const img = ctx.getImageData(0, 0, canvas.width, canvas.height);

                value = jsQR(img.data, img.width, img.height)?.data || "";
              }
            } catch {}

            if (value && Date.now() - lastBad > 1500) {
              if (handleResult(value)) return;
              lastBad = Date.now();
            }
          }

          raf = requestAnimationFrame(tick);
        };

        tick();
      } catch (e) {
        setStarting(false);

        setError(
          e?.name === "NotAllowedError"
            ? "Camera permission denied."
            : "Unable to open camera.",
        );
      }
    };

    start();

    const onKey = (e) => e.key === "Escape" && onClose();

    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";

    return () => {
      stopped = true;
      cancelAnimationFrame(raf);

      stream?.getTracks().forEach((t) => t.stop());

      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose, router]);

  return (
    <div
      className="fixed inset-0 z-[80] animate-fade bg-black"
      role="dialog"
      aria-modal="true"
      aria-label="Scan table QR"
    >
      <button
        className="absolute top-[calc(14px+env(safe-area-inset-top))] right-3.5 z-[3] size-[42px] rounded-full bg-white text-2xl leading-none"
        onClick={onClose}
        aria-label="Close"
      >
        ×
      </button>

      <video
        ref={videoRef}
        className="absolute inset-0 size-full object-cover"
        playsInline
        muted
      />

      <div className="pointer-events-none absolute inset-0 z-[2] flex flex-col items-center justify-center gap-2.5 p-6 text-center text-white">
        <div className="relative aspect-square w-[min(66vw,260px)] rounded-3xl shadow-[0_0_0_100vmax_rgba(0,0,0,0.35)]">
          {CORNERS.map((c) => (
            <span
              key={c}
              className={`absolute size-[38px] border-4 border-orange ${c}`}
            />
          ))}
          <span className="absolute inset-x-[8%] h-[3px] animate-scan rounded-sm bg-orange shadow-[0_0_12px_var(--orange)]" />
        </div>

        <h3 className="mt-3.5 font-display text-[1.7rem] font-normal">
          Scan table QR
        </h3>

        <p className="max-w-[280px] text-[0.88rem] opacity-85">
          {starting
            ? "Camera is starting..."
            : "The camera is ready. Point it at your table's QR code."}
        </p>

        {error && (
          <div className="mt-1.5 max-w-[300px] rounded-xl bg-red-700/90 px-4 py-2.5 text-[0.84rem] font-semibold">
            {error}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- main page ---------- */

export default function ExploreView() {
  const { baseUrl, baseUrlForFile } = useContext(AppContext);

  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [scan, setScan] = useState(false);
  const [resto, setResto] = useState("all"); // restaurant filter

  const closeScan = useCallback(() => setScan(false), []);
  const reshuffle = () => setDeals((d) => shuffle(d));

  const restaurants = useMemo(
    () => [...new Set(deals.map((d) => d.restaurant_name).filter(Boolean))],
    [deals],
  );
  const restoCount = restaurants.length;
  const shown = deals.filter((d) => resto === "all" || d.restaurant_name === resto);

  /* ---------- get all restaurants deals from backend ---------- */

  useEffect(() => {
    const getExploreDeals = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await axios.get(`${baseUrl}/customer/deals/explore`, {
          headers: {
            Accept: "application/json",
          },
        });

        if (res.data.success) {
          setDeals(
            shuffle(
              (res.data.deals || []).map((d) => ({
                ...d,
                tag: d.restaurant_name,
              })),
            ),
          );
        } else {
          setError(res.data.message || "Deals are not available.");
        }
      } catch (err) {
        setError(err.response?.data?.message || "Unable to reach the server.");
      } finally {
        setLoading(false);
      }
    };

    if (baseUrl) {
      getExploreDeals();
    }
  }, [baseUrl]);

  return (
    <div className="min-h-dvh bg-beige pb-24 lg:pb-10">
      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { scrollbar-width: none; }
      `}</style>

      {/* ===== TOP BAR ===== */}
      <header className="sticky top-0 z-30 border-b border-line/70 bg-beige/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-[1200px] items-center justify-between px-4 py-3 sm:px-6">
          <a href="/" aria-label="All-e-Imran home" className="flex items-center">
      <img
  src={logo.src || logo}
  alt="All-e-Imran"
  className="h-12 w-auto object-contain sm:h-25 lg:h-25"
/>
          </a>

          <button
            type="button"
            className="hidden items-center gap-2 rounded-xl bg-orange px-5 py-2.5 text-[0.85rem] font-bold text-white shadow-[0_8px_18px_rgba(242,140,40,0.4)] transition hover:brightness-105 active:scale-95 lg:inline-flex"
            onClick={() => setScan(true)}
          >
            <QrIcon size={18} />
            Scan table QR
          </button>
        </div>
      </header>

      <div className="mx-auto w-full max-w-[1200px] space-y-6 px-4 pt-4 sm:px-6 lg:space-y-9 lg:pt-8">
        {/* ===== HERO ===== */}
        <section className="relative overflow-hidden rounded-[24px] bg-burgundy-dark text-white shadow-[0_14px_34px_rgba(122,31,43,0.25)] lg:rounded-[32px]">
          <img
            src={HERO_IMG}
            alt=""
            className="absolute inset-y-0 right-0 h-full w-3/5 object-cover opacity-90 lg:w-1/2"
            onError={fallbackImg}
          />
          <div className="absolute inset-0 bg-linear-to-r from-burgundy-dark via-burgundy-dark/90 to-burgundy-dark/10" />

          <div className="relative z-10 max-w-[78%] px-5 py-7 sm:max-w-[60%] sm:px-9 lg:max-w-[52%] lg:px-14 lg:py-14">
            <span className="inline-block rounded-lg bg-beige px-2.5 py-1 text-[0.65rem] font-bold tracking-wide text-burgundy uppercase lg:text-xs">
              Explore
            </span>

            <h1 className="mt-3 font-display text-[2rem] leading-[1.02] sm:text-[2.6rem] lg:text-[3.6rem]">
              Hungry? Get inspired.
            </h1>

            <p className="mt-2.5 max-w-[420px] text-[0.8rem] leading-relaxed text-white/85 sm:text-[0.95rem]">
              Fresh deals from restaurants around you. Scan your table&apos;s QR code to start ordering.
            </p>

            {/* <div className="mt-4 flex flex-wrap gap-2">
              {[`${deals.length || "—"} deals`, `${restoCount || "—"} restaurants`].map((t) => (
                <span
                  key={t}
                  className="rounded-full border border-white/25 bg-white/15 px-3 py-1 text-[0.7rem] font-semibold backdrop-blur-[6px] sm:text-[0.78rem]"
                >
                  {t}
                </span>
              ))}
            </div> */}
          </div>
        </section>

        {/* ===== DEALS ===== */}
        <main>
          <div className="mb-3 flex items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-[1.6rem] leading-none text-burgundy-dark lg:text-4xl">
                Today&apos;s picks
              </h2>
              <p className="mt-1 text-[0.78rem] text-stone-500 lg:text-sm">Random deals, shuffled just for you</p>
            </div>

            <button
              className="hidden items-center gap-2 rounded-xl border border-burgundy px-4 py-2.5 text-[0.82rem] font-bold text-burgundy transition hover:bg-burgundy hover:text-white active:scale-95 lg:inline-flex"
              type="button"
              onClick={reshuffle}
            >
              <ShuffleIcon />
              Shuffle
            </button>
          </div>

          {/* restaurant filter */}
          {restaurants.length > 1 && (
            <div className="no-scrollbar -mx-4 mb-4 flex gap-2.5 overflow-x-auto px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0">
              {["all", ...restaurants].map((r) => {
                const on = resto === r;
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setResto(r)}
                    className={`flex-none rounded-xl border px-4 py-2 text-[0.78rem] font-bold whitespace-nowrap transition-all active:scale-95 lg:text-[0.85rem] ${
                      on
                        ? "border-burgundy bg-burgundy text-white shadow-[0_6px_16px_rgba(122,31,43,0.35)]"
                        : "border-line bg-white text-burgundy-dark hover:border-burgundy"
                    }`}
                  >
                    {r === "all" ? "All restaurants" : r}
                  </button>
                );
              })}
            </div>
          )}

          {loading ? (
            <div className={gridClass}>
              {[0, 1, 2, 3].map((i) => (
                <div className="aspect-[3/4] animate-pulse rounded-[18px] bg-line/60" key={i} />
              ))}
            </div>
          ) : error ? (
            <p className="rounded-xl border border-line bg-white p-6 text-center text-sm text-stone-500">{error}</p>
          ) : shown.length === 0 ? (
            <p className="rounded-xl border border-line bg-white p-6 text-center text-sm text-stone-500">
              No deals available right now.
            </p>
          ) : (
            <div className={gridClass}>
              {shown.map((d) => (
                <ExploreCard key={d.id} deal={d} fileBase={baseUrlForFile} />
              ))}
            </div>
          )}
        </main>
      </div>

      {/* ===== MOBILE BOTTOM BAR (sirf center mein QR scan) ===== */}
      <nav
        className="pointer-events-none fixed inset-x-0 bottom-0 z-40 lg:hidden"
        aria-label="Main"
      >
        <div className="relative h-[calc(46px+env(safe-area-inset-bottom))] rounded-t-[20px] bg-linear-135 from-burgundy-dark via-burgundy to-[#a2543a] shadow-[0_-8px_22px_rgba(94,21,32,0.3)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-[calc(8px+env(safe-area-inset-bottom))] flex justify-center">
          <button
            className="pointer-events-auto grid size-14 place-items-center rounded-full border-[4px] border-beige bg-orange text-white shadow-[0_8px_18px_rgba(242,140,40,0.5)] transition-transform active:scale-95"
            type="button"
            onClick={() => setScan(true)}
            aria-label="Scan table QR"
          >
            <QrIcon size={24} />
          </button>
        </div>
      </nav>

      {scan && <QrScanner onClose={closeScan} />}
    </div>
  );
}