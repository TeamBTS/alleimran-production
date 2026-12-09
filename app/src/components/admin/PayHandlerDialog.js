"use client";
import { useContext, useState } from "react";
import axios from "axios";
import Dialog from "../customer/Dialog";
import AppContext from "../../../appcontext/AppContext";
import { formatPrice } from "../../helper/AdminHelper";

const INPUT =
  "w-full rounded-[14px] border border-line bg-white px-3.5 py-3 text-[0.9rem] text-ink focus:border-burgundy focus:outline-none";
const LABEL = "text-[0.82rem] font-semibold text-burgundy-dark";
const MAX_SIZE = 5 * 1024 * 1024;

// Admin handler ko payment karta hai: amount, proof (zaroori), transaction id (optional)
export default function PayHandlerDialog({ handler, onClose, onPaid }) {
  const { baseUrl, adminToken } = useContext(AppContext);
  const owed = Number(handler.pending_payout) || 0;
  const isBank = handler.walletType === "bank";

  const [amount, setAmount] = useState(String(owed));
  const [file, setFile] = useState(null);
  const [txn, setTxn] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const paid = Number(amount) || 0;
  const remaining = Math.max(owed - paid, 0);

  const submit = () => {
    if (!Number.isInteger(paid) || paid < 1) {
      setError("Enter a valid amount.");
      return;
    }
    if (paid > owed) {
      setError(`Amount cannot be more than ${formatPrice(owed)}.`);
      return;
    }
    if (!file) {
      setError("Please upload the payment proof.");
      return;
    }
    if (file.size > MAX_SIZE) {
      setError("Proof file must be 5 MB or smaller.");
      return;
    }

    setError("");
    setSaving(true);

    const formData = new FormData();
    formData.append("handler_id", handler.id);
    formData.append("paid_amount", paid);
    formData.append("payment_proof", file);
    if (txn.trim()) formData.append("transaction_id", txn.trim());

    axios
      .post(`${baseUrl}/admin/payouts/pay`, formData, {
        headers: { Authorization: `Bearer ${adminToken}` },
      })
      .then(() => {
        onPaid(`${formatPrice(paid)} paid to ${handler.name}`);
      })
      .catch((err) => {
        console.log(err);
        setError(
          err.response?.data?.message ||
            err.response?.data?.error ||
            "Could not record the payment.",
        );
        setSaving(false);
      });
  };

  return (
    <Dialog
      title="Pay handler"
      subtitle={handler.name}
      onClose={onClose}
      actions={
        <>
          <button
            type="button"
            className="btn btn-orange disabled:cursor-not-allowed disabled:opacity-45"
            disabled={saving}
            onClick={submit}
          >
            {saving ? "Saving..." : "Confirm payment"}
          </button>
          <button
            type="button"
            className="text-btn"
            disabled={saving}
            onClick={onClose}
          >
            Cancel
          </button>
        </>
      }
    >
      <div className="mt-4 grid gap-4 text-left">
        {/* Account to pay */}
        <dl className="grid gap-1.5 rounded-2xl bg-beige px-4 py-3.5 text-[0.86rem]">
          <div className="flex justify-between gap-4">
            <dt className="text-muted">{isBank ? "Bank" : "Wallet"}</dt>
            <dd className="font-semibold">{handler.walletName || "-"}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Account title</dt>
            <dd className="min-w-0 break-words text-right font-semibold">
              {handler.acc_tittle || "-"}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted">
              {isBank ? "Account number" : "Mobile number"}
            </dt>
            <dd className="font-semibold">{handler.acc_number || "-"}</dd>
          </div>
        </dl>

        <div className="grid gap-1.5">
          <label htmlFor="pay-amount" className={LABEL}>
            Amount paid (Rs.)
          </label>
          <input
            id="pay-amount"
            type="number"
            inputMode="numeric"
            min={1}
            max={owed}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className={INPUT}
          />
          <p className="text-[0.78rem] text-muted">
            Owed: {formatPrice(owed)}. Left after this payment:{" "}
            {formatPrice(remaining)}.
          </p>
        </div>

        <div className="grid gap-1.5">
          <label htmlFor="pay-proof" className={LABEL}>
            Payment proof (screenshot or PDF)
          </label>
          <input
            id="pay-proof"
            type="file"
            accept="image/png,image/jpeg,image/webp,application/pdf"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className={`${INPUT} text-[0.84rem] file:mr-3 file:rounded-full file:border-0 file:bg-burgundy/10 file:px-3 file:py-1.5 file:text-[0.78rem] file:font-semibold file:text-burgundy`}
          />
        </div>

        <div className="grid gap-1.5">
          <label htmlFor="pay-txn" className={LABEL}>
            Transaction ID (optional)
          </label>
          <input
            id="pay-txn"
            type="text"
            maxLength={100}
            value={txn}
            onChange={(e) => setTxn(e.target.value)}
            placeholder="e.g. TXN123456"
            className={INPUT}
          />
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-[14px] border border-[#b3261e]/30 bg-[#fdf3f2] px-3.5 py-2.5 text-[0.84rem] text-[#b3261e]"
          >
            {error}
          </p>
        )}
      </div>
    </Dialog>
  );
}
