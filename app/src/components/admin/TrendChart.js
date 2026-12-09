const num = (v) => v.toLocaleString("en-PK");

// Picks a round top value and step for the y-axis (about 4 gridlines)
function niceScale(max) {
  const raw = max / 4;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const norm = raw / mag;
  const step = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10) * mag;
  return { step, top: step * Math.ceil(max / step) };
}

// Single-series bar chart in plain HTML. Hover (or Tab, up to 14 bars) shows the value.
// data = [{ key, label, showLabel, tip, value }]; average draws a dashed line.
export default function TrendChart({ data, average }) {
  const { step, top } = niceScale(Math.max(...data.map((d) => d.value), 1));
  const ticks = [];
  for (let t = 0; t <= top; t += step) ticks.push(t);
  const n = data.length;

  return (
    <div>
      <div className="relative mt-1.5 h-[260px]">
        <div className="absolute top-2.5 right-1 bottom-8 left-11">
          {ticks.map((t) => (
            <div
              key={t}
              className="absolute right-0 left-0 h-0 border-t border-line"
              style={{ bottom: `${(t / top) * 100}%` }}
            >
              <span className="absolute -top-[9px] -left-11 w-9 text-right text-[0.7rem] text-muted">
                {num(t)}
              </span>
            </div>
          ))}
          {average != null && (
            <div
              className="pointer-events-none absolute right-0 left-0 z-[1] h-0 border-t-2 border-dashed border-orange"
              style={{ bottom: `${(average / top) * 100}%` }}
            >
              <span className="absolute bottom-1 left-1.5 rounded-full border border-orange bg-white px-2 py-px text-[0.7rem] font-semibold whitespace-nowrap text-burgundy-dark">
                Average {num(average)}
              </span>
            </div>
          )}
          <div className="absolute inset-0 flex items-end" style={{ gap: n > 14 ? 3 : 6 }}>
            {data.map((d, i) => {
              const pct = (d.value / top) * 100;
              const edge = i < 3 ? "start" : i >= n - 3 ? "end" : "";
              const tipPos =
                edge === "start"
                  ? "left-0"
                  : edge === "end"
                    ? "right-0"
                    : "left-1/2 -translate-x-1/2";
              return (
                <div
                  key={d.key}
                  className="group relative flex h-full flex-1 items-end justify-center rounded-md hover:bg-[rgba(233,180,76,0.14)]"
                  tabIndex={n <= 14 ? 0 : undefined}
                  role="img"
                  aria-label={d.tip}
                >
                  <div
                    className="min-h-0.5 w-[min(34px,70%)] rounded-t-sm bg-burgundy transition-colors duration-150 group-hover:bg-orange group-focus-visible:bg-orange"
                    style={{ height: `${pct}%` }}
                  />
                  <span
                    className={`pointer-events-none absolute z-[3] rounded-[10px] bg-ink px-2.5 py-1.5 text-[0.75rem] whitespace-nowrap text-white opacity-0 transition-opacity duration-[120ms] group-hover:opacity-100 group-focus-visible:opacity-100 ${tipPos}`}
                    style={{ bottom: `calc(${pct}% + 8px)` }}
                  >
                    {d.tip}
                  </span>
                  {d.showLabel && (
                    <span
                      className={`absolute -bottom-[26px] left-1/2 -translate-x-1/2 text-[0.75rem] whitespace-nowrap ${
                        i === n - 1 ? "font-bold text-burgundy" : "text-muted"
                      }`}
                    >
                      {d.label}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}