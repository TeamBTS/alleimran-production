"use client";
import { useState } from "react";
import Link from "next/link";
import FilterChips from "../../src/components/admin/FilterChips";
import Dialog from "../../src/components/customer/Dialog";
import Toast from "../../src/components/admin/Toast";
import { initialOf } from "../../src/helper/AdminHelper";

const TABLE_SM = {
  card: "overflow-hidden rounded-2xl border border-line bg-white",
  scroll: "overflow-x-auto",
  table: "w-full border-collapse text-center",
  th: "bg-burgundy px-3.5 py-[13px] text-center text-[0.8rem] font-semibold tracking-[0.02em] whitespace-nowrap text-white",
  td: "border-t border-line px-3.5 py-3 align-middle text-[0.9rem]",
  row: "hover:bg-beige",
};

const PILL = {
  base: "inline-block rounded-full px-2.5 py-1 text-[0.78rem] font-semibold whitespace-nowrap",
  green: "bg-[#e3f6e8] text-[#166534]",
  grey: "bg-[#efebe4] text-[#57534e]",
  orange: "bg-[#fff0d9] text-[#9a5200]",
  red: "bg-[#fde8e6] text-[#b42318]",
  blue: "bg-[#e5eefc] text-[#1d4ed8]",
};

const ACTION = {
  base: "min-w-[84px] rounded-full px-4 py-2 text-[0.85rem] font-semibold text-white transition-colors duration-200",
  no: "bg-burgundy hover:bg-burgundy-dark",
  yes: "bg-orange hover:bg-[#d97a1b]",
};

const KYC_PILL = {
  none: ["grey", "– Not submitted"],
  pending: ["blue", "● Waiting"],
  approved: ["green", "✓ Approved"],
  rejected: ["red", "✕ Rejected"],
};

const TABS = [
  ["all", "All"],
  ["none", "No restaurant yet"],
  ["pending", "KYC waiting"],
  ["approved", "Approved"],
  ["rejected", "Rejected"],
  ["blocked", "Blocked"],
];

// Dummy data: backend ke field names (a_m_sellers + hasOne am_restaurant).
// am_restaurant null = seller ne sign-up kiya, restaurant abhi submit nahi kiya.
// Sign-up par sirf email + password hota hai: ownerName, phoneNo, address tab tak null
// jab tak seller onboarding ka pehla step bhar na le (addRestaurant unhein update karta hai).
// is_blocked abhi table me nahi hai, migration se add karna hai.
// Baad me: axios.get(`${baseUrl}/admin/seller/viewAllSellers`)
//          -> setSellers(response.data.sellers)
const DUMMY = [
  {
    id: 8,
    ownerName: null,
    email: "nadia@example.com",
    phoneNo: null,
    address: null,
    is_blocked: 0,
    created_at: "2026-10-23T08:20:00.000000Z",
    am_restaurant: null,
  },
  {
    id: 7,
    ownerName: "Faisal Mehmood",
    email: "faisal@example.com",
    phoneNo: "03008887766",
    address: "Karachi",
    is_blocked: 0,
    created_at: "2026-10-21T14:10:00.000000Z",
    am_restaurant: {
      restaurant_name: "Roll Express",
      slug: "roll-express",
      kyc_status: "pending",
    },
  },
  {
    id: 6,
    ownerName: "Usman Qureshi",
    email: "usman@example.com",
    phoneNo: "03034445566",
    address: "Lahore",
    is_blocked: 0,
    created_at: "2026-10-19T10:45:00.000000Z",
    am_restaurant: {
      restaurant_name: "Mughlai Mehfil",
      slug: "mughlai-mehfil",
      kyc_status: "approved",
    },
  },
  {
    id: 5,
    ownerName: "Tariq Mehmood",
    email: "tariq@example.com",
    phoneNo: "03067778899",
    address: "Lahore",
    is_blocked: 0,
    created_at: "2026-10-16T17:00:00.000000Z",
    am_restaurant: {
      restaurant_name: "Karahi Corner",
      slug: "karahi-corner",
      kyc_status: "rejected",
    },
  },
  {
    id: 4,
    ownerName: "Areeba Noor",
    email: "areeba@example.com",
    phoneNo: "03045556677",
    address: "Lahore",
    is_blocked: 1,
    created_at: "2026-10-10T09:30:00.000000Z",
    am_restaurant: {
      restaurant_name: "Pizza Rush",
      slug: "pizza-rush",
      kyc_status: "approved",
    },
  },
  {
    id: 3,
    ownerName: "Farhan Ahmed",
    email: "farhan@example.com",
    phoneNo: "03056667788",
    address: "Islamabad",
    is_blocked: 0,
    created_at: "2026-10-05T12:15:00.000000Z",
    am_restaurant: {
      restaurant_name: "Desi Dhaba",
      slug: "desi-dhaba",
      kyc_status: "approved",
    },
  },
  {
    id: 2,
    ownerName: null,
    email: "sana@example.com",
    phoneNo: null,
    address: null,
    is_blocked: 0,
    created_at: "2026-10-03T11:00:00.000000Z",
    am_restaurant: null,
  },
  {
    id: 1,
    ownerName: "Bisma",
    email: "bisma@gmail.com",
    phoneNo: "03244444444",
    address: "Lahore",
    is_blocked: 0,
    created_at: "2026-10-18T20:07:16.000000Z",
    am_restaurant: {
      restaurant_name: "Bisma's Kitchen",
      slug: "bisma-s-kitchen",
      kyc_status: "pending",
    },
  },
];

// MySQL se 0/1 kabhi "0"/"1" string ban kar aata hai, aur "0" JS me true hota hai
const on = (v) => Number(v) === 1;
// Restaurant na ho to "none"
const kyc = (s) => s.am_restaurant?.kyc_status || "none";
const nameOf = (s) => s.ownerName || "Name not added";

const FILTERS = {
  all: () => true,
  none: (s) => kyc(s) === "none",
  pending: (s) => kyc(s) === "pending",
  approved: (s) => kyc(s) === "approved",
  rejected: (s) => kyc(s) === "rejected",
  blocked: (s) => on(s.is_blocked),
};

export default function SellersPage() {
  const [sellers, setSellers] = useState(DUMMY);
  const [tab, setTab] = useState("all");
  const [query, setQuery] = useState("");
  const [target, setTarget] = useState(null); // dialog me jis seller ka confirm ho raha hai
  const [toast, setToast] = useState("");

  const q = query.trim().toLowerCase();
  const list = sellers
    .filter(FILTERS[tab])
    .filter(
      (s) =>
        !q ||
        (s.ownerName || "").toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        (s.am_restaurant?.restaurant_name || "").toLowerCase().includes(q) ||
        (s.phoneNo || "")
          .replace(/\D/g, "")
          .includes(q.replace(/\D/g, "") || "~"),
    );
  const options = TABS.map(([key, label]) => ({
    key,
    label,
    count: sellers.filter(FILTERS[key]).length,
  }));

  const blocking = target && !on(target.is_blocked);

  const confirm = () => {
    // API baad me: axios.post(`${baseUrl}/admin/seller/toggleBlock`, { id: target.id })
    setSellers(
      sellers.map((s) =>
        s.id === target.id ? { ...s, is_blocked: blocking ? 1 : 0 } : s,
      ),
    );
    setToast(
      blocking ? `${nameOf(target)} blocked` : `${nameOf(target)} unblocked`,
    );
    setTarget(null);
  };

  return (
    <div>
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <FilterChips
          options={options}
          value={tab}
          onChange={setTab}
          label="Filter sellers"
        />
        <input
          type="search"
          className="h-11 w-full rounded-full border-[1.5px] border-line bg-white px-4 text-[0.95rem] text-ink placeholder:text-muted focus:border-orange focus:shadow-[0_0_0_4px_rgba(242,140,40,0.18)] focus:outline-none md:w-[280px]"
          placeholder="Search name, phone or restaurant"
          aria-label="Search sellers by name, email, phone or restaurant"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <p className="mt-3.5 mb-2.5 text-[0.85rem] text-muted">
        {list.length} {list.length === 1 ? "seller" : "sellers"}
      </p>

      {list.length === 0 ? (
        <p className="px-4 py-8 text-center text-muted">No sellers found.</p>
      ) : (
        <div className={TABLE_SM.card}>
          <div className={TABLE_SM.scroll}>
            <table className={`${TABLE_SM.table} min-w-[980px]`}>
              <caption className="sr-only">Sellers</caption>
              <thead>
                <tr>
                  <th scope="col" className={TABLE_SM.th}>
                    Seller
                  </th>
                  <th scope="col" className={TABLE_SM.th}>
                    Phone
                  </th>
                  <th scope="col" className={TABLE_SM.th}>
                    City
                  </th>
                  <th scope="col" className={TABLE_SM.th}>
                    Restaurant
                  </th>
                  <th scope="col" className={TABLE_SM.th}>
                    KYC
                  </th>
                  <th scope="col" className={TABLE_SM.th}>
                    Joined
                  </th>
                  <th scope="col" className={TABLE_SM.th}>
                    Status
                  </th>
                  <th scope="col" className={TABLE_SM.th}>
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {list.map((s) => {
                  const [tone, text] = KYC_PILL[kyc(s)];
                  return (
                    <tr key={s.id} className={TABLE_SM.row}>
                      <td className={TABLE_SM.td}>
                        <span className="inline-flex items-center gap-2.5">
                          <span
                            className="grid size-[34px] flex-none place-items-center rounded-full bg-[#fbe9c8] text-[0.85rem] font-bold text-burgundy"
                            aria-hidden="true"
                          >
                            {initialOf(s.ownerName || s.email)}
                          </span>
                          <span className="flex flex-col items-start text-left">
                            <strong
                              className={
                                s.ownerName ? "" : "font-medium text-muted"
                              }
                            >
                              {nameOf(s)}
                            </strong>
                            <small className="text-[0.78rem] text-muted">
                              {s.email}
                            </small>
                          </span>
                        </span>
                      </td>
                      <td className={`${TABLE_SM.td} whitespace-nowrap`}>
                        {s.phoneNo || "—"}
                      </td>
                      <td className={TABLE_SM.td}>{s.address || "—"}</td>
                      <td className={TABLE_SM.td}>
                        {s.am_restaurant ? (
                          <Link
                            href={`/admin/restaurants/${s.am_restaurant.slug}`}
                            className="font-semibold text-burgundy underline underline-offset-[3px] hover:text-burgundy-dark"
                          >
                            {s.am_restaurant.restaurant_name}
                          </Link>
                        ) : (
                          <span className="font-medium text-muted">
                            Not added yet
                          </span>
                        )}
                      </td>
                      <td className={TABLE_SM.td}>
                        <span className={`${PILL.base} ${PILL[tone]}`}>
                          {text}
                        </span>
                      </td>
                      <td className={`${TABLE_SM.td} whitespace-nowrap`}>
                        {s.created_at?.slice(0, 10) || ""}
                      </td>
                      <td className={TABLE_SM.td}>
                        {on(s.is_blocked) ? (
                          <span className={`${PILL.base} ${PILL.red}`}>
                            ✕ Blocked
                          </span>
                        ) : (
                          <span className={`${PILL.base} ${PILL.orange}`}>
                            ● Active
                          </span>
                        )}
                      </td>
                      <td className={TABLE_SM.td}>
                        <button
                          type="button"
                          className={`${ACTION.base} ${on(s.is_blocked) ? ACTION.yes : ACTION.no}`}
                          aria-label={`${on(s.is_blocked) ? "Unblock" : "Block"} ${nameOf(s)}`}
                          onClick={() => setTarget(s)}
                        >
                          {on(s.is_blocked) ? "Unblock" : "Block"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {target && (
        <Dialog
          title={blocking ? "Block this seller?" : "Unblock this seller?"}
          subtitle={nameOf(target)}
          onClose={() => setTarget(null)}
          rows={[
            { label: "Email", value: target.email },
            { label: "Phone", value: target.phoneNo || "—" },
            {
              label: "Restaurant",
              value: target.am_restaurant?.restaurant_name || "Not added yet",
            },
          ]}
          note={
            blocking
              ? "They will not be able to log in to their vendor dashboard until you unblock them."
              : "They will be able to log in to their vendor dashboard again."
          }
          actions={
            <>
              <button
                type="button"
                className="btn btn-orange"
                onClick={confirm}
              >
                {blocking ? "Yes, block" : "Yes, unblock"}
              </button>

              <button
                type="button"
                className="text-btn"
                onClick={() => setTarget(null)}
              >
                Cancel
              </button>
            </>
          }
        />
      )}

      <Toast message={toast} onDone={() => setToast("")} />
    </div>
  );
}
