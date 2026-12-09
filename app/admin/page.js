import Link from "next/link";
import Panel from "../src/components/admin/Panel";
import StatCard from "../src/components/admin/StatCard";
import OrdersChart from "../src/components/admin/OrdersChart";
import StatusBadge from "../src/components/admin/StatusBadge";
import {
  formatPrice,
  initialOf,
  balanceState,
} from "../src/helper/AdminHelper";

// Dummy data: replace with Laravel API calls later
const orders7 = [
  { day: "Fri", date: "2 Oct", orders: 241 },
  { day: "Sat", date: "3 Oct", orders: 268 },
  { day: "Sun", date: "4 Oct", orders: 255 },
  { day: "Mon", date: "5 Oct", orders: 290 },
  { day: "Tue", date: "6 Oct", orders: 312 },
  { day: "Wed", date: "7 Oct", orders: 349 },
  { day: "Thu", date: "8 Oct", orders: 326 },
];

const lowBalance = [
  {
    id: 1,
    name: "Pindi Chapli Point",
    city: "Rawalpindi",
    balance: 0,
    status: "active",
  },
  {
    id: 2,
    name: "Chatkhara Wraps",
    city: "Faisalabad",
    balance: 0,
    status: "active",
  },
  {
    id: 3,
    name: "Bun Kebab Corner",
    city: "Karachi",
    balance: 320,
    status: "active",
  },
  {
    id: 4,
    name: "Mughlai Mehfil",
    city: "Lahore",
    balance: 480,
    status: "active",
  },
];

const pendingTopups = [
  {
    id: 1,
    name: "Zaiqa Biryani",
    method: "Bank transfer",
    date: "8 Oct",
    amount: 25000,
  },
  {
    id: 2,
    name: "Bun Kebab Corner",
    method: "Bank transfer",
    date: "8 Oct",
    amount: 10000,
  },
  {
    id: 3,
    name: "Pindi Chapli Point",
    method: "Bank transfer",
    date: "7 Oct",
    amount: 15000,
  },
  {
    id: 4,
    name: "Chatkhara Wraps",
    method: "Bank transfer",
    date: "7 Oct",
    amount: 5000,
  },
];

const signups = [
  { id: 1, name: "Tandoori Tales", city: "Lahore", date: "8 Oct" },
  { id: 2, name: "Sajji Stop", city: "Quetta", date: "7 Oct" },
  { id: 3, name: "Roll Express", city: "Karachi", date: "6 Oct" },
];

export default function DashboardPage() {
  return (
    <div className="grid gap-5">
      <section
        className="grid grid-cols-1 gap-3.5 min-[560px]:grid-cols-2 min-[1100px]:grid-cols-4"
        aria-label="Key numbers"
      >
        <StatCard
          label="Restaurants"
          value="48"
          note="41 active, 7 not taking orders"
        />
        <StatCard
          label="Orders today"
          value="326"
          delta={{ text: "7%", dir: "down" }}
          note="vs yesterday"
        />
        <StatCard
          label="Top-ups this month"
          value={formatPrice(186000)}
          note="9 approved, 4 waiting"
        />
        <StatCard
          feature
          label="Fees earned this month"
          value={formatPrice(45420)}
          note="2,271 orders at Rs. 20 each"
        />
      </section>

      <div className="grid gap-5 min-[1100px]:grid-cols-[2fr_1fr]">
        <Panel title="Orders, last 7 days">
          <OrdersChart data={orders7} />
        </Panel>

        <Panel
          title="Low wallet balance"
          action={{ href: "/admin/restaurants", label: "All restaurants" }}
        >
          <ul className="plist">
            {lowBalance.map((r) => (
              <li key={r.id}>
                <span className="avatar" aria-hidden="true">
                  {initialOf(r.name)}
                </span>
                <div className="pl-main">
                  <strong>{r.name}</strong>
                  <small>{r.city}</small>
                </div>
                <div className="pl-end">
                  <span className={`pl-amount ${r.balance > 0 ? "warn" : ""}`}>
                    {formatPrice(r.balance)}
                  </span>
                  <StatusBadge state={balanceState(r)} />
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="grid gap-5 min-[1100px]:grid-cols-[1.4fr_1fr]">
        <Panel
          title="Top-ups waiting for approval"
          action={{ href: "/admin/topups", label: "View all" }}
        >
          <ul className="plist">
            {pendingTopups.map((t) => (
              <li key={t.id}>
                <span className="avatar" aria-hidden="true">
                  {initialOf(t.name)}
                </span>
                <div className="pl-main">
                  <strong>{t.name}</strong>
                  <small>
                    {t.method}, {t.date}
                  </small>
                </div>
                <span className="pl-amount">{formatPrice(t.amount)}</span>
                <Link href="/admin/topups" className="btn btn-sm">
                  Review
                </Link>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel
          title="New sign-up requests"
          action={{ href: "/admin/signups", label: "View all" }}
        >
          <ul className="plist">
            {signups.map((s) => (
              <li key={s.id}>
                <span className="avatar" aria-hidden="true">
                  {initialOf(s.name)}
                </span>
                <div className="pl-main">
                  <strong>{s.name}</strong>
                  <small>
                    {s.city}, applied {s.date}
                  </small>
                </div>
                <Link href="/admin/signups" className="ghost-btn">
                  Review
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
