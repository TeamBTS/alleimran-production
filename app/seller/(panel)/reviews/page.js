"use client";

import { useState, useEffect, useContext } from "react";
import axios from "axios";

import AppContext from "../../../appcontext/AppContext";

import { LuArrowUpDown, LuSearch, LuStar } from "react-icons/lu";

import RatingSummary from "../../../src/components/seller/reviews/RatingSummary";
import RatingBreakdown from "../../../src/components/seller/reviews/RatingBreakdown";
import ReviewCard from "../../../src/components/seller/reviews/ReviewCard";

const STAR_FILTERS = [0, 5, 4, 3, 2, 1].map((n) => [
  n,
  n === 0 ? "All Reviews" : `${n} Stars`,
]);

export default function SellerReviews() {
  const { baseUrl, sellerToken } = useContext(AppContext);

  const [reviews, setReviews] = useState([]);
  const [ratingSplit, setRatingSplit] = useState([0, 0, 0, 0, 0]);

  const [avg, setAvg] = useState("0.0");
  const [total, setTotal] = useState(0);
  const [positive, setPositive] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [star, setStar] = useState(0);
  const [q, setQ] = useState("");
  const [newest, setNewest] = useState(true);
  const [days, setDays] = useState("30");

  // Fetch Seller Reviews
  const fetchReviews = async () => {
    try {
      if (!sellerToken || !baseUrl) {
        setError("Seller authentication token not found.");
        setLoading(false);
        return;
      }

      const res = await axios.get(`${baseUrl}/seller/reviews/viewReviews`, {
        headers: {
          Authorization: `Bearer ${sellerToken}`,
          Accept: "application/json",
        },
      });

      if (res.data.success) {
        setReviews(res.data.reviews || []);
        setRatingSplit(res.data.rating_split || [0, 0, 0, 0, 0]);

        setAvg(Number(res.data.average || 0).toFixed(1));
        setTotal(res.data.total || 0);
        setPositive(res.data.positive || 0);
      }
    } catch (error) {
      console.error(
        "Reviews Fetch Error:",
        error.response?.data || error.message,
      );

      setError(
        error.response?.data?.message ||
          "Unable to load reviews. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (baseUrl && sellerToken) {
      fetchReviews();
    }
  }, [baseUrl, sellerToken]);

  // Search, Rating Filter and Sorting
  const shown = reviews
    .filter((r) => {
      const matchesStar = star === 0 || Number(r.stars) === star;

      const searchText = [
        r.email || "",
        r.text || "",
        r.items || "",
        r.order || "",
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchText.includes(q.trim().toLowerCase());

      return matchesStar && matchesSearch;
    })
    .sort((a, b) => (newest ? a.mins - b.mins : b.mins - a.mins));

  return (
    <div className="space-y-5 pb-8">
      {/* Hero Banner */}
      <section className="relative isolate flex min-h-[180px] items-center overflow-hidden rounded-[22px] bg-[#741626] px-5 py-7 text-white shadow-sm sm:min-h-[210px] sm:px-8 lg:min-h-[225px] lg:px-10">
        <img
          src="/images/banner_image.png"
          alt="Customer Reviews"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-[#681020] via-[#681020]/90 to-[#681020]/20" />

        <div className="relative z-10 max-w-[470px]">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[.2em] text-[#f2c66d] sm:text-xs">
            Your guests, their feedback
          </p>

          <h1 className="m-0 text-[27px] font-extrabold leading-tight sm:text-[36px] lg:text-[42px]">
            Customer <span className="text-[#f2bd4f]">Reviews</span>
          </h1>

          <p className="mb-0 mt-2 text-[13px] text-white/90 sm:text-[15px]">
            Real feedback. Better service.
          </p>

          <div className="mt-4 flex items-center gap-1 text-[#f5bd42]">
            {[1, 2, 3, 4, 5].map((item) => (
              <LuStar key={item} size={19} fill="currentColor" />
            ))}
          </div>
        </div>
      </section>

      {/* Loading */}
      {loading ? (
        <div className="rounded-[20px] border border-[color:var(--seller-line)] bg-white px-5 py-14 text-center">
          <p className="m-0 text-sm font-semibold text-[color:var(--seller-muted)]">
            Loading reviews...
          </p>
        </div>
      ) : error ? (
        <div className="rounded-[20px] border border-red-200 bg-white px-5 py-10 text-center">
          <p className="m-0 text-sm font-semibold text-red-600">{error}</p>

          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setError("");
              fetchReviews();
            }}
            className="mt-4 rounded-xl bg-[#781b2a] px-5 py-2.5 text-xs font-bold text-white"
          >
            Try Again
          </button>
        </div>
      ) : (
        <>
          {/* Summary Cards */}
          <RatingSummary avg={avg} total={total} positive={positive} />

          {/* Rating Overview */}
          <RatingBreakdown
            split={ratingSplit}
            total={total}
            days={days}
            onDaysChange={setDays}
          />

          {/* Reviews Heading + Search + Sorting */}
          <section className="space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="m-0 text-[19px] font-extrabold text-[color:var(--seller-text)] sm:text-[21px]">
                  Customer Feedback
                </h2>

                <p className="mb-0 mt-1 text-xs text-[color:var(--seller-muted)]">
                  {shown.length} reviews shown
                </p>
              </div>

              <div className="flex flex-col gap-2 min-[420px]:flex-row">
                {/* Search */}
                <div className="flex h-10 min-w-0 items-center gap-2 rounded-xl border border-[color:var(--seller-line)] bg-white px-3 sm:w-[220px]">
                  <LuSearch
                    size={16}
                    className="shrink-0 text-[color:var(--seller-muted)]"
                  />

                  <input
                    type="text"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Search reviews..."
                    className="w-full min-w-0 border-0 bg-transparent text-xs outline-none placeholder:text-[color:var(--seller-muted)]"
                  />
                </div>

                {/* Sorting */}
                <button
                  type="button"
                  onClick={() => setNewest(!newest)}
                  className="flex h-10 items-center justify-center gap-2 rounded-xl border border-[color:var(--seller-line)] bg-white px-3 text-xs font-semibold text-[color:var(--seller-text)] transition hover:border-[color:var(--seller-primary)]"
                >
                  <LuArrowUpDown size={15} />
                  {newest ? "Newest first" : "Oldest first"}
                </button>
              </div>
            </div>

            {/* Rating Filters */}
            <div className="flex gap-2 overflow-x-auto pb-2">
              {STAR_FILTERS.map(([value, label]) => {
                const active = star === value;

                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setStar(value)}
                    className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                      active
                        ? "border-[#781b2a] bg-[#781b2a] text-white shadow-sm"
                        : "border-[#eadbd2] bg-white text-[color:var(--seller-text)] hover:border-[#781b2a] hover:text-[#781b2a]"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Review Cards */}
          <section className="space-y-3">
            {shown.length === 0 ? (
              <div className="rounded-[20px] border border-[color:var(--seller-line)] bg-white px-5 py-12 text-center">
                <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-[#f8ece8] text-[#781b2a]">
                  <LuSearch size={21} />
                </div>

                <h3 className="m-0 text-base font-bold">
                  {reviews.length === 0 ? "No reviews yet" : "No reviews found"}
                </h3>

                <p className="mb-0 mt-1 text-sm text-[color:var(--seller-muted)]">
                  {reviews.length === 0
                    ? "Customer reviews will appear here once submitted."
                    : "Try changing your search or rating filter."}
                </p>
              </div>
            ) : (
              shown.map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))
            )}
          </section>
        </>
      )}
    </div>
  );
}
