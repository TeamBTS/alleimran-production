"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import Panel from "../../../src/components/admin/Panel";
import StatCard from "../../../src/components/admin/StatCard";
import RequestBadge from "../../../src/components/admin/RequestBadge";
import RestaurantHeader from "../../../src/components/admin/RestaurantHeader";
import QrGrid from "../../../src/components/admin/QrGrid";
import {
  formatPrice,
  LOW_BALANCE_LIMIT,
} from "../../../src/helper/AdminHelper";
import { useContext, useEffect, useState } from "react";
import axios from "axios";
import AppContext from "../../../appcontext/AppContext";

const TAG = {
  base: "inline-block rounded-full border px-2.5 py-1 text-[0.7rem] font-bold whitespace-nowrap",
  live: "border-burgundy bg-white text-burgundy",
  hidden: "border-transparent bg-[#efe9e2] text-[#5f5650]",
};

const NOTE =
  "mb-3.5 rounded-[14px] border border-golden bg-[#fdf1d4] px-3.5 py-2.5 text-[0.84rem] leading-[1.45]";

const SITE_URL = "http://localhost:3000"; // dummy: put your real domain here, the QR codes point to it

// MySQL se 0/1 kabhi "0"/"1" string ban kar aata hai, aur "0" JS me true hota hai
const on = (v) => Number(v) === 1;

// Order ka waqt: "5 Nov, 4:48 AM"
const formatOrderTime = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
};

// Status ka pehla harf bara: "pending" -> "Pending"
const capitalize = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : "");

export default function RestaurantDetailPage() {
  const { slug } = useParams();

  const { baseUrl, baseUrlForFile, adminToken } = useContext(AppContext);
  const [r, setR] = useState(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [deals, setDeals] = useState([]);
  const [orders, setOrders] = useState([]);
  const [topups, setTopups] = useState([]);

  useEffect(() => {
    if (!adminToken) return;
    getResDetails();
  }, [adminToken, slug]);

  const getResDetails = () => {
    setLoading(true);
    setFailed(false);

    axios
      .get(`${baseUrl}/admin/restaurant/singleResDetails`, {
        headers: { Authorization: `Bearer ${adminToken}` },
        params: { slug: slug },
      })
      .then((response) => {
        console.log(response.data);
        const res = response.data.resDetails || null;
        setR(response.data.resDetails);
        setDeals(res?.amdeals ?? []);
        setOrders(res?.amorder ?? []);
        setTopups(res?.amseller?.amtopups ?? []);
      })
      .catch((error) => {
        console.log(error);
        setFailed(true);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  // 1. API ka jawab aane tak
  if (loading)
    return (
      <div className="grid gap-5">
        <p className={NOTE} role="status">
          Loading restaurant details...
        </p>
      </div>
    );

  // 2. Request fail hui (server band, network, 500...)
  if (failed)
    return (
      <div className="grid gap-5">
        <p className={NOTE} role="alert">
          Something went wrong while loading this restaurant. Please try again.
        </p>
        <button type="button" className="btn" onClick={getResDetails}>
          Try again
        </button>
      </div>
    );

  // 3. Backend ne null diya: is slug ka koi restaurant registered nahi
  if (!r)
    return (
      <div className="grid gap-5">
        <p className={NOTE} role="alert">
          No restaurant is registered with the name "{slug}". It may have been
          removed, or the link is not correct.
        </p>
        <Link href="/admin/restaurants" className="btn">
          Back to restaurants
        </Link>
      </div>
    );

  // Backend ke fields
  const seller = r.amseller; // jo relation API bhejti hai
  const balance = Number(r.currentBalance) || 0;
  const commission = Number(r.commission) || 0; // admin ne jo percent set kiya
  const status = on(r.is_suspended) ? "suspended" : "active";

  // Fees = orders ke total ka commission %
  const ordersTotal = orders.reduce(
    (sum, o) => sum + (Number(o.total_amount) || 0),
    0,
  );
  const feesPaid = Math.round(ordersTotal * commission) / 100;

  // RestaurantHeader abhi purane naam (name, city, owner...) mangta hai
  const header = {
    slug: r.slug,
    name: r.restaurant_name,
    city: seller?.address || "",
    owner: seller?.name || "",
    phone: r.phoneNo || seller?.phoneNo || "",
    email: seller?.email || "",
    joined: r.created_at?.slice(0, 10) || "",
    commission,
    balance,
    orders: orders.length,
    tables: (r.amqrcode ?? []).length,
    status,
  };

  const canOperate = status === "active" && balance > 0;
  const live = deals.filter((d) => d.is_active && canOperate).length;
  const walletNote =
    status === "suspended"
      ? "Suspended by you"
      : balance <= 0
        ? "Empty, cannot take orders"
        : balance < LOW_BALANCE_LIMIT
          ? `Low, under ${formatPrice(LOW_BALANCE_LIMIT)}`
          : "Enough to keep taking orders";

  return (
    <div className="grid gap-5">
      <RestaurantHeader restaurant={header} />

      <section
        className="grid grid-cols-1 gap-3.5 min-[560px]:grid-cols-2 min-[1100px]:grid-cols-4"
        aria-label="Key numbers"
      >
        <StatCard
          feature
          label="Wallet balance"
          value={formatPrice(balance)}
          note={walletNote}
        />
        <StatCard
          label="Orders this month"
          value={String(orders.length)}
          note="All tables"
        />
        <StatCard
          label="Fees paid this month"
          value={formatPrice(feesPaid)}
          note={`${commission}% of order total`}
        />
        <StatCard
          label="Deals live now"
          value={`${live} of ${deals.length}`}
          note="The restaurant manages its own deals"
        />
      </section>

      <Panel title="Deals">
        {!canOperate && (
          <p className={NOTE}>
            {status === "suspended"
              ? "All deals are hidden from customers because this restaurant is suspended."
              : "All deals are hidden from customers because the wallet is empty."}
          </p>
        )}
        <ul className="grid list-none grid-cols-[repeat(auto-fill,minmax(190px,1fr))] gap-3.5">
          {deals.map((d) => {
            const shown = d.is_active && canOperate;
            return (
              <li
                key={d.id}
                className="overflow-hidden rounded-2xl border border-line bg-white"
              >
                <div
                  className={`relative aspect-[16/10] ${
                    shown ? "" : "[&_img]:opacity-60 [&_img]:grayscale"
                  }`}
                >
                  <img
                    src={`${baseUrlForFile}/${d.image}`}
                    alt={d.name}
                    loading="lazy"
                    className="size-full object-cover"
                  />
                  <span
                    className={`absolute top-2.5 left-2.5 ${TAG.base} ${
                      shown ? TAG.live : TAG.hidden
                    }`}
                  >
                    {shown ? "Live" : "Hidden"}
                  </span>
                </div>
                <div className="px-3.5 py-3">
                  <h3 className="font-display text-[1.1rem] font-normal text-burgundy-dark">
                    {d.name}
                  </h3>
                  <p className="mt-1 flex items-baseline gap-2">
                    <strong className="text-[0.95rem] text-burgundy">
                      {formatPrice(d.price)}
                    </strong>
                    <s className="text-[0.75rem] text-muted">
                      {formatPrice(d.original)}
                    </s>
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </Panel>

      <div className="grid gap-5 min-[1100px]:grid-cols-[1.4fr_1fr]">
        <Panel title="Recent orders">
          <ul className="plist">
            {orders.map((o) => (
              <li key={o.id}>
                <div className="pl-main">
                  <strong>
                    Order #{o.id}, Table QR #{o.amqrcode_id}
                  </strong>
                  <small>
                    {o.ampicks?.length || 0} items,{" "}
                    {formatOrderTime(o.created_at)}
                  </small>
                </div>

                <div className="pl-end">
                  <span className="pl-amount">
                    {formatPrice(o.total_amount)}
                  </span>
                  <span className={`${TAG.base} ${TAG.live}`}>
                    {capitalize(o.status)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel
          title="Top-ups"
          action={{ href: "/admin/topups", label: "All top-ups" }}
        >
          <ul className="plist">
            {topups.map((t) => (
              <li key={t.id}>
                <div className="pl-main">
                  <strong>{formatPrice(t.amount)}</strong>
                  <small>{t.created_at.slice(0, 10)}, bank transfer</small>
                </div>
                <RequestBadge state={t.status} />
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel title="Table QR codes">
        <QrGrid slug={r.slug} tables={r.amqrcode ?? []} siteUrl={SITE_URL} />
      </Panel>
    </div>
  );
}
