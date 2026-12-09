"use client";

import axios from "axios";
import { useContext, useEffect, useState } from "react";
import { AppContext } from "../../../appcontext/AppContext";
import walletBanner from "../../../src/images/wallet-handler/wallet-requests-banner.png";

const MAX_PDF_SIZE = 10 * 1024 * 1024;
const WALLET_PROVIDERS = ["JazzCash", "Easypaisa"];
const MOBILE_REGEX = /^03\d{9}$/;

const EMPTY_FORM = {
  name: "",
  phone: "",
  email: "",
  walletType: "bank",
  walletName: "",
  acc_tittle: "",
  acc_number: "",
};

const BANNERS = {
  submitted: {
    title: "Pending review",
    text: "Your request has been sent to the admin. You can start working once it is approved.",
    className: "border-amber-200 bg-amber-50 text-amber-800",
    icon: "clock",
  },
  rejected: {
    title: "KYC Rejected",
    text: "",
    className: "border-rose-200 bg-rose-50 text-rose-800",
    icon: "alert",
  },
  approved: {
    title: "KYC Approved",
    text: "Your KYC is approved. You can update your account details and PDF below.",
    className: "border-emerald-200 bg-emerald-50 text-emerald-800",
    icon: "check",
  },
};

const inputClass = (error, extra = "") =>
  `h-12 w-full rounded-xl border bg-[#FFFAF7] px-4 text-sm text-ink outline-none transition placeholder:text-muted/70 focus:border-burgundy focus:ring-4 focus:ring-burgundy/10 ${extra} ${
    error ? "border-orange" : "border-line"
  }`;

const labelClass = "mb-2 block text-sm font-semibold text-burgundy-dark";

const formatSize = (bytes) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;

function FieldError({ message }) {
  if (!message) return null;

  return (
    <p role="alert" className="mt-1.5 text-xs font-medium text-orange-dark">
      ⚠ {message}
    </p>
  );
}

function accountRows(d) {
  const isBank = d.walletType === "bank";

  return [
    [isBank ? "Bank" : "Wallet", d.walletName],
    ["Account title", d.acc_tittle],
    [isBank ? "Account number" : "Mobile number", d.acc_number],
  ];
}

function SectionHeading({ number, title, description }) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#F9DFDE] font-display text-sm font-bold text-burgundy">
        {number}
      </span>

      <div>
        <h2 className="font-display text-lg font-bold text-burgundy-dark sm:text-xl">
          {title}
        </h2>

        {description && (
          <p className="mt-0.5 text-xs text-muted sm:text-sm">{description}</p>
        )}
      </div>
    </div>
  );
}

function StatusIcon({ type }) {
  if (type === "approved") {
    return (
      <svg
        viewBox="0 0 24 24"
        className="size-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="m8 12 3 3 5-6" />
      </svg>
    );
  }

  if (type === "rejected") {
    return (
      <svg
        viewBox="0 0 24 24"
        className="size-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="m9 9 6 6m0-6-6 6" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      className="size-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

export default function KycPage() {
  const { handlerToken, baseUrl, loggedInHandler } = useContext(AppContext);

  // Existing handler ID logic
  const handlerId = loggedInHandler?.id;

  const [handler, setHandler] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  const status = handler?.kyc_status || "pending";
  const isApproved = status === "approved";
  const showForm = status === "pending" || status === "rejected" || editing;
  const isBank = form.walletType === "bank";
  const banner = BANNERS[status];

  const savedPdfName = handler?.pdf_path
    ? handler.pdf_path.split("/").pop()
    : null;

  const pdfName = file ? file.name : isApproved ? savedPdfName : null;

  // Map backend fields into the form
  function fillForm(d) {
    setForm({
      name: d.name || "",
      phone: d.phone || "",
      email: d.email || "",
      walletType: d.walletType || "bank",
      walletName: d.walletName || "",
      acc_tittle: d.acc_tittle || "",
      acc_number: d.acc_number || "",
    });
  }

  // Fetch existing KYC
  useEffect(() => {
    if (!handlerId) {
      setPageLoading(false);
      return;
    }

    axios
      .get(`${baseUrl}/handler/kyc/getKyc/${handlerId}`, {
        headers: { Authorization: `Bearer ${handlerToken}` },
      })
      .then((response) => {
        const d = response.data.handler;
        setHandler(d);
        fillForm(d);
      })
      .catch((error) => {
        console.log(error);
      })
      .finally(() => {
        setPageLoading(false);
      });
  }, [handlerToken, handlerId]);

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });

    setErrors({
      ...errors,
      [e.target.name]: "",
    });
  }

  function changeAccountType(walletType) {
    setForm({
      ...form,
      walletType,
      walletName: walletType === "wallet" ? WALLET_PROVIDERS[0] : "",
      acc_number: "",
    });

    setErrors({
      ...errors,
      walletName: "",
      acc_number: "",
    });
  }

  function handlePdf(e) {
    const picked = e.target.files[0];
    e.target.value = "";

    if (!picked) return;

    if (picked.type !== "application/pdf") {
      return setErrors({
        ...errors,
        pdf: "Only PDF files are allowed",
      });
    }

    if (picked.size > MAX_PDF_SIZE) {
      return setErrors({
        ...errors,
        pdf: "PDF must be under 10 MB",
      });
    }

    setFile(picked);
    setErrors({
      ...errors,
      pdf: "",
    });
  }

  function validate() {
    const next = {};

    if (!isApproved) {
      if (form.name.trim().length < 3) {
        next.name = "Name must be at least 3 characters";
      }

      if (!MOBILE_REGEX.test(form.phone)) {
        next.phone = "Enter a valid number, e.g. 03001234567";
      }

      if (!form.email.includes("@")) {
        next.email = "Enter a valid email";
      }
    }

    if (isBank && !form.walletName.trim()) {
      next.walletName = "Enter your bank name";
    }

    if (form.acc_tittle.trim().length < 3) {
      next.acc_tittle = "Enter the account title";
    }

    const number = form.acc_number.replace(/\s/g, "");

    if (isBank ? number.length < 8 : !MOBILE_REGEX.test(number)) {
      next.acc_number = isBank
        ? "Enter a valid account number or IBAN"
        : "Enter a valid number, e.g. 03001234567";
    }

    if (!pdfName) {
      next.pdf = "Upload your KYC documents as a PDF";
    }

    return next;
  }

  function handleSubmit(e) {
    e.preventDefault();

    const next = validate();

    if (Object.keys(next).length) {
      return setErrors(next);
    }

    setLoading(true);

    const formData = new FormData();

    formData.append("handler_id", handlerId);
    formData.append("name", form.name);
    formData.append("phone", form.phone);
    formData.append("email", form.email);
    formData.append("walletType", form.walletType);
    formData.append("walletName", form.walletName);
    formData.append("acc_tittle", form.acc_tittle);
    formData.append("acc_number", form.acc_number.replace(/\s/g, ""));

    if (file) {
      formData.append("pdfDoc", file);
    }

    const endpoint = isApproved ? "updateKyc" : "submitKyc";

    axios
      .post(`${baseUrl}/handler/kyc/${endpoint}`, formData, {
        headers: {
          Authorization: `Bearer ${handlerToken}`,
        },
      })
      .then((response) => {
        console.log(response.data);

        const d = response.data.handler;

        setHandler(d);
        fillForm(d);
        setFile(null);
        setErrors({});
        setEditing(false);
      })
      .catch((error) => {
        console.log(error);

        setErrors({
          submit: error.response?.data?.error || "Something went wrong",
        });
      })
      .finally(() => {
        setLoading(false);
      });
  }

  function cancelEdit() {
    fillForm(handler);
    setFile(null);
    setErrors({});
    setEditing(false);
  }

  if (pageLoading) {
    return (
      <div className="mx-auto max-w-3xl animate-pulse space-y-4">
        <div className="h-40 rounded-3xl bg-[#F9E8E1]" />
        <div className="h-96 rounded-3xl bg-[#FFFAF7]" />
      </div>
    );
  }

  const sections = handler
    ? [
        !isApproved && {
          title: "Personal information",
          rows: [
            ["Name", handler.name],
            ["Phone", handler.phone],
            ["Email", handler.email],
          ],
        },
        {
          title: "Account details",
          rows: accountRows(handler),
        },
        {
          title: "KYC documents",
          rows: [["PDF file", savedPdfName]],
        },
      ].filter(Boolean)
    : [];

  return (
    <div className="mx-auto grid max-w-3xl animate-rise gap-5 pb-8 lg:gap-6">
      {/* PAGE BANNER */}
      <section className="relative isolate flex min-h-[175px] items-center overflow-hidden rounded-[28px] border border-[#F3DCD2] bg-beige px-5 py-6 shadow-[0_5px_18px_rgba(122,31,43,0.06)] sm:min-h-[195px] sm:px-8 md:min-h-[215px] md:px-10">
        <img
          src={walletBanner.src}
          alt="Wallet and coins"
          className="absolute inset-0 -z-10 h-full w-full object-cover object-center"
        />

        <div className="relative z-10 max-w-[68%] sm:max-w-[60%]">
          <span className="inline-flex items-center gap-2 rounded-full bg-burgundy px-3.5 py-2 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm sm:text-xs">
            <svg
              viewBox="0 0 24 24"
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 3 4 6v5c0 5 3.5 8.5 8 10 4.5-1.5 8-5 8-10V6l-8-3Z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
            Account Verification
          </span>

          <h1 className="mt-4 font-display text-2xl font-bold leading-tight text-burgundy-dark sm:text-3xl md:text-4xl">
            Your KYC Details
          </h1>

          <p className="mt-2 max-w-sm text-xs leading-relaxed text-ink sm:text-sm md:text-base">
            Verify your identity and payment details to activate your wallet.
          </p>
        </div>
      </section>

      {/* STATUS BANNER */}
      {banner && (
        <div
          role="status"
          className={`flex items-start gap-3 rounded-2xl border p-4 sm:p-5 ${banner.className}`}
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/70">
            <StatusIcon type={status} />
          </span>

          <div className="min-w-0">
            <p className="font-display text-base font-bold sm:text-lg">
              {banner.title}
            </p>

            <p className="mt-1 text-xs leading-relaxed sm:text-sm">
              {status === "rejected" ? handler.reason : banner.text}
            </p>
          </div>
        </div>
      )}

      {/* FORM / SAVED DETAILS CARD */}
      <div className="overflow-hidden rounded-[28px] border border-[#F0DFD9] bg-white shadow-[0_6px_22px_rgba(122,31,43,0.055)]">
        {/* CARD HEADER */}
        <div className="border-b border-[#F0DFD9] bg-[#FFFAF7] px-5 py-5 sm:px-7">
          <h2 className="font-display text-xl font-bold text-burgundy-dark sm:text-2xl">
            {showForm ? "Complete Your Details" : "Your Submitted Details"}
          </h2>

          <p className="mt-1 text-xs text-muted sm:text-sm">
            {showForm
              ? "Provide accurate information to complete your verification."
              : "Review the information submitted for your KYC verification."}
          </p>
        </div>

        <div className="p-5 sm:p-7">
          {showForm ? (
            <form onSubmit={handleSubmit} noValidate className="grid gap-8">
              {/* PERSONAL INFORMATION */}
              {!isApproved && (
                <section className="grid gap-5">
                  <SectionHeading
                    number="01"
                    title="Personal Information"
                    description="Your basic contact information"
                  />

                  <div>
                    <label htmlFor="name" className={labelClass}>
                      Full name
                    </label>

                    <input
                      id="name"
                      name="name"
                      autoComplete="name"
                      placeholder="Ahmed Khan"
                      value={form.name}
                      onChange={handleChange}
                      aria-invalid={errors.name ? "true" : "false"}
                      className={inputClass(errors.name)}
                    />

                    <FieldError message={errors.name} />
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="phone" className={labelClass}>
                        Phone number
                      </label>

                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        placeholder="03001234567"
                        value={form.phone}
                        onChange={handleChange}
                        aria-invalid={errors.phone ? "true" : "false"}
                        className={inputClass(errors.phone)}
                      />

                      <FieldError message={errors.phone} />
                    </div>

                    <div>
                      <label htmlFor="email" className={labelClass}>
                        Email address
                      </label>

                      <input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={handleChange}
                        aria-invalid={errors.email ? "true" : "false"}
                        className={inputClass(errors.email)}
                      />

                      <FieldError message={errors.email} />
                    </div>
                  </div>
                </section>
              )}

              {/* ACCOUNT DETAILS */}
              <section
                className={`grid gap-5 ${
                  isApproved ? "" : "border-t border-line pt-7"
                }`}
              >
                <SectionHeading
                  number={isApproved ? "01" : "02"}
                  title="Account Details"
                  description="Choose where you want to receive your payments"
                />

                {/* ACCOUNT TYPE SELECTOR */}
                <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[#F8EEEA] p-1.5">
                  {[
                    ["bank", "Bank Account"],
                    ["wallet", "Mobile Wallet"],
                  ].map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={form.walletType === value}
                      onClick={() => changeAccountType(value)}
                      className={`flex min-h-12 items-center justify-center gap-2 rounded-xl px-2 text-xs font-bold transition-all sm:text-sm ${
                        form.walletType === value
                          ? "bg-burgundy text-white shadow-[0_3px_10px_rgba(122,31,43,0.18)]"
                          : "text-burgundy-dark hover:bg-white"
                      }`}
                    >
                      {value === "bank" ? (
                        <svg
                          viewBox="0 0 24 24"
                          className="size-5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M3 9 12 4l9 5H3Z" />
                          <path d="M5 10v8m4-8v8m6-8v8m4-8v8M3 20h18" />
                        </svg>
                      ) : (
                        <svg
                          viewBox="0 0 24 24"
                          className="size-5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <rect x="6" y="2.5" width="12" height="19" rx="2" />
                          <path d="M10 5h4M10 18h4" />
                        </svg>
                      )}

                      {label}
                    </button>
                  ))}
                </div>

                {/* BANK NAME / WALLET */}
                {isBank ? (
                  <div>
                    <label htmlFor="walletName" className={labelClass}>
                      Bank name
                    </label>

                    <input
                      id="walletName"
                      name="walletName"
                      placeholder="e.g. HBL"
                      value={form.walletName}
                      onChange={handleChange}
                      aria-invalid={errors.walletName ? "true" : "false"}
                      className={inputClass(errors.walletName)}
                    />

                    <FieldError message={errors.walletName} />
                  </div>
                ) : (
                  <div>
                    <label htmlFor="walletName" className={labelClass}>
                      Wallet provider
                    </label>

                    <select
                      id="walletName"
                      name="walletName"
                      value={form.walletName}
                      onChange={handleChange}
                      className={inputClass(false)}
                    >
                      {WALLET_PROVIDERS.map((p) => (
                        <option key={p}>{p}</option>
                      ))}
                    </select>
                  </div>
                )}

                {/* ACCOUNT TITLE AND NUMBER */}
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="acc_tittle" className={labelClass}>
                      Account title
                    </label>

                    <input
                      id="acc_tittle"
                      name="acc_tittle"
                      placeholder="Name on the account"
                      value={form.acc_tittle}
                      onChange={handleChange}
                      aria-invalid={errors.acc_tittle ? "true" : "false"}
                      className={inputClass(errors.acc_tittle)}
                    />

                    <FieldError message={errors.acc_tittle} />
                  </div>

                  <div>
                    <label htmlFor="acc_number" className={labelClass}>
                      {isBank ? "Account number / IBAN" : "Mobile number"}
                    </label>

                    <input
                      id="acc_number"
                      name="acc_number"
                      inputMode={isBank ? "text" : "numeric"}
                      placeholder={
                        isBank ? "PK36 HABB 0000 0011 2345" : "03001234567"
                      }
                      value={form.acc_number}
                      onChange={handleChange}
                      aria-invalid={errors.acc_number ? "true" : "false"}
                      className={inputClass(errors.acc_number)}
                    />

                    <FieldError message={errors.acc_number} />
                  </div>
                </div>
              </section>

              {/* KYC DOCUMENTS */}
              <section className="grid gap-5 border-t border-line pt-7">
                <SectionHeading
                  number={isApproved ? "02" : "03"}
                  title="KYC Documents"
                  description="Upload your verification documents in PDF format"
                />

                <label
                  htmlFor="pdf"
                  className={`group flex cursor-pointer flex-col items-center gap-3 rounded-2xl border-2 border-dashed bg-[#FFFAF7] px-4 py-7 text-center transition hover:border-burgundy hover:bg-[#FCF3EF] sm:py-9 ${
                    errors.pdf ? "border-orange" : "border-[#EAD4CC]"
                  }`}
                >
                  <span className="flex size-14 items-center justify-center rounded-2xl bg-[#F9DFDE] text-burgundy transition group-hover:scale-105">
                    <svg
                      viewBox="0 0 24 24"
                      className="size-7"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10Z" />
                      <path d="M13 3v7h7M8 15h8M8 18h5" />
                    </svg>
                  </span>

                  <span className="max-w-full">
                    <span className="block break-all text-sm font-bold text-burgundy-dark">
                      {pdfName || "Upload your KYC documents"}
                    </span>

                    <span className="mt-1 block text-xs text-muted">
                      {file
                        ? formatSize(file.size)
                        : pdfName
                          ? "Current document"
                          : "Click to browse and select your PDF"}
                    </span>
                  </span>

                  <span className="rounded-full bg-burgundy px-5 py-2 text-xs font-semibold text-white transition group-hover:bg-burgundy-dark">
                    {pdfName ? "Replace PDF" : "Choose PDF"}
                  </span>

                  <input
                    id="pdf"
                    type="file"
                    accept="application/pdf"
                    onChange={handlePdf}
                    className="sr-only"
                  />
                </label>

                <div className="flex items-start gap-2 rounded-xl bg-[#F8EEEA] p-3 text-xs leading-relaxed text-muted">
                  <svg
                    viewBox="0 0 24 24"
                    className="mt-0.5 size-4 shrink-0 text-burgundy"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 11v5m0-8h.01" />
                  </svg>

                  <p>
                    Please upload one PDF containing all required documents.
                    Maximum file size is 10 MB.
                  </p>
                </div>

                <FieldError message={errors.pdf} />
              </section>

              {/* FORM ACTIONS */}
              <div className="grid gap-3 border-t border-line pt-6">
                <FieldError message={errors.submit} />

                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                  {editing && (
                    <button
                      type="button"
                      onClick={cancelEdit}
                      className="ghost-btn min-h-12 px-6"
                    >
                      Cancel
                    </button>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn min-h-12 w-full rounded-full px-8 sm:w-auto sm:min-w-52"
                  >
                    {loading
                      ? "Please wait..."
                      : isApproved
                        ? "Save changes"
                        : status === "rejected"
                          ? "Resubmit for review"
                          : "Submit for review"}
                  </button>
                </div>
              </div>
            </form>
          ) : (
            /* SAVED KYC DETAILS */
            <div className="grid gap-7">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="font-display text-lg font-bold text-burgundy-dark">
                    Verification Information
                  </h3>

                  <p className="mt-1 text-xs text-muted">
                    Your currently saved KYC details.
                  </p>
                </div>

                {isApproved && (
                  <button
                    type="button"
                    onClick={() => setEditing(true)}
                    className="flex min-h-10 items-center justify-center gap-2 rounded-full border border-burgundy/20 px-5 text-sm font-semibold text-burgundy transition hover:bg-[#F8EEEA]"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="size-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="m14 5 5 5M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16l-1 4Z" />
                    </svg>
                    Edit details
                  </button>
                )}
              </div>

              {sections.map((section, index) => (
                <section
                  key={section.title}
                  className="rounded-2xl border border-[#F0DFD9] bg-[#FFFAF7] p-4 sm:p-5"
                >
                  <div className="mb-4 flex items-center gap-2">
                    <span className="flex size-8 items-center justify-center rounded-lg bg-[#F9DFDE] font-display text-xs font-bold text-burgundy">
                      0{index + 1}
                    </span>

                    <h3 className="font-display text-base font-bold text-burgundy-dark">
                      {section.title}
                    </h3>
                  </div>

                  <dl className="grid gap-4">
                    {section.rows.map(([label, value]) => (
                      <div
                        key={label}
                        className="flex flex-col gap-1 border-b border-[#F0DFD9] pb-3 last:border-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                      >
                        <dt className="text-xs font-medium text-muted sm:text-sm">
                          {label}
                        </dt>

                        <dd className="break-all text-sm font-semibold text-ink sm:text-right">
                          {value || "—"}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </section>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* BOTTOM INFORMATION */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#F0DFD9] bg-[#FFFAF7] p-4">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#F9DFDE] text-burgundy">
          <svg
            viewBox="0 0 24 24"
            className="size-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 3 4 6v5c0 5 3.5 8.5 8 10 4.5-1.5 8-5 8-10V6l-8-3Z" />
            <path d="M12 8v4m0 4h.01" />
          </svg>
        </span>

        <div>
          <p className="text-sm font-semibold text-burgundy-dark">
            Your information is important
          </p>

          <p className="mt-1 text-xs leading-relaxed text-muted">
            Make sure your personal and payment details are accurate before
            submitting your verification.
          </p>
        </div>
      </div>
    </div>
  );
}
