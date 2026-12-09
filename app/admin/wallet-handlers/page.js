"use client";
import { useContext, useEffect, useState } from "react";
import Link from "next/link";
import Dialog from "../../src/components/customer/Dialog";
import { initialOf } from "../../src/helper/AdminHelper";
import axios from "axios";
import AppContext from "../../appcontext/AppContext";

const PAGE_SIZE = 10;

// Tailwind classes for this table (written out in full so Tailwind can find them)
const TABLE = {
  card: "overflow-hidden rounded-[20px] border border-line bg-white shadow-[0_8px_24px_rgba(122,31,43,0.08)]",
  scroll: "overflow-x-auto",
  table: "w-full border-collapse [&_tbody_tr:first-child_td]:border-t-0",
  th: "bg-burgundy px-4 py-[15px] text-center text-[0.78rem] font-semibold tracking-[0.03em] whitespace-nowrap text-white first:pl-6 first:text-left",
  td: "border-t border-line px-4 py-3.5 text-center align-middle text-[0.9rem] first:pl-6 first:text-left",
  row: "hover:bg-beige",
};

const OUTLINE = {
  base: "inline-block rounded-full border px-4 py-[7px] text-center text-[0.8rem] font-semibold whitespace-nowrap transition-colors duration-200",
  view: "border-burgundy bg-white text-burgundy hover:bg-burgundy hover:text-white",
  stop: "border-[#b3261e] bg-white text-[#b3261e] hover:bg-[#b3261e] hover:text-white",
  go: "border-[#b8620a] bg-white text-[#b8620a] hover:bg-[#b8620a] hover:text-white",
};

const PAGER = {
  btn: "grid size-9 place-items-center rounded-xl border border-line bg-white text-[0.85rem] font-semibold text-ink transition-colors hover:border-burgundy hover:text-burgundy disabled:opacity-40",
  on: "!border-burgundy !bg-burgundy !text-white",
};

// "Jun 12, 2025"
const formatDate = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export default function WalletHandlersPage() {
  const { baseUrl, adminToken } = useContext(AppContext);
  const [handlers, setHandlers] = useState([]); // API ka response
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [confirm, setConfirm] = useState(null); // suspend / reactivate confirmation ke liye
  const [toast, setToast] = useState("");
  const [savingId, setSavingId] = useState(null); // jis handler ka suspend / reactivate ho raha hai

  useEffect(() => {
    if (!adminToken) return;
    getHandlers();
  }, [adminToken]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  const getHandlers = () => {
    setLoading(true);
    setError("");

    axios
      .get(`${baseUrl}/admin/handler/allHandlers`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      })
      .then((response) => {
        console.log(response.data);
        const list = response.data?.handlers;
        setHandlers(Array.isArray(list) ? list : []);
      })
      .catch((err) => {
        console.log(err);
        setError("Could not load handlers. Please try again.");
      })
      .finally(() => setLoading(false));
  };

  // Suspend / reactivate confirm hone ke baad
  const applyConfirm = () => {
    const target = confirm;
    setConfirm(null);
    setSavingId(target.id);

    const formData = new FormData();
    formData.append("handler_id", target.id);
    formData.append("status", target.suspended ? "approved" : "suspended");

    axios
      .post(`${baseUrl}/admin/handler/updateSuspension`, formData, {
        headers: { Authorization: `Bearer ${adminToken}` },
      })
      .then((response) => {
        console.log(response.data);
        const updated = response.data.handler;
        setHandlers((list) =>
          list.map((item) =>
            item.id === target.id
              ? { ...item, kyc_status: updated?.kyc_status }
              : item,
          ),
        );
        setToast(
          `${target.name} ${target.suspended ? "reactivated" : "suspended"}`,
        );
      })
      .catch((err) => {
        console.log(err);
        setToast(err.response?.data?.error || "Could not update handler");
      })
      .finally(() => setSavingId(null));
  };

  // API ke fields ko table ke naamon se jodna
  const rows = handlers.map((h) => ({
    id: h.id,
    name: h.name || "",
    email: h.email || "",
    commission: Number(h.commission) || 0, // backend se fix, admin yahan se nahi badalta
    joined: formatDate(h.created_at),
    suspended: h.kyc_status === "suspended",
  }));

  const q = query.trim().toLowerCase();
  const visible = rows.filter(
    (r) =>
      !q ||
      r.name.toLowerCase().includes(q) ||
      r.email.toLowerCase().includes(q),
  );

  // Pagination
  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;
  const pageRows = visible.slice(start, start + PAGE_SIZE);

  // Table khali ho to kya likhna hai
  const emptyText = loading
    ? "Loading handlers..."
    : error ||
      (rows.length === 0
        ? "No approved handlers yet."
        : "No handlers match your search. Try another name or email.");

  // confirm dialog: suspended handler ko reactivate karna hai ya nahi
  const reactivating = confirm?.suspended;

  return (
    <div className="grid gap-4">
      <div className="relative">
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="absolute top-1/2 left-4 size-[18px] -translate-y-1/2 fill-none stroke-muted stroke-2 [stroke-linecap:round]"
        >
          <path d="M11 18a7 7 0 100-14 7 7 0 000 14zM20 20l-4-4" />
        </svg>
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(1);
          }}
          placeholder="Search by name or email"
          aria-label="Search handlers"
          className="w-full rounded-full border border-line bg-white py-[13px] pr-4 pl-11 text-ink"
        />
      </div>

      <div className={TABLE.card}>
        <div className={TABLE.scroll}>
          <table className={`${TABLE.table} min-w-[860px]`}>
            <caption className="sr-only">Wallet handlers</caption>
            <thead>
              <tr>
                <th scope="col" className={TABLE.th}>
                  #
                </th>
                <th scope="col" className={TABLE.th}>
                  Profile
                </th>
                <th scope="col" className={TABLE.th}>
                  Name
                </th>
                <th scope="col" className={TABLE.th}>
                  Email
                </th>
                <th scope="col" className={TABLE.th}>
                  Commission
                </th>
                <th scope="col" className={TABLE.th}>
                  Joined on
                </th>
                <th scope="col" className={TABLE.th}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {pageRows.map((r, i) => (
                <tr key={r.id} className={TABLE.row}>
                  <td className={TABLE.td}>{start + i + 1}</td>
                  <td className={TABLE.td}>
                    <span className="avatar inline-grid" aria-hidden="true">
                      {initialOf(r.name)}
                    </span>
                  </td>
                  <td className={TABLE.td}>
                    <strong className="text-[0.92rem] whitespace-nowrap">
                      {r.name}
                    </strong>
                    {r.suspended && (
                      <em className="ml-2 rounded-full bg-[#fdf3f2] px-2 py-0.5 align-middle text-[0.68rem] font-bold text-[#b3261e] not-italic">
                        Suspended
                      </em>
                    )}
                  </td>
                  <td className={TABLE.td}>{r.email}</td>
                  <td className={TABLE.td}>
                    <span className="inline-block rounded-full bg-beige px-3 py-1 text-[0.85rem] font-semibold text-burgundy-dark">
                      {r.commission}%
                    </span>
                  </td>
                  <td className={`${TABLE.td} whitespace-nowrap`}>
                    {r.joined}
                  </td>
                  <td className={TABLE.td}>
                    <div className="flex items-center justify-center gap-2">
                      <Link
                        href={`/admin/wallet-handlers/${r.id}`}
                        className={`${OUTLINE.base} ${OUTLINE.view}`}
                        aria-label={`View ${r.name}`}
                      >
                        View
                      </Link>
                      <button
                        type="button"
                        className={`${OUTLINE.base} ${r.suspended ? OUTLINE.go : OUTLINE.stop}`}
                        aria-label={`${r.suspended ? "Reactivate" : "Suspend"} ${r.name}`}
                        disabled={savingId === r.id}
                        onClick={() => setConfirm(r)}
                      >
                        {r.suspended ? "Reactivate" : "Suspend"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {pageRows.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-7 text-center text-muted !pl-4"
                  >
                    {emptyText}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {visible.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-6 py-4">
            <p className="text-[0.85rem] text-muted">
              Showing {start + 1} to {start + pageRows.length} of{" "}
              {visible.length} entries
            </p>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                className={PAGER.btn}
                disabled={currentPage === 1}
                onClick={() => setPage(currentPage - 1)}
                aria-label="Previous page"
              >
                ‹
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  className={`${PAGER.btn} ${n === currentPage ? PAGER.on : ""}`}
                  aria-current={n === currentPage ? "page" : undefined}
                  onClick={() => setPage(n)}
                >
                  {n}
                </button>
              ))}
              <button
                type="button"
                className={PAGER.btn}
                disabled={currentPage === totalPages}
                onClick={() => setPage(currentPage + 1)}
                aria-label="Next page"
              >
                ›
              </button>
            </div>
          </div>
        )}
      </div>

      {confirm && (
        <Dialog
          title={
            reactivating ? "Reactivate this handler?" : "Suspend this handler?"
          }
          subtitle={confirm.name}
          onClose={() => setConfirm(null)}
          note={
            reactivating
              ? "This handler will be able to work with customers again."
              : "This handler will not be able to work with customers until you reactivate them."
          }
          actions={
            <>
              <button
                type="button"
                className="btn btn-orange"
                onClick={applyConfirm}
              >
                {reactivating ? "Yes, reactivate" : "Yes, suspend"}
              </button>

              <button
                type="button"
                className="text-btn"
                onClick={() => setConfirm(null)}
              >
                Cancel
              </button>
            </>
          }
        />
      )}

      {toast && (
        <div
          role="status"
          className="fixed bottom-7 left-1/2 z-[120] -translate-x-1/2 animate-[rise_0.25s_ease] rounded-full bg-burgundy px-5 py-3 text-[0.88rem] text-white shadow-[0_8px_24px_rgba(0,0,0,0.25)]"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
