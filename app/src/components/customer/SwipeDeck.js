"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import SwipeCard from "./SwipeCard";
import { useBasket } from "../../helper/CustomerHelper";

const THRESHOLD = 110; // px to drag before the swipe counts

export default function SwipeDeck({
  slug,
  table,
  restaurantName,
  deals,
  onClose,
}) {
  const { add } = useBasket(slug);
  const [index, setIndex] = useState(0);
  const [added, setAdded] = useState(0);
  const [x, setX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [leaving, setLeaving] = useState(null); // "left" | "right"
  const startX = useRef(0);
  const done = index >= deals.length;
  const q = table ? `?table=${table}` : "";

  const decide = (dir) => {
    if (leaving || done) return;
    setDragging(false);
    setLeaving(dir);
    setTimeout(() => {
      if (dir === "right") {
        add(deals[index]);
        setAdded((n) => n + 1);
      }
      setIndex((i) => i + 1);
      setLeaving(null);
      setX(0);
    }, 260);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose(added);
      if (e.key === "ArrowLeft") decide("left");
      if (e.key === "ArrowRight") decide("right");
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  });

  const onDown = (e) => {
    if (leaving) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    startX.current = e.clientX;
    setDragging(true);
  };
  const onMove = (e) => dragging && setX(e.clientX - startX.current);
  const onUp = () => {
    if (!dragging) return;
    setDragging(false);
    if (Math.abs(x) > THRESHOLD) decide(x > 0 ? "right" : "left");
    else setX(0);
  };

  const tx = leaving ? (leaving === "right" ? 700 : -700) : x;
  const strength = Math.min(Math.abs(tx) / THRESHOLD, 1);

  return (
    <div
      className="fixed inset-0 z-90 grid animate-fade place-items-center overflow-hidden bg-burgundy-dark/74 px-4 pt-[calc(48px+env(safe-area-inset-top))] pb-[calc(24px+env(safe-area-inset-bottom))] text-white backdrop-blur-[7px]"
      role="dialog"
      aria-modal="true"
      aria-label="Order your favourites again"
    >
      <button
        className="absolute top-[calc(14px+env(safe-area-inset-top))] right-4 h-11 w-11 rounded-full border border-white/45 bg-white/16 text-[1.6rem] leading-none text-white hover:bg-white/28"
        onClick={() => onClose(added)}
        aria-label="Close and see all deals"
      >
        ×
      </button>

      {done ? (
        <section className="grid max-w-[340px] justify-items-center gap-3 text-center">
          <div className="mb-2 aspect-square w-[200px] overflow-hidden rounded-full border-[6px] border-golden shadow-[0_12px_30px_rgba(0,0,0,0.35)]">
            <img src={deals[0].image} alt="" />
          </div>
          <h2 className="font-display text-[2rem] font-normal">
            {added > 0
              ? `${added} ${added === 1 ? "deal" : "deals"} added!`
              : "No deals added"}
          </h2>
          <p className="mb-2 text-[0.92rem] opacity-90">
            {added > 0
              ? "Your favourites are waiting in the basket."
              : "You can always pick from today's deals."}
          </p>
          {added > 0 && (
            <Link
              href={`/r/${slug}/basket${q}`}
              className="btn btn-orange"
              onClick={() => onClose(0)}
            >
              View basket
            </Link>
          )}
          <button
            className={
              added > 0
                ? "text-[0.9rem] font-semibold text-white underline"
                : "btn btn-orange"
            }
            onClick={() => onClose(added)}
          >
            Browse all deals
          </button>
        </section>
      ) : (
        <div className="flex w-full flex-col items-center gap-[22px]">
          <div className="text-center">
            <p className="text-[0.72rem] font-bold tracking-[0.12em] text-golden uppercase">
              Welcome back
            </p>
            <h2 className="mt-0.5 font-display text-[1.9rem] leading-[1.1] font-normal">
              {restaurantName}
            </h2>
            <p className="mt-2 text-[0.85rem] opacity-92">
              Ordered before? Swipe right to reorder, left to skip.
            </p>
            <p className="mt-1 text-[0.78rem] font-bold text-golden">
              {index + 1} / {deals.length}
            </p>
          </div>
          <div className="relative aspect-[3/4] h-[min(400px,50vh)] max-w-full">
            {deals.slice(index, index + 2).map((deal, i) =>
              i === 0 ? (
                <SwipeCard
                  key={deal.id}
                  deal={deal}
                  className="top"
                  yes={tx > 0 ? strength : 0}
                  no={tx < 0 ? strength : 0}
                  style={{
                    transform: `translateX(${tx}px) rotate(${tx / 20}deg)`,
                    transition: dragging ? "none" : undefined,
                  }}
                  onPointerDown={onDown}
                  onPointerMove={onMove}
                  onPointerUp={onUp}
                  onPointerCancel={onUp}
                />
              ) : (
                <SwipeCard key={deal.id} deal={deal} className="behind" />
              ),
            )}
          </div>
        </div>
      )}
    </div>
  );
}
