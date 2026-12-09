// Dummy data for now. Replace with API calls later.
export const BRAND = { name: "Dastarkhwan", tagline: "Restaurant Partner" };
export const RESTAURANT = { name: "Saffron Kitchen", area: "Gulberg, Lahore" };
export const SELLER = {
  name: "Ayesha Khan",
  initials: "AK",
  role: "Restaurant owner",
};
export const NEW_ORDERS_COUNT = 0;

export const fmt = (n) => "Rs. " + n.toLocaleString("en-US");

// Desktop sidebar
export const NAV_ITEMS = [
  {
    key: "dashboard",
    label: "Dashboard",
    href: "/seller/dashboard",
    icon: "dashboard",
  },
   {
    key: "profile",
    label: "Restaurant Profile",
    href: "/seller/restaurant-profile",
    icon: "profile",
  },
    { key: "topup", label: "Top up", href: "/seller/topup", icon: "topup" },

     {
    key: "tables",
    label: "Tables & QR",
    href: "/seller/tables",
    icon: "tables",
  },
    { key: "deals", label: "Deals", href: "/seller/deals", icon: "deals" },

  {
    key: "orders",
    label: "Orders",
    href: "/seller/orders",
    icon: "orders",
    badge: NEW_ORDERS_COUNT,
  },
 
  {
    key: "reviews",
    label: "Reviews",
    href: "/seller/reviews",
    icon: "reviews",
  },
 
  {
    key: "settings",
    label: "Settings",
    href: "/seller/settings",
    icon: "settings",
  },
];

// Mobile bottom tabs (+ "More")

// Mobile bottom tabs
export const TAB_ITEMS = [
  {
    key: "dashboard",
    label: "Dashboard",
    href: "/seller/dashboard",
    match: "/seller/dashboard",
    icon: "dashboard",
  },
  {
    key: "orders",
    label: "Orders",
    href: "/seller/orders",
    match: "/seller/orders",
    icon: "orders",
    badge: NEW_ORDERS_COUNT,
  },
  {
    key: "tables",
    label: "Tables & QR",
    href: "/seller/tables",
    match: "/seller/tables",
    icon: "tables",
  },
];

// Options shown on the More page
export const MORE_ITEMS = [
  {
    key: "deals",
    label: "Deals",
    sub: "Manage your restaurant deals",
    href: "/seller/deals",
    icon: "deals",
  },
  {
    key: "reviews",
    label: "Reviews",
    sub: "What guests are saying",
    href: "/seller/reviews",
    icon: "reviews",
  },
  {
    key: "topup",
    label: "Top Up",
    sub: "Manage your wallet balance",
    href: "/seller/topup",
    icon: "topup",
  },
  {
    key: "profile",
    label: "Restaurant Profile",
    sub: "Logo, cover and contact details",
    href: "/seller/restaurant-profile",
    icon: "profile",
  },
  {
    key: "settings",
    label: "Settings",
    sub: "Manage your account and password",
    href: "/seller/settings",
    icon: "settings",
  },
];

export const PAGE_TITLES = {
  "/seller/dashboard": "Dashboard",
  "/seller/orders": "Orders",
  "/seller/deals": "Deals",
  "/seller/tables": "Tables & QR",
  "/seller/reviews": "Reviews",
  "/seller/restaurant-profile": "Restaurant Profile",
  "/seller/more": "More Options",
  "/seller/settings": "Settings",
  "/seller/topup": "Top up",
  "/seller/verification": "Verification",
};

// ---- Dashboard data ----
export const ORDERS = [
  {
    id: "DS-2841",
    name: "Hira M.",
    items: "Chicken karahi · 2 items",
    total: 2450,
    status: "new",
    ago: "2 min ago",
  },
  {
    id: "DS-2840",
    name: "Usman R.",
    items: "Beef biryani · 3 items",
    total: 1780,
    status: "new",
    ago: "6 min ago",
  },
  {
    id: "DS-2839",
    name: "Sana A.",
    items: "Seekh kebab · 2 items",
    total: 1250,
    status: "preparing",
    ago: "11 min ago",
  },
];

export const SALES = {
  today: {
    total: "Rs. 84,650",
    delta: "12.8%",
    vs: "vs yesterday",
    cmp: "Compared with the previous day",
    labels: ["9am", "11am", "1pm", "3pm", "5pm", "7pm"],
    bars: [30, 42, 33, 58, 54, 76, 68, 88, 78, 94, 86, 100],
  },
  week: {
    total: "Rs. 512,400",
    delta: "8.4%",
    vs: "vs last week",
    cmp: "Compared with the previous 7 days",
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    bars: [62, 70, 58, 84, 90, 100, 76],
  },
  month: {
    total: "Rs. 2,148,900",
    delta: "15.2%",
    vs: "vs last month",
    cmp: "Compared with the previous 30 days",
    labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
    bars: [48, 60, 55, 72, 66, 84, 78, 100],
  },
};

export const ACTIVITY = [
  {
    icon: "done",
    title: "Order DS-2838 completed",
    sub: "Delivered to Ali Haider",
    time: "12:42 pm",
    href: "/seller/orders",
  },
  {
    icon: "star",
    title: "New 5-star review",
    sub: "“The karahi was excellent!”",
    time: "12:18 pm",
    href: "/seller/reviews",
  },
  {
    icon: "bag",
    title: "Order DS-2837 received",
    sub: "Rs. 3,200 · Dine-in",
    time: "11:56 am",
    href: "/seller/orders",
  },
];

// ---- Orders page ----
export const ORDER_STEPS = ["Pending", "Preparing", "Served"];
export const ORDER_NEXT = [
  "Confirm order",
  "Start preparing",

  "Mark as served",
];
export const ORDER_LIST = [
  {
    id: 1025,
    table: "04",
    step: 0,
    mins: 2,
    total: 2299,
    items: [
      { name: "Family Deal", qty: 1, type: "Combo" },
      { name: "Cold Drink", qty: 2, type: "Beverage" },
    ],
  },
  {
    id: 1024,
    table: "08",
    step: 2,
    mins: 9,
    total: 1850,
    items: [
      { name: "Chicken Karahi", qty: 1, type: "Main" },
      { name: "Naan", qty: 3, type: "Bread" },
    ],
  },
  {
    id: 1023,
    table: "02",
    step: 3,
    mins: 16,
    total: 1240,
    items: [
      { name: "Zinger Burger", qty: 2, type: "Burger" },
      { name: "Fries", qty: 1, type: "Side" },
    ],
  },
  {
    id: 1022,
    table: "01",
    step: 4,
    mins: 31,
    total: 2100,
    items: [{ name: "Chicken Biryani", qty: 3, type: "Main" }],
  },
  {
    id: 1021,
    table: "05",
    step: 5,
    mins: 48,
    total: 960,
    items: [
      { name: "Brownie", qty: 2, type: "Dessert" },
      { name: "Cold Drink", qty: 2, type: "Beverage" },
    ],
  },
];

// ---- Menu pages ----
// export const CATEGORIES = [
//   {
//     id: 1,
//     name: "Burgers",
//     desc: "Grilled, stacked and made to order",
//     count: 8,
//     active: true,
//     icon: "utensils",
//   },
//   {
//     id: 2,
//     name: "Desi Food",
//     desc: "Comforting favourites from the heart of Lahore",
//     count: 12,
//     active: true,
//     icon: "utensils",
//   },
//   {
//     id: 3,
//     name: "BBQ",
//     desc: "Smoky, charcoal-grilled specials",
//     count: 6,
//     active: true,
//     icon: "flame",
//   },
//   {
//     id: 4,
//     name: "Chinese",
//     desc: "Wok-tossed classics and house noodles",
//     count: 7,
//     active: true,
//     icon: "leaf",
//   },
//   {
//     id: 5,
//     name: "Desserts",
//     desc: "A little something sweet to finish",
//     count: 5,
//     active: true,
//     icon: "cake",
//   },
//   {
//     id: 6,
//     name: "Drinks",
//     desc: "Chilled and freshly poured",
//     count: 9,
//     active: true,
//     icon: "coffee",
//   },
// ];
// export const PRODUCTS = [
//   {
//     id: 1,
//     name: "Chicken Biryani",
//     cat: "Desi Food",
//     price: 650,
//     desc: "Fragrant basmati rice, slow-cooked chicken and house masala.",
//     on: true,
//   },
//   {
//     id: 2,
//     name: "Zinger Burger",
//     cat: "Burgers",
//     price: 780,
//     desc: "Crispy chicken, house slaw and pepper mayo.",
//     on: true,
//   },
//   {
//     id: 3,
//     name: "Brownie",
//     cat: "Desserts",
//     price: 320,
//     desc: "Warm chocolate brownie with a soft, fudgy centre.",
//     on: true,
//   },
//   {
//     id: 4,
//     name: "Cold Drink",
//     cat: "Drinks",
//     price: 120,
//     desc: "Chilled 345 ml bottle.",
//     on: false,
//   },
//   {
//     id: 5,
//     name: "Chicken Karahi",
//     cat: "Desi Food",
//     price: 1450,
//     desc: "Tomato-rich karahi with ginger, green chilli and fresh coriander.",
//     on: true,
//   },
// ];

// ---- Deals ----
export const DEALS = [
  {
    id: 1,
    name: "Family Deal",
    desc: "2 burgers + 2 drinks + fries",
    tag: "Family meal",
    when: "Ongoing",
    price: 1999,
    was: 2500,
    orders: 48,
    on: true,
    popular: true,
  },
  {
    id: 2,
    name: "Lunch Break Combo",
    desc: "Chicken club sandwich + lemonade",
    tag: "Lunch",
    when: "Ends 18 Oct",
    price: 1190,
    was: 1450,
    orders: 31,
    on: true,
  },
  {
    id: 3,
    name: "Weekend Platter",
    desc: "Mixed grill platter for two",
    tag: "Sharing",
    when: "Paused",
    price: 2790,
    was: 3200,
    orders: 76,
    on: false,
  },
];

// ---- Tables & QR ----
export const RESTAURANT_SLUG = "saffron-kitchen";
export const TABLES = [
  { id: 1, seats: 2, order: null },
  { id: 2, seats: 4, order: null },
  { id: 3, seats: 4, order: null },
  {
    id: 4,
    seats: 6,
    order: { mins: 12, text: "Chicken karahi · 2 items", total: 2450 },
  },
];

// ---- Profile & account ----
export const PROFILE = {
  name: "Saffron Kitchen",
  desc: "A little taste of home, made fresh every day. We bring Lahore’s favourite comfort dishes to your table with fragrant spices, slow-cooked classics, and warm hospitality.",
  phone: "+92 42 3576 1842",
  email: "hello@saffronkitchen.pk",
  street: "24-C, Main Boulevard",
  area: "Gulberg III",
  city: "Lahore",
  postal: "54660",
};
export const ACCOUNT = {
  name: "Ayesha Khan",
  email: "ayesha.khan@example.com",
  mobile: "+92 300 482 7615",
  role: "Restaurant owner",
};

// ---- Top up / wallet ----
export const MIN_TOPUP = 5000;
export const START_BALANCE = 320;
export const PARTNER_BANK = {
  title: "Dastarkhwan Merchant Wallet",
  number: "0184 42 090 311",
};
export const stamp = () =>
  new Date().toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
// Same shape as the admin top-up requests (status: pending | approved | rejected)
export const TOPUP_HISTORY = [
  {
    id: 2,
    amount: 5000,
    method: "Bank transfer",
    txn: "TRX-84090112",
    requested: "8 Oct, 9:15 am",
    decided: "8 Oct",
    status: "rejected",
    reason: "Receipt is unclear, please upload it again.",
  },
  {
    id: 1,
    amount: 10000,
    method: "Bank transfer",
    txn: "TRX-82601287",
    requested: "3 Oct, 5:50 pm",
    decided: "3 Oct",
    status: "approved",
  },
];

// ---- KYC / verification ----
export const KYC_MAX_MB = 10;
export const KYC_ALLOWED = ["pdf"]; // add "jpg", "jpeg", "png" here to also accept photos
export const KYC_DOCS = [
  "Owner’s CNIC (front & back)",
  "Restaurant license / registration",
  "Address proof (utility bill)",
  "Selfie holding your CNIC",
];

export const IMG_MAX_MB = 2;
export const TYPES = KYC_ALLOWED.map((e) => e.toUpperCase()).join(", ");

// Owner details are collected here once; later they are edited in Settings / Account.
export const OWNER = [
  { k: "ownerName", label: "Full name", ph: "Ayesha Khan" },
  {
    k: "ownerPhone",
    label: "Phone (WhatsApp)",
    ph: "+92 300 0000000",
    type: "tel",
  },
  { k: "ownerCity", label: "Your city", ph: "Lahore" },
];

// Restaurant details, these are what guests see.
export const REST = [
  { k: "restName", label: "Restaurant name", ph: "Saffron Kitchen" },
  {
    k: "restPhone",
    label: "Restaurant phone",
    ph: "+92 42 0000000",
    type: "tel",
  },
  { k: "street", label: "Street address", ph: "24-C, Main Boulevard" },
  { k: "city", label: "City", ph: "Lahore" },
  {
    k: "desc",
    label: "Description",
    ph: "A short introduction for your guests",
    area: true,
    opt: true,
    max: 240,
  },
];

// changing these needs a new review
export const SENSITIVE = ["restName", "street", "city"];
export const STEPS = ["Details", "Documents", "Review"];
export const HEAD = [
  ["Tell us about you", "Step 1 of 3 · Details"],
  ["Verify your restaurant", "Step 2 of 3 · Documents"],
  ["Review and submit", "Step 3 of 3 · Check everything once"],
];
export const STATUS = {
  draft: ["Draft", "grey"],
  pending: ["Under review", "orange"],
  approved: ["Verified", "green"],
  modified: ["Verified", "green"],
  rejected: ["Needs changes", "red"],
};

export const kb = (n) =>
  n >= 1048576
    ? `${(n / 1048576).toFixed(1)} MB`
    : `${Math.max(1, Math.round(n / 1024))} KB`;

export const validate = (f, v = "") => {
  if (f.opt) return "";
  if (!v.trim()) return "Required";
  if (f.type === "tel" && v.replace(/\D/g, "").length < 10)
    return "Enter a valid phone number";
  return "";
};
