"use client";
import { useMemo, useState } from "react";
import Panel from "./Panel";
import StatCard from "./StatCard";
import TrendChart from "./TrendChart";
import BarList from "./BarList";
import Toast from "./Toast";
import { formatPrice } from "../../helper/AdminHelper";

const PERIODS = [
  { key: 7, label: "Last 7 days" },
  { key: 30, label: "Last 30 days" },
];
const num = (v) => v.toLocaleString("en-PK");
const sum = (list, pick) => list.reduce((s, x) => s + pick(x), 0);

export default function ReportsView({
  days,
  topups,
  restaurants,
  cities,
  fee,
}) {
  const [period, setPeriod] = useState(7);
  const [toast, setToast] = useState("");

  const r = useMemo(() => {
    const slice = days.slice(-period);
    const isos = new Set(slice.map((d) => d.iso));
    const ups = topups.filter((t) => isos.has(t.iso));
    const orders = sum(slice, (d) => d.orders);
    const added = sum(ups, (t) => t.amount);
    const fees = orders * fee;
    const key = period === 7 ? "orders7" : "orders30";

    const upsByDay = {};
    ups.forEach((t) => (upsByDay[t.iso] = (upsByDay[t.iso] ?? 0) + t.amount));

    const named = cities
      .filter((c) => !c.other)
      .sort((a, b) => b[key] - a[key]);
    const other = cities.filter((c) => c.other);

    return {
      slice,
      orders,
      added,
      fees,
      upsByDay,
      topupCount: ups.length,
      average: Math.round(orders / period),
      best: slice.reduce((a, b) => (b.orders > a.orders ? b : a)),
      chart: slice.map((d, i) => ({
        key: d.iso,
        label: period === 7 ? d.day : d.date,
        showLabel: period === 7 || (slice.length - 1 - i) % 5 === 0,
        tip: `${d.day} ${d.date}: ${num(d.orders)} orders`,
        value: d.orders,
      })),
      top: [...restaurants]
        .filter((x) => x[key] > 0)
        .sort((a, b) => b[key] - a[key])
        .map((x) => ({
          id: x.slug,
          name: x.name,
          sub: `${x.city}, ${formatPrice(x[key] * fee)} in fees`,
          value: x[key],
          label: `${num(x[key])} orders`,
          href: `/admin/restaurants/${x.slug}`,
        })),
      cityRows: [...named, ...other].map((c) => ({
        id: c.city,
        name: c.city,
        sub: `${Math.round((c[key] / orders) * 100)}% of orders`,
        value: c[key],
        label: `${num(c[key])} orders`,
      })),
    };
  }, [days, topups, restaurants, cities, fee, period]);

  const net = r.added - r.fees;
  const first = r.slice[0];
  const last = r.slice[r.slice.length - 1];

  // Downloads the daily numbers for the chosen period (works in the browser, no backend needed)
  const download = () => {
    const rows = [["Date", "Orders", "Fees (Rs)", "Top-ups approved (Rs)"]];
    r.slice.forEach((d) =>
      rows.push([d.iso, d.orders, d.orders * fee, r.upsByDay[d.iso] ?? 0]),
    );
    const url = URL.createObjectURL(
      new Blob([rows.map((x) => x.join(",")).join("\n")], {
        type: "text/csv;charset=utf-8",
      }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `all-e-imran-report-last-${period}-days.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setToast("Report downloaded");
  };

    return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex rounded-full border border-line bg-white p-1"
          role="group"
          aria-label="Report period"
        >
          {PERIODS.map((p) => (
            <button
              key={p.key}
              type="button"
              aria-pressed={period === p.key}
              onClick={() => setPeriod(p.key)}
              className={`rounded-full px-4 py-2 text-[0.84rem] font-semibold transition-colors duration-150 ${
                period === p.key ? "bg-burgundy text-white" : "text-muted"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
        <button type="button" className="ghost-btn" onClick={download}>
          Download CSV
        </button>
      </div>
      <p className="-mt-2 text-[0.84rem] text-muted">
        {first.date} to {last.date}, all restaurants
      </p>

      <section
        className="grid grid-cols-1 gap-3.5 min-[560px]:grid-cols-2 min-[1100px]:grid-cols-4"
        aria-label="Key numbers"
      >
        <StatCard
          label="Orders"
          value={num(r.orders)}
          note={`${num(r.average)} a day on average`}
        />
        <StatCard
          feature
          label="Fees earned"
          value={formatPrice(r.fees)}
          note={`${formatPrice(fee)} per order`}
        />
        <StatCard
          label="Top-ups approved"
          value={formatPrice(r.added)}
          note={`${r.topupCount} ${r.topupCount === 1 ? "top-up" : "top-ups"}`}
        />
        <StatCard
          label="Busiest day"
          value={`${r.best.day} ${r.best.date}`}
          note={`${num(r.best.orders)} orders`}
        />
      </section>

      <Panel title="Orders per day">
        <TrendChart data={r.chart} average={r.average} />
      </Panel>

      <div className="grid gap-5 min-[1100px]:grid-cols-[1.3fr_1fr] min-[1100px]:items-start">
        <Panel title="Top restaurants by orders">
          <BarList items={r.top} />
        </Panel>

        <div className="grid min-w-0 content-start gap-5">
          <Panel title="Orders by city">
            <BarList items={r.cityRows} />
          </Panel>

          <Panel title="Money in and out">
            <dl className="grid gap-3 text-[0.9rem]">
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Top-ups approved</dt>
                <dd className="font-semibold whitespace-nowrap">
                  + {formatPrice(r.added)}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Fees taken from wallets</dt>
                <dd className="font-semibold whitespace-nowrap">
                  − {formatPrice(r.fees)}
                </dd>
              </div>
              <div className="flex justify-between gap-3 border-t border-line pt-3">
                <dt className="font-bold text-ink">Change in wallet balances</dt>
                <dd className="font-display text-[1.4rem] font-normal whitespace-nowrap text-burgundy-dark">
                  {net >= 0 ? "+" : "−"} {formatPrice(Math.abs(net))}
                </dd>
              </div>
            </dl>
            <p className="mt-3 text-[0.78rem] leading-[1.45] text-muted">
              {net >= 0
                ? "Restaurants added more credit than they used, so they hold more prepaid balance than before."
                : "Restaurants used more credit than they added, so their prepaid balance went down."}
            </p>
          </Panel>
        </div>
      </div>

      <Toast message={toast} onDone={() => setToast("")} />
    </div>
  );
}
