// Single-series bar chart in plain HTML. Hover or keyboard focus shows the value.
// data = [{ day: "Fri", date: "2 Oct", orders: 241 }, ...] (last item is today)
export default function OrdersChart({ data }) {
  const max = Math.ceil(Math.max(...data.map((d) => d.orders)) / 100) * 100;
  const ticks = [0, 1, 2, 3, 4].map((i) => (max / 4) * i);

  return (
    <div>
      <div className="relative mt-1.5 h-[260px]">
        <div className="absolute top-2.5 right-1 bottom-8 left-11">
          {ticks.map((t) => (
            <div
              key={t}
              className="absolute right-0 left-0 h-0 border-t border-line"
              style={{ bottom: `${(t / max) * 100}%` }}
            >
              <span className="absolute -top-[9px] -left-11 w-9 text-right text-[0.7rem] text-muted">
                {t}
              </span>
            </div>
          ))}
          <div className="absolute inset-0 flex items-end gap-1.5">
            {data.map((d, i) => {
              const pct = (d.orders / max) * 100;
              const today = i === data.length - 1;
              return (
                <div
                  key={d.date}
                  className="group relative flex h-full flex-1 items-end justify-center rounded-lg hover:bg-[rgba(233,180,76,0.14)]"
                  tabIndex={0}
                  role="img"
                  aria-label={`${d.day} ${d.date}: ${d.orders} orders`}
                >
                  <div
                    className="w-[min(34px,60%)] rounded-t-sm bg-burgundy transition-colors duration-150 group-hover:bg-orange group-focus-visible:bg-orange"
                    style={{ height: `${pct}%` }}
                  />
                  <span
                    className="pointer-events-none absolute left-1/2 z-[2] -translate-x-1/2 rounded-[10px] bg-ink px-2.5 py-1.5 text-[0.75rem] whitespace-nowrap text-white opacity-0 transition-opacity duration-[120ms] group-hover:opacity-100 group-focus-visible:opacity-100"
                    style={{ bottom: `calc(${pct}% + 8px)` }}
                  >
                    {d.date}: <b>{d.orders}</b> orders
                  </span>
                  <span
                    className={`absolute right-0 -bottom-[26px] left-0 text-center text-[0.75rem] ${
                      today ? "font-bold text-burgundy" : "text-muted"
                    }`}
                  >
                    {today ? "Today" : d.day}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <table className="sr-only">
        <caption>Orders in the last 7 days</caption>
        <thead>
          <tr>
            <th>Day</th>
            <th>Orders</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d) => (
            <tr key={d.date}>
              <td>
                {d.day} {d.date}
              </td>
              <td>{d.orders}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}