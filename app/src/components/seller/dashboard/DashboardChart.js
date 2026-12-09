
"use client";

import { useState } from "react";

export default function DashboardChart({
  bars = [],
  labels = [],
  amounts = [],
}) {
  const [selectedIndex, setSelectedIndex] = useState(null);

  const max = Math.max(1, ...bars);

  const visibleIndexes =
    bars.length === 11
      ? [0, 2, 4, 6, 8, 10]
      : bars.length === 30
        ? [0, 5, 10, 15, 20, 25, 29]
        : bars.map((_, i) => i);

  const pts = bars.map((v, i) => {
    const s =
      ((bars[i - 1] ?? v) + v + (bars[i + 1] ?? v)) / 3;

    return `${((i + 0.5) / bars.length) * 100},${100 - (s / max) * 92}`;
  });

  return (
    <div className="lg:col-span-2 lg:col-start-1 lg:row-start-3">

      {/* Chart */}
      <div className="relative h-[170px] border-y border-[color:var(--seller-line)] [border-top-style:dashed] sm:h-[190px] lg:h-[200px]">

        {/* Bars */}
        <div className="absolute inset-0 flex items-end gap-1 px-1">

          {bars.map((v, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setSelectedIndex(i)}
              aria-label={`${labels[i]} sales Rs. ${Number(amounts[i] || 0).toLocaleString()}`}
              aria-pressed={selectedIndex === i}
              className="group relative flex h-full min-w-0 flex-1 cursor-pointer items-end border-0 bg-transparent p-0 outline-none"
            >

              {/* Desktop Hover Tooltip */}
              <div className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-[var(--seller-primary)] px-2.5 py-1.5 text-[11px] font-bold text-white shadow-lg md:group-hover:block md:group-focus:block">
                {labels[i]}
                <br />
                Rs. {Number(amounts[i] || 0).toLocaleString()}
              </div>

              {/* Bar */}
              <div
                className={
                  "w-full rounded-t-[6px] transition-all duration-200 " +
                  (selectedIndex === i
                    ? "bg-[var(--seller-primary)] ring-2 ring-[var(--seller-orange)] ring-offset-1"
                    : i === bars.length - 1
                      ? "bg-[var(--seller-primary)]"
                      : "bg-[#f6dcc9]")
                }
                style={{
                  height: `${Math.max((v / max) * 92, 1)}%`,
                }}
              />

            </button>
          ))}

        </div>

        {/* Sales Line */}
        {bars.length > 1 && (
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <polyline
              points={pts.join(" ")}
              fill="none"
              stroke="#f28c28"
              strokeWidth="2.4"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        )}

      </div>

      {/* Bottom Labels */}
      <div className="mt-2 flex gap-1 px-1 text-[9px] text-[color:var(--seller-muted)] sm:text-[11px]">

        {labels.map((label, i) => (
          <span
            key={i}
            className="min-w-0 flex-1 whitespace-nowrap text-center"
          >
            {visibleIndexes.includes(i) ? label : ""}
          </span>
        ))}

      </div>

      {/* Mobile Selected Bar Details */}
      {selectedIndex !== null && (
        <div className="mt-4 rounded-xl border border-[color:var(--seller-line)] bg-[#FFF8EF] p-3.5 md:hidden">

          <div className="flex items-center justify-between gap-2">

            <div>
              <p className="m-0 text-[11px] font-medium text-[color:var(--seller-muted)]">
                Selected {rangeLabel(labels[selectedIndex])}
              </p>

              <p className="mb-0 mt-1 text-[20px] font-extrabold text-[color:var(--seller-text)]">
                Rs. {Number(amounts[selectedIndex] || 0).toLocaleString()}
              </p>

              <p className="m-0 mt-1 text-[11px] text-[color:var(--seller-muted)]">
                Sales for {labels[selectedIndex]}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setSelectedIndex(null)}
              className="rounded-lg border border-[color:var(--seller-line)] bg-white px-3 py-1.5 text-[11px] font-semibold text-[color:var(--seller-muted)]"
            >
              Close
            </button>

          </div>

        </div>
      )}

    </div>
  );
}

function rangeLabel(label) {
  return label?.match(/am|pm/i) ? "hour" : "day";
}
