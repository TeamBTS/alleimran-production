"use client";
import { useState } from "react";
import Dialog from "../../Dialog ";
import FilterChips from "./FilterChips";
import RequestBadge from "./RequestBadge";
import RejectDialog from "./RejectDialog";
import Toast from "./Toast";
import { initialOf } from "../../../../helper/AdminHelper";

const TABS = [
  ["pending", "Waiting for approval"],
  ["approved", "Approved"],
  ["rejected", "Rejected"],
];
const REASONS = [
  "Business details could not be verified",
  "Phone number or email is not reachable",
  "This restaurant is already registered",
];
const TODAY = "9 Oct";

const FACT_DT = "text-[0.74rem] text-muted";
const FACT_DD = "mt-0.5 text-[0.88rem] font-semibold [overflow-wrap:anywhere]";

export default function SignupsList({ initial }) {
  const [rows, setRows] = useState(initial);
  const [tab, setTab] = useState("pending");
  const [dialog, setDialog] = useState(null); // { type: "approve" | "reject", item }
  const [toast, setToast] = useState("");

  const list = rows.filter((r) => r.status === tab);
  const options = TABS.map(([key, label]) => ({
    key,
    label,
    count: rows.filter((r) => r.status === key).length,
  }));
  const close = () => setDialog(null);
  const item = dialog?.item;

  // Replace these two with Laravel API calls later
  const decide = (it, patch, message) => {
    setRows((l) => l.map((r) => (r.id === it.id ? { ...r, ...patch } : r)));
    setToast(message);
    close();
  };
  const approve = (it) =>
    decide(it, { status: "approved", decided: TODAY }, `${it.name} approved`);
  const reject = (it, reason) =>
    decide(
      it,
      { status: "rejected", decided: TODAY, reason },
      `${it.name} rejected`,
    );

  return (
    <div className="grid gap-4">
      <FilterChips
        options={options}
        value={tab}
        onChange={setTab}
        label="Filter sign-ups by status"
      />
      <p className="text-[0.88rem] text-muted">
        {list.length} {list.length === 1 ? "request" : "requests"}
      </p>

      {list.length === 0 ? (
        <p className="rounded-[20px] border border-dashed border-line bg-white px-4 py-9 text-center text-[0.9rem] text-muted">
          {tab === "pending"
            ? "No sign-ups are waiting. New restaurants will show up here when they apply."
            : `No ${tab} sign-ups yet.`}
        </p>
      ) : (
        <div className="grid gap-3.5">
          {list.map((r) => (
            <article
              key={r.id}
              className="rounded-[20px] border border-line bg-white px-5 py-[18px] shadow-[0_8px_24px_rgba(122,31,43,0.08)]"
            >
              <div className="flex items-center gap-3">
                <span className="avatar" aria-hidden="true">
                  {initialOf(r.name)}
                </span>
                <div className="min-w-0 flex-1">
                  <strong className="block truncate text-base">{r.name}</strong>
                  <small className="text-[0.78rem] text-muted">{r.city}</small>
                </div>
                <RequestBadge state={r.status} />
              </div>

              <dl className="my-4 grid grid-cols-2 gap-x-4 gap-y-3 border-y border-dashed border-line py-3.5 min-[900px]:grid-cols-3">
                <div>
                  <dt className={FACT_DT}>Owner</dt>
                  <dd className={FACT_DD}>{r.owner}</dd>
                </div>
                <div>
                  <dt className={FACT_DT}>Phone</dt>
                  <dd className={FACT_DD}>{r.phone}</dd>
                </div>
                <div>
                  <dt className={FACT_DT}>Email</dt>
                  <dd className={FACT_DD}>{r.email}</dd>
                </div>
                <div>
                  <dt className={FACT_DT}>Food</dt>
                  <dd className={FACT_DD}>{r.cuisine}</dd>
                </div>
                <div>
                  <dt className={FACT_DT}>Tables</dt>
                  <dd className={FACT_DD}>{r.tables}</dd>
                </div>
                <div>
                  <dt className={FACT_DT}>
                    {r.status === "pending"
                      ? "Applied on"
                      : r.status === "approved"
                        ? "Approved on"
                        : "Rejected on"}
                  </dt>
                  <dd className={FACT_DD}>
                    {r.status === "pending" ? r.applied : r.decided}
                  </dd>
                </div>
              </dl>

              {r.status === "rejected" && (
                <p className="mb-3.5 rounded-[14px] border border-golden bg-[#FDF1D4] px-3.5 py-2.5 text-[0.84rem] leading-[1.45]">
                  <b>Reason:</b> {r.reason}
                </p>
              )}

              {r.status === "pending" && (
                <div className="flex flex-wrap items-center gap-3">
                  <div className="ml-auto flex items-center gap-2.5">
                    <button
                      type="button"
                      className="ghost-btn"
                      onClick={() => setDialog({ type: "reject", item: r })}
                    >
                      Reject
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => setDialog({ type: "approve", item: r })}
                    >
                      Approve
                    </button>
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {dialog?.type === "approve" && (
        <Dialog
          title="Approve this restaurant?"
          subtitle={item.name}
          onClose={close}
          rows={[
            { label: "Owner", value: item.owner },
            { label: "City", value: item.city },
            { label: "Tables", value: item.tables },
          ]}
          note="They get their vendor dashboard. Their wallet starts at Rs. 0, so they need an approved top-up before they can take orders."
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
          title="Reject this sign-up?"
          subtitle={item.name}
          reasons={REASONS}
          onConfirm={(reason) => reject(item, reason)}
          onClose={close}
        />
      )}

      <Toast message={toast} onDone={() => setToast("")} />
    </div>
  );
}
