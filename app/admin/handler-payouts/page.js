"use client";
import { useContext, useEffect, useMemo, useState } from "react";
import axios from "axios";
import Panel from "../../src/components/admin/Panel";
import StatCard from "../../src/components/admin/StatCard";
import Toast from "../../src/components/admin/Toast";
import PayHandlerDialog from "../../src/components/admin/PayHandlerDialog";
import { formatPrice, initialOf } from "../../src/helper/AdminHelper";
import AppContext from "../../appcontext/AppContext";

const PAGE_SIZE = 8;

const TABLE = {
  card: "overflow-hidden rounded-[20px] border border-line bg-white",
  scroll: "overflow-x-auto",
  table:
    "w-full min-w-[760px] border-collapse [&_tbody_tr:first-child_td]:border-t-0",
  thead: "bg-[#f9eceb]",
  th: "px-4 py-[15px] text-left text-[0.88rem] font-semibold whitespace-nowrap text-burgundy first:pl-5",
  td: "border-t border-line px-4 py-3.5 align-middle text-[0.9rem] first:pl-5",
  row: "hover:bg-beige/60",
  empty:
    "rounded-[20px] border border-dashed border-line bg-white px-4 py-9 text-center text-[0.9rem] text-muted",
};

const NOTE =
  "rounded-[14px] border border-golden bg-[#fdf1d4] px-3.5 py-2.5 text-[0.84rem] leading-[1.45]";

const formatDate = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "";

const formatTime = (iso) =>
  iso
    ? new Date(iso).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

function HandlerCell({ name, email }) {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <span
        className="grid size-9 flex-none place-items-center rounded-full bg-burgundy/10 text-[0.74rem] font-bold text-burgundy-dark"
        aria-hidden="true"
      >
        {initialOf(name || "")}
      </span>
      <span className="min-w-0">
        <strong className="block text-[0.88rem] font-semibold">
          {name || "-"}
        </strong>
        <small className="block break-all text-[0.78rem] text-muted">
          {email || ""}
        </small>
      </span>
    </span>
  );
}

function Pager({ page, total, onChange, pageSize = PAGE_SIZE }) {
  if (total === 0) return null;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  const btn =
    "rounded-[10px] border border-line bg-white px-4 py-2 text-[0.88rem] font-semibold text-black transition-colors duration-200 hover:bg-beige disabled:cursor-not-allowed disabled:bg-[#ececec] disabled:text-muted";

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-1">
      <p className="text-[0.88rem] text-muted">
        Showing {from} to {to} of {total}
      </p>
      <nav className="flex items-center gap-2" aria-label="Pagination">
        <button
          type="button"
          className={btn}
          disabled={page === 1}
          onClick={() => onChange(page - 1)}
        >
          Previous
        </button>
        <span className="px-2 text-[0.88rem] font-semibold text-burgundy">
          {page} / {totalPages}
        </span>
        <button
          type="button"
          className={btn}
          disabled={page === totalPages}
          onClick={() => onChange(page + 1)}
        >
          Next
        </button>
      </nav>
    </div>
  );
}

export default function PayoutsPage() {
  const { baseUrl, baseUrlForFile, adminToken } = useContext(AppContext);
  const [tab, setTab] = useState("pay");
  const [handlers, setHandlers] = useState([]);
  const [history, setHistory] = useState([]);
  const [historyTotal, setHistoryTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [payTarget, setPayTarget] = useState(null);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!adminToken) return;
    loadData();
  }, [adminToken]);

  const loadData = () => {
    setLoading(true);
    setFailed(false);
    const headers = { Authorization: `Bearer ${adminToken}` };

    Promise.all([
      axios.get(`${baseUrl}/admin/payouts/handlers`, { headers }),
      axios.get(`${baseUrl}/admin/payouts/history`, {
        headers,
        params: { page: 1 },
      }),
    ])
      .then(([hRes, pRes]) => {
        setHandlers(hRes.data.handlers ?? []);
        setHistory(pRes.data.payouts ?? []);
        setHistoryTotal(Number(pRes.data.total) || 0);
        setPage(1);
      })
      .catch((error) => {
        console.log(error);
        setFailed(true);
      })
      .finally(() => setLoading(false));
  };

  // history server se 10 per page aati hai
  const loadHistory = (p) => {
    axios
      .get(`${baseUrl}/admin/payouts/history`, {
        headers: { Authorization: `Bearer ${adminToken}` },
        params: { page: p },
      })
      .then((response) => {
        setHistory(response.data.payouts ?? []);
        setHistoryTotal(Number(response.data.total) || 0);
        setPage(p);
      })
      .catch((error) => {
        console.log(error);
        setToast("Could not load payouts");
      });
  };

  const switchTab = (key) => {
    setTab(key);
    setSearch("");
    setPage(1);
    if (key === "history") loadHistory(1);
  };

  const copyNumber = (number) => {
    navigator.clipboard
      ?.writeText(number)
      .then(() => setToast("Account number copied"))
      .catch(() => setToast("Could not copy"));
  };

  const onPaid = (message) => {
    setPayTarget(null);
    setToast(message);
    loadData();
  };

  const q = search.trim().toLowerCase();

  const filteredHandlers = useMemo(
    () =>
      handlers.filter(
        (h) =>
          !q ||
          [h.name, h.email, h.acc_number, h.walletName].some((v) =>
            String(v || "")
              .toLowerCase()
              .includes(q),
          ),
      ),
    [handlers, q],
  );

  const totalPending = handlers.reduce(
    (sum, h) => sum + (Number(h.pending_payout) || 0),
    0,
  );

  const list = tab === "pay" ? filteredHandlers : history;
  // history server se page ke hisab se aati hai, slice sirf "To pay" par
  const rows =
    tab === "pay"
      ? list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
      : history;

  if (loading)
    return (
      <p className={NOTE} role="status">
        Loading payouts...
      </p>
    );

  if (failed)
    return (
      <div className="grid gap-5">
        <p className={NOTE} role="alert">
          Something went wrong while loading payouts. Please try again.
        </p>
        <button type="button" className="btn" onClick={loadData}>
          Try again
        </button>
      </div>
    );

  return (
    <div className="grid gap-5">
      <section
        className="grid grid-cols-1 gap-3.5 min-[560px]:grid-cols-3"
        aria-label="Payout numbers"
      >
        <StatCard
          feature
          label="Total to be paid"
          value={formatPrice(totalPending)}
          note="Owed to all handlers"
        />
        <StatCard
          label="Handlers waiting"
          value={String(handlers.length)}
          note="With an amount to receive"
        />
        <StatCard
          label="Payouts made"
          value={String(historyTotal)}
          note="Payments recorded so far"
        />
      </section>

      <Panel title="Handler payouts">
        <div className="grid gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2">
              {[
                ["pay", "To pay"],
                ["history", "Payout history"],
              ].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={tab === key}
                  onClick={() => switchTab(key)}
                  className={`rounded-full border px-4 py-2 text-[0.86rem] font-semibold transition-colors duration-200 ${
                    tab === key
                      ? "border-burgundy bg-burgundy text-white"
                      : "border-line bg-white text-burgundy hover:bg-beige"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <label
              className={`${tab === "pay" ? "flex" : "hidden"} w-full max-w-[320px] items-center gap-2.5 rounded-full border border-line bg-white px-4 py-2.5 focus-within:border-burgundy`}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5 text-burgundy"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search handler or account"
                aria-label="Search handler or account"
                className="w-full bg-transparent text-[0.88rem] text-black outline-none placeholder:text-muted"
              />
            </label>
          </div>

          {list.length === 0 ? (
            <p className={TABLE.empty}>
              {tab === "pay"
                ? "No handler has an amount waiting to be paid."
                : "No payouts yet."}
            </p>
          ) : (
            <div className={TABLE.card}>
              <div className={TABLE.scroll}>
                {tab === "pay" ? (
                  <table className={TABLE.table}>
                    <caption className="sr-only">
                      Handlers waiting to be paid
                    </caption>
                    <thead className={TABLE.thead}>
                      <tr>
                        <th scope="col" className={TABLE.th}>
                          Handler
                        </th>
                        <th scope="col" className={TABLE.th}>
                          Payout account
                        </th>
                        <th scope="col" className={TABLE.th}>
                          Amount owed
                        </th>
                        <th scope="col" className={TABLE.th}>
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((h) => (
                        <tr key={h.id} className={TABLE.row}>
                          <td className={TABLE.td}>
                            <HandlerCell name={h.name} email={h.email} />
                          </td>
                          <td className={TABLE.td}>
                            <span className="grid gap-0.5 text-[0.85rem]">
                              <strong className="font-semibold">
                                {h.walletName || "-"}
                                <span className="font-normal text-muted">
                                  {" "}
                                  ·{" "}
                                  {h.walletType === "bank"
                                    ? "Bank account"
                                    : "Mobile wallet"}
                                </span>
                              </strong>
                              <span className="text-muted">
                                {h.acc_tittle || "-"}
                              </span>
                              <span className="flex items-center gap-2">
                                {h.acc_number || "-"}
                                {h.acc_number && (
                                  <button
                                    type="button"
                                    onClick={() => copyNumber(h.acc_number)}
                                    aria-label={`Copy account number of ${h.name}`}
                                    className="rounded-full border border-line px-2 py-0.5 text-[0.7rem] font-semibold text-burgundy hover:bg-beige"
                                  >
                                    Copy
                                  </button>
                                )}
                              </span>
                            </span>
                          </td>
                          <td
                            className={`${TABLE.td} whitespace-nowrap font-semibold text-burgundy`}
                          >
                            {formatPrice(Number(h.pending_payout) || 0)}
                          </td>
                          <td className={TABLE.td}>
                            <button
                              type="button"
                              onClick={() => setPayTarget(h)}
                              aria-label={`Pay ${h.name}`}
                              className="inline-flex items-center justify-center rounded-[10px] border border-burgundy bg-burgundy px-4 py-2 text-[0.82rem] font-semibold text-white transition-colors duration-200 hover:border-burgundy-dark hover:bg-burgundy-dark"
                            >
                              Pay
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <table className={TABLE.table}>
                    <caption className="sr-only">Payout history</caption>
                    <thead className={TABLE.thead}>
                      <tr>
                        <th scope="col" className={TABLE.th}>
                          Date
                        </th>
                        <th scope="col" className={TABLE.th}>
                          Handler
                        </th>
                        <th scope="col" className={TABLE.th}>
                          Amount paid
                        </th>
                        <th scope="col" className={TABLE.th}>
                          Left after
                        </th>
                        <th scope="col" className={TABLE.th}>
                          Reference
                        </th>
                        <th scope="col" className={TABLE.th}>
                          Status
                        </th>
                        <th scope="col" className={TABLE.th}>
                          Proof
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((p) => (
                        <tr key={p.id} className={TABLE.row}>
                          <td className={`${TABLE.td} whitespace-nowrap`}>
                            <strong className="block text-[0.88rem] font-semibold">
                              {formatDate(p.created_at)}
                            </strong>
                            <small className="block text-[0.78rem] text-muted">
                              {formatTime(p.created_at)}
                            </small>
                          </td>
                          <td className={TABLE.td}>
                            <HandlerCell
                              name={p.handler_name}
                              email={p.handler_email}
                            />
                          </td>
                          <td
                            className={`${TABLE.td} whitespace-nowrap font-semibold`}
                          >
                            {formatPrice(Number(p.paid_amount) || 0)}
                          </td>
                          <td className={`${TABLE.td} whitespace-nowrap`}>
                            {formatPrice(
                              Math.max(
                                (Number(p.payout_amount) || 0) -
                                  (Number(p.paid_amount) || 0),
                                0,
                              ),
                            )}
                          </td>
                          <td className={`${TABLE.td} whitespace-nowrap`}>
                            {p.transaction_id || "—"}
                          </td>
                          <td className={TABLE.td}>
                            <span className="inline-block whitespace-nowrap rounded-full border border-transparent bg-green-700/10 px-2.5 py-1 text-[0.7rem] font-bold text-green-700">
                              ✓ Paid
                            </span>
                          </td>
                          <td className={TABLE.td}>
                            {p.payment_proof ? (
                              <a
                                href={`${baseUrlForFile}/${p.payment_proof}`}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-block rounded-full border border-burgundy bg-white px-4 py-[7px] text-[0.8rem] font-semibold whitespace-nowrap text-burgundy transition-colors duration-200 hover:bg-burgundy hover:text-white"
                              >
                                View proof
                              </a>
                            ) : (
                              "—"
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {tab === "pay" ? (
            <Pager page={page} total={list.length} onChange={setPage} />
          ) : (
            <Pager
              page={page}
              total={historyTotal}
              pageSize={10}
              onChange={loadHistory}
            />
          )}
        </div>
      </Panel>

      {payTarget && (
        <PayHandlerDialog
          handler={payTarget}
          onClose={() => setPayTarget(null)}
          onPaid={onPaid}
        />
      )}

      <Toast message={toast} onDone={() => setToast("")} />
    </div>
  );
}
