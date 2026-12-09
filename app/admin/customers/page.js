"use client";
import { useState } from "react";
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
};

const ACTION = {
  base: "min-w-[84px] rounded-full px-4 py-2 text-[0.85rem] font-semibold text-white transition-colors duration-200",
  no: "bg-burgundy hover:bg-burgundy-dark",
  yes: "bg-orange hover:bg-[#d97a1b]",
};

const TABS = [
  ["all", "All"],
  ["active", "Active"],
  ["blocked", "Blocked"],
  ["unverified", "Not verified"],
];

// Dummy data: backend ke field names (customers table).
// is_blocked abhi table me nahi hai, migration se add karna hai.
// Baad me: axios.get(`${baseUrl}/admin/customer/viewAllCustomers`)
//          -> setCustomers(response.data.customers)
const DUMMY = [
  {
    id: 10,
    name: "Hira Fatima",
    phoneNo: "03211234567",
    is_verified: 1,
    is_blocked: 0,
    created_at: "2026-10-22T09:12:00.000000Z",
  },
  {
    id: 9,
    name: "",
    phoneNo: "03459876543",
    is_verified: 0,
    is_blocked: 0,
    created_at: "2026-10-21T18:40:00.000000Z",
  },
  {
    id: 8,
    name: "Usman Ali",
    phoneNo: "03001112233",
    is_verified: 1,
    is_blocked: 0,
    created_at: "2026-10-20T13:05:00.000000Z",
  },
  {
    id: 7,
    name: "Zainab Noor",
    phoneNo: "03335554443",
    is_verified: 1,
    is_blocked: 1,
    created_at: "2026-10-18T20:31:00.000000Z",
  },
  {
    id: 6,
    name: "Ahmed Raza",
    phoneNo: "03126667778",
    is_verified: 1,
    is_blocked: 0,
    created_at: "2026-10-15T11:20:00.000000Z",
  },
  {
    id: 5,
    name: "",
    phoneNo: "03014443322",
    is_verified: 0,
    is_blocked: 0,
    created_at: "2026-10-14T16:02:00.000000Z",
  },
  {
    id: 4,
    name: "Maryam Khan",
    phoneNo: "03228889900",
    is_verified: 1,
    is_blocked: 0,
    created_at: "2026-10-12T08:47:00.000000Z",
  },
  {
    id: 3,
    name: "Bilal Sheikh",
    phoneNo: "03451230987",
    is_verified: 1,
    is_blocked: 1,
    created_at: "2026-10-09T19:15:00.000000Z",
  },
  {
    id: 2,
    name: "Sana Malik",
    phoneNo: "03087776655",
    is_verified: 1,
    is_blocked: 0,
    created_at: "2026-10-05T12:30:00.000000Z",
  },
  {
    id: 1,
    name: "Hamza Tariq",
    phoneNo: "03152221100",
    is_verified: 1,
    is_blocked: 0,
    created_at: "2026-10-01T10:00:00.000000Z",
  },
];

// MySQL se 0/1 kabhi "0"/"1" string ban kar aata hai, aur "0" JS me true hota hai
const on = (v) => Number(v) === 1;

const FILTERS = {
  all: () => true,
  active: (c) => !on(c.is_blocked),
  blocked: (c) => on(c.is_blocked),
  unverified: (c) => !on(c.is_verified),
};

export default function CustomersPage() {
  const [customers, setCustomers] = useState(DUMMY);
  const [tab, setTab] = useState("all");
  const [query, setQuery] = useState("");
  const [target, setTarget] = useState(null); // dialog me jis customer ka confirm ho raha hai
  const [toast, setToast] = useState("");

  const q = query.trim().toLowerCase();
  const list = customers
    .filter(FILTERS[tab])
    .filter(
      (c) =>
        !q ||
        (c.name || "").toLowerCase().includes(q) ||
        c.phoneNo.replace(/\D/g, "").includes(q.replace(/\D/g, "") || "~"),
    );
  const options = TABS.map(([key, label]) => ({
    key,
    label,
    count: customers.filter(FILTERS[key]).length,
  }));

  const blocking = target && !on(target.is_blocked);
  const label = (c) => c.name || "No name yet";

  const confirm = () => {
    // API baad me: axios.post(`${baseUrl}/admin/customer/toggleBlock`, { id: target.id })
    setCustomers(
      customers.map((c) =>
        c.id === target.id ? { ...c, is_blocked: blocking ? 1 : 0 } : c,
      ),
    );
    setToast(
      blocking ? `${label(target)} blocked` : `${label(target)} unblocked`,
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
          label="Filter customers by status"
        />
        <input
          type="search"
          className="h-11 w-full rounded-full border-[1.5px] border-line bg-white px-4 text-[0.95rem] text-ink placeholder:text-muted focus:border-orange focus:shadow-[0_0_0_4px_rgba(242,140,40,0.18)] focus:outline-none md:w-[280px]"
          placeholder="Search name or phone"
          aria-label="Search customers by name or phone"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <p className="mt-3.5 mb-2.5 text-[0.85rem] text-muted">
        {list.length} {list.length === 1 ? "customer" : "customers"}
      </p>

      {list.length === 0 ? (
        <p className="px-4 py-8 text-center text-muted">No customers found.</p>
      ) : (
        <div className={TABLE_SM.card}>
          <div className={TABLE_SM.scroll}>
            <table className={`${TABLE_SM.table} min-w-[760px]`}>
              <caption className="sr-only">Customers</caption>
              <thead>
                <tr>
                  <th scope="col" className={TABLE_SM.th}>
                    Customer
                  </th>
                  <th scope="col" className={TABLE_SM.th}>
                    Phone
                  </th>
                  <th scope="col" className={TABLE_SM.th}>
                    Phone verified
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
                {list.map((c) => (
                  <tr key={c.id} className={TABLE_SM.row}>
                    <td className={TABLE_SM.td}>
                      <span className="inline-flex items-center gap-2.5">
                        <span
                          className="grid size-[34px] flex-none place-items-center rounded-full bg-[#fbe9c8] text-[0.85rem] font-bold text-burgundy"
                          aria-hidden="true"
                        >
                          {initialOf(c.name || "?")}
                        </span>
                        <strong
                          className={c.name ? "" : "font-medium text-muted"}
                        >
                          {label(c)}
                        </strong>
                      </span>
                    </td>
                    <td className={`${TABLE_SM.td} whitespace-nowrap`}>
                      {c.phoneNo}
                    </td>
                    <td className={TABLE_SM.td}>
                      {on(c.is_verified) ? (
                        <span className={`${PILL.base} ${PILL.green}`}>
                          ✓ Verified
                        </span>
                      ) : (
                        <span className={`${PILL.base} ${PILL.grey}`}>
                          ! Not verified
                        </span>
                      )}
                    </td>
                    <td className={`${TABLE_SM.td} whitespace-nowrap`}>
                      {c.created_at?.slice(0, 10) || ""}
                    </td>
                    <td className={TABLE_SM.td}>
                      {on(c.is_blocked) ? (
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
                        className={`${ACTION.base} ${on(c.is_blocked) ? ACTION.yes : ACTION.no}`}
                        aria-label={`${on(c.is_blocked) ? "Unblock" : "Block"} ${label(c)}`}
                        onClick={() => setTarget(c)}
                      >
                        {on(c.is_blocked) ? "Unblock" : "Block"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {target && (
        <Dialog
          title={blocking ? "Block this customer?" : "Unblock this customer?"}
          subtitle={label(target)}
          onClose={() => setTarget(null)}
          rows={[
            { label: "Phone", value: target.phoneNo },
            { label: "Joined", value: target.created_at?.slice(0, 10) || "" },
          ]}
          note={
            blocking
              ? "They will not be able to log in or place orders until you unblock them."
              : "They will be able to log in and place orders again."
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
