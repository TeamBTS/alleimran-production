"use client";
import { useState, useEffect, useContext } from "react";
import axios from "axios";
import { AppContext } from "../../appcontext/AppContext";
import Dialog from "../../src/components/customer/Dialog";
import FilterChips from "../../src/components/admin/FilterChips";
import RequestBadge from "../../src/components/admin/RequestBadge";
import RejectDialog from "../../src/components/admin/RejectDialog";
import Toast from "../../src/components/admin/Toast";
import { formatPrice, initialOf } from "../../src/helper/AdminHelper";

const TABS = [
  ["pending", "Waiting for approval"],
  ["approved", "Approved"],
  ["rejected", "Rejected"],
];
const DATE_HEAD = {
  pending: "Wallet balance now",
  approved: "Approved on",
  rejected: "Rejected on",
};
const REASONS = [
  "Transaction ID not found in the bank statement",
  "Amount does not match the receipt",
  "Receipt is unclear, please upload it again",
];
const TODAY = "9 Oct";

// Tailwind classes for this table (written out in full so Tailwind can find them)
const TABLE = {
  card: "overflow-hidden rounded-[20px] border border-line bg-white shadow-[0_8px_24px_rgba(122,31,43,0.08)]",
  scroll: "overflow-x-auto",
  table:
    "w-full min-w-[980px] border-collapse [&_tbody_tr:first-child_td]:border-t-0",
  th: "bg-burgundy px-4 py-[15px] text-center text-[0.78rem] font-semibold tracking-[0.03em] whitespace-nowrap text-white",
  td: "border-t border-line px-4 py-3.5 text-center align-middle text-[0.9rem]",
  row: "hover:bg-beige",
};
const BTN =
  "inline-block rounded-full border px-4 py-[7px] text-[0.8rem] font-semibold whitespace-nowrap transition-colors duration-200";
const BTN_VIEW =
  "border-burgundy bg-white text-burgundy hover:bg-burgundy hover:text-white";
const BTN_NO =
  "border-[#b3261e] bg-white text-[#b3261e] hover:bg-[#b3261e] hover:text-white";
const BTN_YES =
  "border-burgundy bg-burgundy text-white hover:border-burgundy-dark hover:bg-burgundy-dark";
const EMPTY =
  "rounded-[20px] border border-dashed border-line bg-white px-4 py-9 text-center text-[0.9rem] text-muted";

export default function TopupsList({ initial = [] }) {
  const { baseUrl, adminToken } = useContext(AppContext);

  const [rows, setRows] = useState(initial);
  const [tab, setTab] = useState("pending");
  const [dialog, setDialog] = useState(null);
  const [toast, setToast] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchTopups = async () => {
    try {
      const response = await axios.get(
        `${baseUrl}/admin/topup/viewAllRequests`,
        {
          headers: {
            Authorization: `Bearer ${adminToken}`,
          },
        },
      );
      console.log(response.data);

      const data = response.data.data.map((r) => ({
        ...r,
        name: r.amseller?.amrestaurant?.restaurant_name || "N/A",
        city: r.amseller?.amrestaurant?.address || "N/A",
        amount: Number(r.amount),
        balance: Number(r.amseller?.amrestaurant?.currentBalance) || 0,
        txn: r.transaction_id,
        requested: new Date(r.created_at).toLocaleDateString(),
        decided:
          r.status !== "pending"
            ? new Date(r.updated_at).toLocaleDateString()
            : "",
        reason: r.admin_remarks || "",
        receipt: `${baseUrl.replace(/\/api\/?$/, "")}/storage/${r.receipt_path}`,
      }));

      setRows(data);
    } catch (error) {
      console.log("Top-ups fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!adminToken) return;
    fetchTopups();
  }, [adminToken]);

  const list = rows.filter((r) => r.status === tab);
  const total = list.reduce((s, r) => s + r.amount, 0);
  const options = TABS.map(([key, label]) => ({
    key,
    label,
    count: rows.filter((r) => r.status === key).length,
  }));
  const close = () => setDialog(null);

  const decide = async (item, status, reason = "") => {
    try {
      const response = await axios.post(
        `${baseUrl}/admin/topup/updateStatus`,
        {
          id: item.id,
          status: status,
          admin_remarks: reason,
        },
        {
          headers: {
            Authorization: `Bearer ${adminToken}`,
          },
        },
      );

      if (response.data.success) {
        await fetchTopups();

        setToast(
          status === "approved"
            ? `${formatPrice(item.amount)} added to ${item.name}'s wallet`
            : `Top-up from ${item.name} rejected`,
        );

        close();
      }
    } catch (error) {
      console.log("Top-up status error:", error);
      setToast(error.response?.data?.message || "Something went wrong!");
    }
  };

  const approve = (item) => decide(item, "approved");

  const reject = (item, reason) => decide(item, "rejected", reason);

  const item = dialog?.item;

  return (
    <div className="grid gap-4">
      <FilterChips
        options={options}
        value={tab}
        onChange={setTab}
        label="Filter top-ups by status"
      />
      <p className="text-[0.88rem] text-muted">
        {list.length} {list.length === 1 ? "request" : "requests"},{" "}
        {formatPrice(total)} in total
      </p>

      {loading ? (
        <p className={EMPTY}>Loading top-up requests...</p>
      ) : list.length === 0 ? (
        <p className={EMPTY}>
          {tab === "pending"
            ? "No top-ups are waiting. New requests from restaurants will show up here."
            : `No ${tab} top-ups yet.`}
        </p>
      ) : (
        <div className={TABLE.card}>
          <div className={TABLE.scroll}>
            <table className={TABLE.table}>
              <caption className="sr-only">
                Top-up requests: {TABS.find(([k]) => k === tab)[1]}
              </caption>
              <thead>
                <tr>
                  <th scope="col" className={`${TABLE.th} w-[1%] pr-0`}>
                    <span className="sr-only">Logo</span>
                  </th>
                  <th scope="col" className={`${TABLE.th} pl-2`}>
                    Restaurant
                  </th>
                  <th scope="col" className={TABLE.th}>
                    Amount
                  </th>
                  <th scope="col" className={TABLE.th}>
                    Transaction ID
                  </th>
                  <th scope="col" className={TABLE.th}>
                    Requested
                  </th>
                  <th scope="col" className={TABLE.th}>
                    {DATE_HEAD[tab]}
                  </th>
                  {tab === "rejected" && (
                    <th scope="col" className={TABLE.th}>
                      Reason
                    </th>
                  )}
                  <th scope="col" className={TABLE.th}>
                    Receipt
                  </th>
                  <th scope="col" className={TABLE.th}>
                    {tab === "pending" ? "Action" : "Status"}
                  </th>
                </tr>
              </thead>
              <tbody>
                {list.map((r) => (
                  <tr key={r.id} className={TABLE.row}>
                    <td className={`${TABLE.td} w-[1%] pr-0`}>
                      <span className="avatar inline-grid" aria-hidden="true">
                        {initialOf(r.name)}
                      </span>
                    </td>
                    <td className={`${TABLE.td} pl-2`}>
                      <strong className="block text-[0.92rem] whitespace-nowrap">
                        {r.name}
                      </strong>
                      <small className="text-[0.75rem] text-muted">
                        {r.city}
                      </small>
                    </td>
                    <td className={TABLE.td}>
                      <span className="font-display text-[1.1rem] whitespace-nowrap text-burgundy-dark">
                        {formatPrice(r.amount)}
                      </span>
                    </td>
                    <td className={TABLE.td}>
                      <strong className="block text-[0.92rem] whitespace-nowrap">
                        {r.txn}
                      </strong>
                      <small className="text-[0.75rem] text-muted">
                        {r.method}
                      </small>
                    </td>
                    <td className={`${TABLE.td} whitespace-nowrap`}>
                      {r.requested}
                    </td>
                    <td className={`${TABLE.td} whitespace-nowrap`}>
                      {r.status === "pending"
                        ? formatPrice(r.balance)
                        : r.decided}
                    </td>
                    {tab === "rejected" && (
                      <td
                        className={`${TABLE.td} max-w-[260px] min-w-[200px] text-[0.84rem] leading-[1.45]`}
                      >
                        {r.reason}
                      </td>
                    )}
                    <td className={TABLE.td}>
                      <button
                        type="button"
                        className={`${BTN} ${BTN_VIEW}`}
                        onClick={() => setDialog({ type: "receipt", item: r })}
                        aria-label={`View receipt from ${r.name}`}
                      >
                        View receipt
                      </button>
                    </td>
                    <td className={TABLE.td}>
                      {r.status === "pending" ? (
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            className={`${BTN} ${BTN_NO}`}
                            onClick={() =>
                              setDialog({ type: "reject", item: r })
                            }
                            aria-label={`Reject top-up from ${r.name}`}
                          >
                            Reject
                          </button>
                          <button
                            type="button"
                            className={`${BTN} ${BTN_YES}`}
                            onClick={() =>
                              setDialog({ type: "approve", item: r })
                            }
                            aria-label={`Approve top-up from ${r.name}`}
                          >
                            Approve
                          </button>
                        </div>
                      ) : (
                        <RequestBadge state={r.status} />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {dialog?.type === "approve" && (
        <Dialog
          title="Approve this top-up?"
          subtitle={item.name}
          onClose={close}
          rows={[
            { label: "Top-up amount", value: formatPrice(item.amount) },
            {
              label: "Wallet balance now",
              value: formatPrice(item.balance),
            },
            {
              label: "New balance",
              value: formatPrice(item.balance + item.amount),
            },
          ]}
          note="The money is added to the wallet straight away, and the restaurant can take orders again."
          actions={
            <>
              <button
                type="button"
                className="btn btn-orange"
                onClick={() => approve(item)}
              >
                Yes, approve
              </button>
              <button type="button" className="text-btn" onClick={close}>
                Cancel
              </button>
            </>
          }
        />
      )}

      {dialog?.type === "reject" && (
        <RejectDialog
          title="Reject this top-up?"
          subtitle={`${item.name}, ${formatPrice(item.amount)}`}
          reasons={REASONS}
          onConfirm={(reason) => reject(item, reason)}
          onClose={close}
        />
      )}

      {dialog?.type === "receipt" && (
        <Dialog
          title="Payment receipt"
          subtitle={`${item.name}, ${formatPrice(item.amount)}`}
          onClose={close}
          rows={[
            { label: "Transaction ID", value: item.txn },
            { label: "Payment method", value: item.method },
          ]}
          actions={
            <button type="button" className="btn" onClick={close}>
              Close
            </button>
          }
        >
          <img
            className="mt-4 max-h-[300px] w-full rounded-2xl"
            src={item.receipt}
            alt={`Payment receipt from ${item.name}`}
          />
        </Dialog>
      )}

      <Toast message={toast} onDone={() => setToast("")} />
    </div>
  );
}
