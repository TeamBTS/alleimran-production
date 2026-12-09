import ReportsView from "../../src/components/admin/ReportsView";

const FEE_PER_ORDER = 20; // dummy: will come from Settings later

// Dummy data: replace with Laravel API calls later.
// Orders per day for the last 30 days, oldest first. The last day is 10 Oct 2026.
const END_DATE = Date.UTC(2026, 9, 10);
const ORDERS = [
  168, 172, 159, 181, 196, 210, 203, 176, 184, 171, 195, 208, 224, 219, 190,
  198, 187, 212, 226, 238, 231, 241, 268, 255, 290, 312, 349, 326, 318, 335,
];

// Approved top-ups. i = which day of the 30 (0 = oldest, 29 = 10 Oct)
const TOPUPS = [
  { i: 1, amount: 30000 },
  { i: 4, amount: 45000 },
  { i: 8, amount: 25000 },
  { i: 11, amount: 40000 },
  { i: 15, amount: 35000 },
  { i: 18, amount: 20000 },
  { i: 20, amount: 16000 },
  { i: 20, amount: 20000 }, // 1 Oct
  { i: 21, amount: 20000 },
  { i: 21, amount: 30000 }, // 2 Oct
  { i: 22, amount: 10000 }, // 3 Oct
  { i: 23, amount: 15000 },
  { i: 23, amount: 25000 }, // 4 Oct
  { i: 24, amount: 30000 }, // 5 Oct
  { i: 25, amount: 20000 }, // 6 Oct
];

// Top 10 restaurants (of all restaurants) with their orders in the last 7 and 30 days
const RESTAURANTS = [
  {
    slug: "lahori-tikka-house",
    name: "Lahori Tikka House",
    city: "Lahore",
    orders7: 141,
    orders30: 538,
  },
  {
    slug: "karachi-kitchen",
    name: "Karachi Kitchen",
    city: "Karachi",
    orders7: 108,
    orders30: 412,
  },
  {
    slug: "desi-dhaba",
    name: "Desi Dhaba",
    city: "Islamabad",
    orders7: 79,
    orders30: 305,
  },
  {
    slug: "zaiqa-biryani",
    name: "Zaiqa Biryani",
    city: "Multan",
    orders7: 58,
    orders30: 221,
  },
  {
    slug: "bun-kebab-corner",
    name: "Bun Kebab Corner",
    city: "Karachi",
    orders7: 50,
    orders30: 187,
  },
  {
    slug: "mughlai-mehfil",
    name: "Mughlai Mehfil",
    city: "Lahore",
    orders7: 44,
    orders30: 167,
  },
  {
    slug: "peshawari-nawab",
    name: "Peshawari Nawab",
    city: "Peshawar",
    orders7: 37,
    orders30: 143,
  },
  {
    slug: "pindi-chapli-point",
    name: "Pindi Chapli Point",
    city: "Rawalpindi",
    orders7: 21,
    orders30: 96,
  },
  {
    slug: "chatkhara-wraps",
    name: "Chatkhara Wraps",
    city: "Faisalabad",
    orders7: 12,
    orders30: 74,
  },
  {
    slug: "pizza-rush",
    name: "Pizza Rush",
    city: "Lahore",
    orders7: 9,
    orders30: 58,
  },
];

// Orders by city. These add up to the daily orders above.
const CITIES = [
  { city: "Lahore", orders7: 570, orders30: 1790 },
  { city: "Karachi", orders7: 530, orders30: 1650 },
  { city: "Islamabad", orders7: 260, orders30: 820 },
  { city: "Multan", orders7: 190, orders30: 610 },
  { city: "Peshawar", orders7: 160, orders30: 520 },
  { city: "Rawalpindi", orders7: 150, orders30: 480 },
  { city: "Faisalabad", orders7: 120, orders30: 392 },
  { city: "Other cities", orders7: 205, orders30: 580, other: true },
];

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const days = ORDERS.map((orders, i) => {
  const d = new Date(END_DATE - (ORDERS.length - 1 - i) * 86400000);
  return {
    iso: d.toISOString().slice(0, 10),
    day: DAYS[d.getUTCDay()],
    date: `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`,
    orders,
  };
});
const topups = TOPUPS.map((t) => ({ iso: days[t.i].iso, amount: t.amount }));

export default function ReportsPage() {
  return (
    <ReportsView
      days={days}
      topups={topups}
      restaurants={RESTAURANTS}
      cities={CITIES}
      fee={FEE_PER_ORDER}
    />
  );
}
