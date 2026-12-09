"use client";
import Link from "next/link";
import {
  formatDate,
  formatTime,
  UserIcon,
  PhoneIcon,
  CalendarIcon,
  RestaurantIcon,
  WalletIcon,
} from "./kycShared";

// Dono detail pages (restaurant + handler) ke liye shared pieces.
// Location: app/admin/approval-requests/kycDetailShared.jsx

// =====================================================
// Icons
// =====================================================
const Svg = ({ className = "h-5 w-5", children }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    {children}
  </svg>
);

export const ShieldIcon = (p) => (
  <Svg {...p}>
    <path d="M12 3 4 6v6c0 4.5 3.2 7.7 8 9 4.8-1.3 8-4.5 8-9V6l-8-3Z" />
    <path d="m9 12 2 2 4-4" />
  </Svg>
);
export const BoltIcon = (p) => (
  <Svg {...p}>
    <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />
  </Svg>
);
export const HistoryIcon = (p) => (
  <Svg {...p}>
    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
    <path d="M3 3v5h5M12 7v5l3 2" />
  </Svg>
);
export const InfoIcon = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5M12 8h.01" />
  </Svg>
);
export const ClockIcon = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </Svg>
);
export const PinIcon = (p) => (
  <Svg {...p}>
    <path d="M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11Z" />
    <circle cx="12" cy="10" r="2.5" />
  </Svg>
);
export const MailIcon = (p) => (
  <Svg {...p}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3 7 9 6 9-6" />
  </Svg>
);
export const FileIcon = (p) => (
  <Svg {...p}>
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" />
    <path d="M14 3v5h5M9 13h6M9 17h6" />
  </Svg>
);
export const CheckIcon = (p) => (
  <Svg {...p}>
    <path d="m5 12 5 5 9-10" />
  </Svg>
);
export const CloseIcon = (p) => (
  <Svg {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Svg>
);
export const DownloadIcon = (p) => (
  <Svg {...p}>
    <path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14" />
  </Svg>
);
export const ExternalIcon = (p) => (
  <Svg {...p}>
    <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
  </Svg>
);

// pages in icons ko bhi yahin se import kar sakte hain
export { UserIcon, PhoneIcon, CalendarIcon, RestaurantIcon, WalletIcon };

// =====================================================
// Constants
// =====================================================
// Approve se pehle admin ko sirf ek checkbox tick karna hai
export const CONFIRM_TEXT =
  "I have checked the documents and all the information thoroughly.";

const CARD =
  "overflow-hidden rounded-[18px] border border-line bg-white shadow-[0_8px_24px_rgba(122,31,43,0.06)]";

const LINK_BTN =
  "inline-flex items-center justify-center gap-1.5 rounded-[10px] border border-burgundy bg-white px-4 py-2 text-[0.84rem] font-semibold text-burgundy no-underline transition-colors duration-200 hover:bg-burgundy hover:text-white max-[480px]:flex-1";

// "0" / null / "" ko "—" dikhane ke liye (e.g. walletName: "0")
export const show = (v) => {
  const s = v === null || v === undefined ? "" : String(v).trim();
  return s && s !== "0" ? s : "—";
};

// =====================================================
// Page heading + back link
// =====================================================
export function PageHeading({ title, subtitle }) {
  return (
    <div className="grid gap-1">
      <Link
        href="/admin/approval-requests"
        className="justify-self-start text-[0.85rem] font-semibold text-burgundy underline"
      >
        ← All Requests
      </Link>
      <h1 className="font-display text-[1.7rem] leading-tight text-burgundy">
        {title}
      </h1>
      <p className="text-[0.86rem] text-muted">{subtitle}</p>
    </div>
  );
}

// =====================================================
// Layout: desktop par 2 columns, phone par
// Status+Actions -> Details -> Timeline+Note
// =====================================================
export function DetailLayout({ left, sideTop, sideBottom }) {
  return (
    <div className="grid gap-[18px] lg:grid-cols-[minmax(0,1fr)_360px] lg:grid-rows-[auto_1fr] lg:items-start">
      <div className="grid gap-[18px] max-lg:order-2 lg:col-start-1 lg:row-span-2 lg:row-start-1">
        {left}
      </div>
      <div className="grid gap-[18px] max-lg:order-1 lg:col-start-2 lg:row-start-1">
        {sideTop}
      </div>
      <div className="grid gap-[18px] max-lg:order-3 lg:col-start-2 lg:row-start-2">
        {sideBottom}
      </div>
    </div>
  );
}

// =====================================================
// Top card: avatar, naam, badge, contact lines, submission date
// lines = [{ Icon, text }]
// =====================================================
export function HeaderCard({ avatar, title, badge, lines, iso, coverUrl }) {
  return (
    <section className={CARD}>
      {coverUrl && (
        <div
          className="h-20 bg-cover bg-center"
          style={{ backgroundImage: `url(${coverUrl})` }}
        />
      )}
      <div className="flex flex-wrap items-center gap-4 p-4 sm:p-5">
        <div
          className="grid size-24 flex-none place-items-center overflow-hidden rounded-2xl bg-linear-to-br from-burgundy to-burgundy-dark font-display text-[2.4rem] text-golden"
          aria-hidden="true"
        >
          {avatar}
        </div>

        <div className="min-w-0 flex-[1_1_220px]">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-display text-[1.6rem] leading-tight font-normal text-burgundy">
              {title}
            </h2>
            <span className="rounded-full bg-[#fdebd3] px-3 py-0.5 text-[0.74rem] font-bold text-[#8f4e0f]">
              {badge}
            </span>
          </div>
          <ul className="mt-2 grid list-none gap-1.5 text-[0.86rem]">
            {lines.map(({ Icon, text }, i) => (
              <li
                key={i}
                className="flex items-center gap-2 [overflow-wrap:anywhere]"
              >
                <Icon className="h-4 w-4 flex-none text-burgundy" />
                {text || "—"}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex-none rounded-2xl bg-[#fbe4e3] px-5 py-3.5 text-[0.82rem]">
          <small className="flex items-center gap-1.5 text-muted">
            <CalendarIcon className="h-4 w-4 text-burgundy" />
            Submission Date
          </small>
          <strong className="mt-1 block text-[0.95rem]">
            {formatDate(iso)}
          </strong>
          <span className="text-muted">{formatTime(iso)}</span>
        </div>
      </div>
    </section>
  );
}

// =====================================================
// Left column cards (tinted header)
// =====================================================
export function InfoCard({ icon: Icon, title, children }) {
  return (
    <section className={CARD}>
      <h3 className="flex items-center gap-2.5 bg-[#fbeeed] px-5 py-3 text-[0.95rem] font-semibold text-burgundy">
        {Icon && <Icon className="h-5 w-5" />}
        {title}
      </h3>
      <div className="p-5">{children}</div>
    </section>
  );
}

// rows = [[label, value], ...]  =>  "Label : Value"
export function DetailRows({ rows }) {
  return (
    <dl className="m-0 grid gap-3.5">
      {rows.map(([label, value]) => (
        <div
          key={label}
          className="grid grid-cols-[110px_1fr] gap-x-3 text-[0.9rem] sm:grid-cols-[150px_1fr]"
        >
          <dt className="flex justify-between text-muted after:content-[':']">
            {label}
          </dt>
          <dd className="m-0 font-semibold [overflow-wrap:anywhere]">
            {show(value)}
          </dd>
        </div>
      ))}
    </dl>
  );
}

// =====================================================
// PDF document card (Open + Download)
// =====================================================
export function PdfCard({ path, url, caption, note }) {
  const name = path?.split("/").pop() || "";

  if (!path) {
    return (
      <p className="rounded-2xl border border-dashed border-line px-4 py-6 text-center text-[0.88rem] text-muted">
        No document uploaded.
      </p>
    );
  }

  return (
    <div className="grid gap-3.5">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl border border-line bg-beige p-4">
        <span
          className="grid h-[56px] w-12 flex-none place-items-center rounded-lg bg-burgundy text-[0.74rem] font-bold text-white"
          aria-hidden="true"
        >
          PDF
        </span>
        <div className="min-w-0 flex-[1_1_180px]">
          <strong className="block text-[0.92rem] [overflow-wrap:anywhere]">
            {name}
          </strong>
          <small className="text-[0.78rem] text-muted">{caption}</small>
        </div>
        <div className="flex gap-2 max-[480px]:w-full">
          <a className={LINK_BTN} href={url} target="_blank" rel="noreferrer">
            <ExternalIcon className="h-4 w-4" />
            Open
          </a>
          <a className={LINK_BTN} href={url} download={name}>
            <DownloadIcon className="h-4 w-4" />
            Download
          </a>
        </div>
      </div>
      {note && (
        <p className="rounded-xl border border-line bg-beige px-3.5 py-3 text-[0.88rem] leading-[1.5]">
          <b>Note from seller:</b> {note}
        </p>
      )}
    </div>
  );
}

// =====================================================
// Right column
// =====================================================
function SideCard({ icon: Icon, title, children }) {
  return (
    <section className={`${CARD} p-5`}>
      <h3 className="mb-4 flex items-center gap-2.5 text-[0.95rem] font-semibold text-burgundy">
        <Icon className="h-5 w-5" />
        {title}
      </h3>
      {children}
    </section>
  );
}

const STATUS_UI = {
  pending: {
    title: "Pending Review",
    text: "This request is awaiting your decision.",
    box: "border-[#f6d8a8] bg-[#fff4e0]",
    tone: "text-[#d97706]",
    Icon: ClockIcon,
  },
  modified: {
    title: "Modified - Review Needed",
    text: "This request was modified and needs your review.",
    box: "border-[#d9d4fb] bg-[#eeebff]",
    tone: "text-[#5b4bd6]",
    Icon: InfoIcon,
  },
  rejected: {
    title: "Rejected",
    text: "This request was rejected.",
    box: "border-[#f5c6c3] bg-[#fdecea]",
    tone: "text-[#b3261e]",
    Icon: CloseIcon,
  },
  approved: {
    title: "Approved",
    text: "This request was approved.",
    box: "border-[#bfe3cf] bg-[#e8f6ee]",
    tone: "text-[#1f7a4d]",
    Icon: CheckIcon,
  },
};

export function StatusCard({ status }) {
  const ui = STATUS_UI[status] || STATUS_UI.pending;
  return (
    <SideCard icon={ShieldIcon} title="KYC Status">
      <div
        className={`flex items-center gap-3.5 rounded-2xl border p-4 ${ui.box}`}
      >
        <span
          className={`grid size-11 flex-none place-items-center rounded-full border-2 border-current ${ui.tone}`}
        >
          <ui.Icon className="h-5 w-5" />
        </span>
        <div>
          <strong className={`block text-[1rem] ${ui.tone}`}>{ui.title}</strong>
          <p className="text-[0.82rem] text-muted">{ui.text}</p>
        </div>
      </div>
    </SideCard>
  );
}

const CHECKBOX =
  "m-0 grid size-6 flex-none cursor-pointer appearance-none place-items-center rounded-[7px] border-[1.5px] border-[#8a7f78] bg-white transition-colors duration-150 after:-mt-0.5 after:h-[11px] after:w-1.5 after:rotate-45 after:scale-0 after:border-0 after:border-r-[2.5px] after:border-b-[2.5px] after:border-solid after:border-white after:transition-transform after:duration-[120ms] after:content-[''] checked:border-burgundy checked:bg-burgundy checked:after:scale-100 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-orange/35";

const ACT =
  "inline-flex items-center justify-center gap-1.5 rounded-full border px-4 py-2 text-[0.82rem] font-semibold whitespace-nowrap transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50";

// canAct false ho to buttons ki jagah sirf message dikhta hai
export function ActionsCard({
  canAct,
  status,
  checked,
  onCheck,
  onApprove,
  onReject,
}) {
  return (
    <SideCard icon={BoltIcon} title="Actions">
      {canAct ? (
        <div className="grid gap-4">
          <label className="flex cursor-pointer items-start gap-3 text-[0.86rem] leading-[1.45]">
            <input
              type="checkbox"
              checked={checked}
              onChange={onCheck}
              className={CHECKBOX}
            />
            <span>{CONFIRM_TEXT}</span>
          </label>
          <div className="grid grid-cols-2 gap-2.5 max-[420px]:grid-cols-1">
            <button
              type="button"
              disabled={!checked}
              onClick={onApprove}
              className={`${ACT} border-burgundy bg-burgundy text-white shadow-[0_6px_14px_rgba(122,31,43,0.2)] enabled:hover:border-burgundy-dark enabled:hover:bg-burgundy-dark`}
            >
              <CheckIcon className="h-3.5 w-3.5 shrink-0" />
              Approve Request
            </button>
            <button
              type="button"
              onClick={onReject}
              className={`${ACT} border-[#e7a39e] bg-white text-[#b3261e] hover:bg-[#b3261e] hover:text-white`}
            >
              <CloseIcon className="h-3.5 w-3.5 shrink-0" />
              Reject Request
            </button>
          </div>
        </div>
      ) : (
        <p className="rounded-xl bg-beige px-4 py-3 text-[0.88rem] text-muted">
          No action needed. This request is already {status}.
        </p>
      )}
    </SideCard>
  );
}

// ---------- Timeline ----------
// Backend se activity log nahi aata, is liye status + created_at / updated_at se banta hai
export function buildTimeline({
  createdAt,
  updatedAt,
  status,
  reason,
  submittedText,
}) {
  const decided = status === "approved" || status === "rejected";
  const steps = [
    {
      title: "Request Submitted",
      iso: createdAt,
      text: submittedText,
      state: "done",
    },
    {
      title: "Under Review",
      iso: null,
      text: decided
        ? "Reviewed by admin."
        : "This request is now under review.",
      state: decided ? "done" : "current",
    },
  ];
  if (decided) {
    steps.push({
      title: status === "approved" ? "Approved" : "Rejected",
      iso: updatedAt,
      text:
        status === "approved"
          ? "KYC marked as verified."
          : reason
            ? `Reason: ${reason}`
            : "This request was rejected.",
      state: status,
    });
  }
  return steps;
}

const DOT = {
  done: "border-burgundy bg-burgundy",
  current: "border-burgundy bg-white",
  approved: "border-[#1f7a4d] bg-[#1f7a4d]",
  rejected: "border-[#b3261e] bg-[#b3261e]",
};

export function Timeline({ steps }) {
  return (
    <SideCard icon={HistoryIcon} title="Activity Timeline">
      <ol className="m-0 grid list-none">
        {steps.map((s, i) => (
          <li key={s.title} className="relative flex gap-3.5 pb-5 last:pb-0">
            {i < steps.length - 1 && (
              <span
                className="absolute top-5 bottom-0 left-[7px] w-px bg-line"
                aria-hidden="true"
              />
            )}
            <span
              className={`relative mt-1 size-4 flex-none rounded-full border-2 ${DOT[s.state]}`}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <strong className="block text-[0.9rem]">{s.title}</strong>
              <small className="block text-[0.78rem] text-muted">
                {s.iso ? `${formatDate(s.iso)}, ${formatTime(s.iso)}` : "—"}
              </small>
              <p className="mt-1 text-[0.8rem] text-muted [overflow-wrap:anywhere]">
                {s.text}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </SideCard>
  );
}

export function NoteCard() {
  return (
    <section className="flex items-start gap-3 rounded-[18px] border border-[#dfe3f5] bg-[#eef1fb] p-4 text-[0.84rem] leading-[1.5]">
      <InfoIcon className="mt-0.5 h-5 w-5 flex-none text-[#4a5bb8]" />
      <div>
        <strong className="block text-[#4a5bb8]">Note</strong>
        <p className="text-muted">
          Please review all details and documents carefully before taking
          action.
        </p>
      </div>
    </section>
  );
}
