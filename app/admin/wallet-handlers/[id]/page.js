"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { LuPhone, LuMail, LuCalendar, LuUser } from "react-icons/lu";
import Panel from "../../../src/components/admin/Panel";
import StatCard from "../../../src/components/admin/StatCard";
import Dialog from "../../../src/components/customer/Dialog";
import { formatPrice, initialOf } from "../../../src/helper/AdminHelper";
import { useContext, useEffect, useState } from "react";
import axios from "axios";
import AppContext from "../../../appcontext/AppContext";

const TAG = {
  base: "inline-block rounded-full border px-2.5 py-1 text-[0.7rem] font-bold whitespace-nowrap",
  live: "border-burgundy bg-white text-burgundy",
  hidden: "border-transparent bg-[#efe9e2] text-[#5f5650]",
  suspended: "border-[#b3261e] bg-white text-[#b3261e]",
};

// Withdrawal request ke status ke tags
const REQUEST_TAG = {
  completed: "border-transparent bg-green-700/10 text-green-700",
  pending: "border-golden bg-[#fdf1d4] text-[#8a5a00]",
  rejected: "border-transparent bg-[#fdf3f2] text-[#b3261e]",
};

const NOTE =
  "mb-3.5 rounded-[14px] border border-golden bg-[#fdf1d4] px-3.5 py-2.5 text-[0.84rem] leading-[1.45]";

const CARD =
  "rounded-[20px] border border-line bg-white shadow-[0_8px_24px_rgba(122,31,43,0.08)]";

// Recent requests table ke styles
const TH =
  "bg-beige px-3.5 py-3 text-left text-[0.74rem] font-semibold whitespace-nowrap text-muted first:rounded-l-xl last:rounded-r-xl";
const TD =
  "border-b border-line px-3.5 py-3 text-left align-middle text-[0.88rem]";

const EMPTY_STATS = {
  totalRequests: 0,
  pendingCount: 0,
  pendingAmount: 0,
  processedAmount: 0,
  commissionEarned: 0,
  toBePaid: 0,
};

// MySQL se 0/1 kabhi "0"/"1" string ban kar aata hai, aur "0" JS me true hota hai
const on = (v) => Number(v) === 1;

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

// Status ka pehla harf bara: "pending" -> "Pending"
const capitalize = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : "");

function InfoRow({ label, value }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="min-w-0 break-words text-right text-sm font-semibold text-ink">
        {value || "-"}
      </dd>
    </div>
  );
}

export default function HandlerDetailPage() {
  const { id } = useParams();
  const { baseUrl, baseUrlForFile, adminToken } = useContext(AppContext);
  const [h, setH] = useState(null);
  const [stats, setStats] = useState(null);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!adminToken) return;
    getHandlerDetails();
  }, [adminToken, id]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  const getHandlerDetails = () => {
    setLoading(true);
    setFailed(false);

    axios
      .get(`${baseUrl}/admin/handler/singleHandlerDetails`, {
        headers: { Authorization: `Bearer ${adminToken}` },
        params: { id: id },
      })
      .then((response) => {
        console.log(response.data);
        setH(response.data.handlerDetails || null);
        setStats(response.data.stats || null);
        setRequests(response.data.recentRequests ?? []);
      })
      .catch((error) => {
        console.log(error);
        setFailed(true);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  // Suspend / reactivate confirm hone ke baad
  const applyConfirm = () => {
    const wasSuspended = h.kyc_status === "suspended";
    setConfirm(false);
    setSaving(true);

    const formData = new FormData();
    formData.append("handler_id", h.id);
    formData.append("status", wasSuspended ? "approved" : "suspended");

    axios
      .post(`${baseUrl}/admin/handler/updateSuspension`, formData, {
        headers: { Authorization: `Bearer ${adminToken}` },
      })
      .then((response) => {
        console.log(response.data);
        setH({ ...h, kyc_status: response.data.handler.kyc_status });
        setToast(`${h.name} ${wasSuspended ? "reactivated" : "suspended"}`);
      })
      .catch((err) => {
        console.log(err);
        setToast(err.response?.data?.error || "Could not update handler");
      })
      .finally(() => setSaving(false));
  };

  // 1. API ka jawab aane tak
  if (loading)
    return (
      <div className="grid gap-5">
        <p className={NOTE} role="status">
          Loading handler details...
        </p>
      </div>
    );

  // 2. Request fail hui (server band, network, 500...)
  if (failed)
    return (
      <div className="grid gap-5">
        <p className={NOTE} role="alert">
          Something went wrong while loading this handler. Please try again.
        </p>
        <button type="button" className="btn" onClick={getHandlerDetails}>
          Try again
        </button>
      </div>
    );

  // 3. Backend ne null diya: is id ka koi handler nahi
  if (!h)
    return (
      <div className="grid gap-5">
        <p className={NOTE} role="alert">
          No handler found with this link. It may have been removed, or the link
          is not correct.
        </p>
        <Link href="/admin/wallet-handlers" className="btn">
          Back to handlers
        </Link>
      </div>
    );

  // Backend ke fields
  const suspended = h.kyc_status === "suspended";
  const active = on(h.is_active);
  const isBank = h.walletType === "bank";
  const commission = Number(h.commission) || 0;
  const pdfName = h.pdf_path ? h.pdf_path.split("/").pop() : "";
  const statusTag = suspended
    ? ["Suspended", TAG.suspended]
    : active
      ? ["Active", TAG.live]
      : ["Inactive", TAG.hidden];

  const s = { ...EMPTY_STATS, ...stats };

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin/wallet-handlers" className="ghost-btn">
          ← Back to list
        </Link>
        <div className="flex items-center gap-3">
          <span className={`${TAG.base} ${statusTag[1]}`}>{statusTag[0]}</span>
          <button
            type="button"
            className="btn"
            disabled={saving}
            onClick={() => setConfirm(true)}
          >
            {suspended ? "Reactivate handler" : "Suspend handler"}
          </button>
        </div>
      </div>

      <div className="grid items-start gap-5 min-[1100px]:grid-cols-[1fr_340px]">
        {/* Main column */}
        <div className="grid min-w-0 gap-5">
          {/* Profile */}
          <div
            className={`${CARD} flex flex-wrap items-center gap-x-6 gap-y-4 p-5`}
          >
            <span
              className="grid size-20 flex-none place-items-center rounded-2xl bg-burgundy/10 font-display text-3xl text-burgundy-dark"
              aria-hidden="true"
            >
              {initialOf(h.name || "")}
            </span>
            <div className="grid gap-2">
              <h2 className="font-display text-2xl text-burgundy-dark">
                {h.name}
              </h2>
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-burgundy/10 px-3 py-1 text-[0.78rem] font-semibold text-burgundy">
                <LuUser aria-hidden="true" /> Wallet handler
              </span>
            </div>
            <ul className="grid min-w-0 gap-2 border-line text-[0.9rem] text-ink min-[640px]:ml-auto min-[640px]:border-l min-[640px]:pl-6">
              <li className="flex items-center gap-2.5">
                <LuPhone className="flex-none text-muted" aria-hidden="true" />
                {h.phone || "-"}
              </li>
              <li className="flex items-center gap-2.5">
                <LuMail className="flex-none text-muted" aria-hidden="true" />
                <span className="min-w-0 break-all">{h.email}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <LuCalendar
                  className="flex-none text-muted"
                  aria-hidden="true"
                />
                Joined: {formatDate(h.created_at)}
              </li>
            </ul>
          </div>

          {/* Numbers */}
          <section
            className="grid grid-cols-1 gap-3.5 min-[560px]:grid-cols-2 min-[1100px]:grid-cols-3"
            aria-label="Handler numbers"
          >
            <StatCard
              feature
              label="To be paid to handler"
              value={formatPrice(Number(s.toBePaid) || 0)}
              note="For completed withdrawals"
            />
            <StatCard
              label="Commission earned"
              value={formatPrice(Number(s.commissionEarned) || 0)}
              note="Handler's cut of completed requests"
            />
            <StatCard
              label="Amount processed"
              value={formatPrice(Number(s.processedAmount) || 0)}
              note="Completed withdrawals"
            />
            <StatCard
              label="Total requests"
              value={String(s.totalRequests)}
              note="All time"
            />
            <StatCard
              label="Pending requests"
              value={String(s.pendingCount)}
              note={`${formatPrice(Number(s.pendingAmount) || 0)} waiting`}
            />
          </section>

          {/* Recent requests */}
          <Panel title="Recent withdrawal requests">
            {requests.length === 0 ? (
              <p className="text-sm text-muted">No withdrawal requests yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] border-collapse">
                  <caption className="sr-only">
                    Recent withdrawal requests
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col" className={TH}>
                        Request ID
                      </th>
                      <th scope="col" className={TH}>
                        Customer
                      </th>
                      <th scope="col" className={TH}>
                        Requested
                      </th>
                      <th scope="col" className={TH}>
                        Commission
                      </th>
                      <th scope="col" className={TH}>
                        Customer receives
                      </th>
                      <th scope="col" className={TH}>
                        Status
                      </th>
                      <th scope="col" className={TH}>
                        Date
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {requests.map((w) => (
                      <tr key={w.id}>
                        <td className={TD}>
                          <strong className="whitespace-nowrap text-burgundy">
                            WD-{String(w.id).padStart(4, "0")}
                          </strong>
                        </td>
                        <td className={TD}>
                          <span className="flex min-w-0 items-center gap-2.5">
                            <span
                              className="grid size-8 flex-none place-items-center rounded-full bg-burgundy/10 text-[0.72rem] font-bold text-burgundy-dark"
                              aria-hidden="true"
                            >
                              {initialOf(w.customer?.email || "")}
                            </span>
                            <span className="min-w-0 break-all">
                              {w.customer?.email || "-"}
                            </span>
                          </span>
                        </td>
                        <td className={`${TD} whitespace-nowrap`}>
                          {formatPrice(Number(w.amount) || 0)}
                        </td>
                        <td className={`${TD} whitespace-nowrap`}>
                          {formatPrice(Number(w.commission_amount) || 0)}
                          <small className="block text-[0.72rem] text-muted">
                            {Number(w.commission_percent) || 0}%
                          </small>
                        </td>
                        <td className={`${TD} whitespace-nowrap`}>
                          {formatPrice(Number(w.receive_amount) || 0)}
                        </td>
                        <td className={TD}>
                          <span
                            className={`${TAG.base} ${REQUEST_TAG[w.status] || REQUEST_TAG.pending}`}
                          >
                            {capitalize(w.status)}
                          </span>
                        </td>
                        <td className={`${TD} whitespace-nowrap`}>
                          {formatDate(w.created_at)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>
        </div>

        {/* Side column */}
        <div className="grid min-w-0 gap-5">
          <Panel title="Handler commission">
            <p className="rounded-2xl bg-beige px-4 py-6 text-center font-display text-[2.6rem] leading-none text-burgundy-dark">
              {commission}%
            </p>
            <p className="mt-3 text-[0.84rem] leading-[1.45] text-muted">
              Commission is deducted from each customer withdrawal that this
              handler completes.
            </p>
          </Panel>

          <Panel title="Account details">
            <dl className="grid gap-3">
              <InfoRow
                label="Type"
                value={isBank ? "Bank account" : "Mobile wallet"}
              />
              <InfoRow
                label={isBank ? "Bank" : "Wallet"}
                value={h.walletName}
              />
              <InfoRow label="Account title" value={h.acc_tittle} />
              <InfoRow
                label={isBank ? "Account number" : "Mobile number"}
                value={h.acc_number}
              />
            </dl>
          </Panel>

          <Panel title="KYC documents">
            {pdfName ? (
              <div className="flex items-center justify-between gap-3">
                <span className="flex min-w-0 items-center gap-3">
                  <span className="grid size-10 flex-none place-items-center rounded-xl bg-burgundy text-[0.65rem] font-bold tracking-wide text-golden">
                    PDF
                  </span>
                  <span className="truncate text-sm font-semibold text-ink">
                    {pdfName}
                  </span>
                </span>
                <a
                  href={`${baseUrlForFile}/${h.pdf_path}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block rounded-full border border-burgundy bg-white px-4 py-[7px] text-[0.8rem] font-semibold whitespace-nowrap text-burgundy transition-colors duration-200 hover:bg-burgundy hover:text-white"
                >
                  View PDF
                </a>
              </div>
            ) : (
              <p className="text-sm text-muted">No document uploaded.</p>
            )}
          </Panel>
        </div>
      </div>

      {confirm && (
        <Dialog
          title={
            suspended ? "Reactivate this handler?" : "Suspend this handler?"
          }
          subtitle={h.name}
          onClose={() => setConfirm(false)}
          note={
            suspended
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
                {suspended ? "Yes, reactivate" : "Yes, suspend"}
              </button>

              <button
                type="button"
                className="text-btn"
                onClick={() => setConfirm(false)}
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
