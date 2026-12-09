"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

// =====================================================
// Constants
// =====================================================
export const PAGE_SIZE = 5;

// Backend sirf pending / modified / rejected return karta hai
export const STATUS_OPTIONS = [
  ["all", "All statuses"],
  ["pending", "Pending"],
  ["modified", "Modified"],
  ["rejected", "Rejected"],
];

export const TABLE = {
  card: "overflow-hidden rounded-[20px] border border-line bg-white",
  scroll: "overflow-x-auto",
  table: "w-full border-collapse [&_tbody_tr:first-child_td]:border-t-0",
  thead: "bg-[#f9eceb]",
  th: "px-4 py-[15px] text-left text-[0.88rem] font-semibold whitespace-nowrap text-burgundy first:pl-5",
  td: "border-t border-line px-4 py-3.5 align-middle text-[0.9rem] first:pl-5",
  row: "hover:bg-beige/60",
  mobileCard:
    "grid gap-3.5 rounded-[20px] border border-line bg-white p-4 shadow-[0_8px_24px_rgba(122,31,43,0.08)]",
  empty:
    "rounded-[20px] border border-dashed border-line bg-white px-4 py-9 text-center text-[0.9rem] text-muted",
  panel:
    "grid gap-4 rounded-[24px] bg-white/70 p-4 shadow-[0_8px_24px_rgba(122,31,43,0.06)] md:p-5",
};

// =====================================================
// Date helpers
// =====================================================
export const formatDate = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "";

export const formatTime = (iso) =>
  iso
    ? new Date(iso).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

// =====================================================
// Icons (inline SVG, koi extra package nahi chahiye)
// =====================================================
const Svg = ({ className = "h-5 w-5", children }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    {children}
  </svg>
);

export const SearchIcon = (p) => (
  <Svg {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </Svg>
);
export const FilterIcon = (p) => (
  <Svg {...p}>
    <path d="M3 5h18l-7 8v6l-4-2v-4L3 5Z" />
  </Svg>
);
export const EyeIcon = (p) => (
  <Svg {...p}>
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
  </Svg>
);
export const UserIcon = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
  </Svg>
);
export const PhoneIcon = (p) => (
  <Svg {...p}>
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />
  </Svg>
);
export const CalendarIcon = (p) => (
  <Svg {...p}>
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M3 10h18M8 3v4M16 3v4" />
  </Svg>
);
export const RestaurantIcon = (p) => (
  <Svg {...p}>
    <path d="M3 18h18M5 18a7 7 0 0 1 14 0M12 7V5M10 5h4" />
  </Svg>
);
export const WalletIcon = (p) => (
  <Svg {...p}>
    <rect x="3" y="6" width="18" height="14" rx="2" />
    <path d="M3 10h18M16 15h2M7 6V4h10v2" />
  </Svg>
);

// =====================================================
// Small cells / buttons
// =====================================================
export function ViewButton({ href, label, block = false }) {
  return (
    <Link
      href={href}
      aria-label={label}
      className={`inline-flex items-center justify-center gap-1.5 rounded-[10px] border border-burgundy bg-burgundy px-4 py-2 text-[0.82rem] font-semibold text-white transition-colors duration-200 hover:border-burgundy-dark hover:bg-burgundy-dark ${
        block ? "w-full py-3" : ""
      }`}
    >
      <EyeIcon className="h-4 w-4" />
      View
    </Link>
  );
}

export function SubmittedCell({ iso }) {
  return (
    <span className="flex items-start gap-2 whitespace-nowrap">
      <CalendarIcon className="mt-0.5 h-4 w-4 text-muted" />
      <span>
        <strong className="block text-[0.88rem] font-semibold">
          {formatDate(iso)}
        </strong>
        <small className="block text-[0.78rem] text-muted">
          {formatTime(iso)}
        </small>
      </span>
    </span>
  );
}

// name undefined ho to sirf phone dikhta hai (handler tab)
export function ContactCell({ name, phone }) {
  return (
    <span className="grid gap-1 whitespace-nowrap text-[0.85rem]">
      {name !== undefined && (
        <span className="flex items-center gap-2 font-semibold">
          <UserIcon className="h-4 w-4 text-muted" />
          {name || "—"}
        </span>
      )}
      <span className="flex items-center gap-2 text-muted">
        <PhoneIcon className="h-4 w-4" />
        {phone || "—"}
      </span>
    </span>
  );
}

// =====================================================
// Search box + Filter dropdown
// =====================================================
export function KycToolbar({
  search,
  onSearch,
  status,
  onStatus,
  placeholder,
}) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);

  // bahar click par dropdown band
  useEffect(() => {
    const close = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  return (
    <div className="flex flex-wrap items-center justify-end gap-3">
      <label className="flex w-full max-w-[320px] items-center gap-2.5 rounded-full border border-line bg-white px-4 py-2.5 focus-within:border-burgundy">
        <SearchIcon className="h-5 w-5 text-burgundy" />
        <input
          type="search"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          className="w-full bg-transparent text-[0.88rem] text-black outline-none placeholder:text-muted"
        />
      </label>

      <div className="relative" ref={boxRef}>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-haspopup="listbox"
          aria-expanded={open}
          className="inline-flex items-center gap-2 rounded-[14px] border border-line bg-white px-5 py-2.5 text-[0.9rem] font-semibold text-burgundy hover:bg-beige"
        >
          <FilterIcon className="h-5 w-5" />
          Filter
          {status !== "all" && (
            <span className="h-2 w-2 rounded-full bg-burgundy" />
          )}
        </button>

        {open && (
          <ul
            role="listbox"
            className="absolute right-0 z-10 mt-2 w-44 overflow-hidden rounded-xl border border-line bg-white py-1 shadow-[0_8px_24px_rgba(122,31,43,0.12)]"
          >
            {STATUS_OPTIONS.map(([key, label]) => (
              <li key={key}>
                <button
                  type="button"
                  role="option"
                  aria-selected={status === key}
                  onClick={() => {
                    onStatus(key);
                    setOpen(false);
                  }}
                  className={`block w-full px-4 py-2 text-left text-[0.86rem] hover:bg-beige ${
                    status === key
                      ? "font-semibold text-burgundy"
                      : "text-black"
                  }`}
                >
                  {label}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// =====================================================
// "Showing 1 to 5 of 12 requests" + Previous 1 2 3 Next
// =====================================================
const pageBtn =
  "min-w-10 rounded-[10px] border px-4 py-2 text-[0.88rem] font-semibold transition-colors duration-200";
const navBtn = `${pageBtn} border-line bg-white text-black hover:bg-beige disabled:cursor-not-allowed disabled:bg-[#ececec] disabled:text-muted`;

export function KycPagination({ page, total, onChange }) {
  if (total === 0) return null;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const from = (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, total);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-1">
      <p className="text-[0.88rem] text-muted">
        Showing {from} to {to} of {total} {total === 1 ? "request" : "requests"}
      </p>

      <nav className="flex items-center gap-2" aria-label="Pagination">
        <button
          type="button"
          disabled={page === 1}
          onClick={() => onChange(page - 1)}
          className={navBtn}
        >
          Previous
        </button>

        {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            aria-current={n === page ? "page" : undefined}
            className={`${pageBtn} ${
              n === page
                ? "border-burgundy bg-burgundy text-white"
                : "border-line bg-white text-black hover:bg-beige"
            }`}
          >
            {n}
          </button>
        ))}

        <button
          type="button"
          disabled={page === totalPages}
          onClick={() => onChange(page + 1)}
          className={navBtn}
        >
          Next
        </button>
      </nav>
    </div>
  );
}

// =====================================================
// Search + status filter + pagination ki shared logic
// getSearchFields module-level (stable) function honi chahiye
// =====================================================
export function useKycList(requests, getSearchFields) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);

  // search / filter badalne par page 1 par wapis
  useEffect(() => {
    setPage(1);
  }, [search, status]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return requests.filter((item) => {
      if (status !== "all" && item.kyc_status !== status) return false;
      if (!q) return true;
      return getSearchFields(item).some((v) =>
        String(v || "")
          .toLowerCase()
          .includes(q),
      );
    });
  }, [requests, search, status, getSearchFields]);

  const startIndex = (page - 1) * PAGE_SIZE;
  const pageRows = filtered.slice(startIndex, startIndex + PAGE_SIZE);

  return {
    search,
    setSearch,
    status,
    setStatus,
    page,
    setPage,
    total: filtered.length,
    pageRows,
    startIndex,
  };
}
