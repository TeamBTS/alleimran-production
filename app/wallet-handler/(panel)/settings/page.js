"use client";
// Location: app/wallet-handler/(panel)/settings/page.js

import { useState, useEffect, useContext } from "react";
import Link from "next/link";
import axios from "axios";
import AppContext from "../../../appcontext/AppContext";

// kyc_status (DB) -> screen ki state. approved = active
const KYC_STATE = {
  approved: "active",
  rejected: "rejected",
  submitted: "pending",
};

const KYC_INFO = {
  active: {
    label: "Approved",
    style: "bg-emerald-50 text-emerald-700",
    text: "Your account is verified.",
    button: "View KYC",
  },
  pending: {
    label: "Under review",
    style: "bg-golden/25 text-burgundy-dark",
    text: "The admin is reviewing your documents.",
    button: "View KYC",
  },
  rejected: {
    label: "Rejected",
    style: "bg-burgundy/10 text-burgundy",
    text: "Submit your documents again.",
    button: "Resubmit KYC",
  },
  incomplete: {
    label: "Not submitted",
    style: "bg-orange/15 text-orange-dark",
    text: "Complete your KYC to start working.",
    button: "Start KYC",
  },
};

export default function SettingsPage() {
  const { baseUrl, handlerToken } = useContext(AppContext);

  const [settings, setSettings] = useState(null); // name, email, kyc_status, is_active
  const [loadError, setLoadError] = useState("");
  const [reload, setReload] = useState(0);

  // Profile
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);

  // Availability
  const [availableSaving, setAvailableSaving] = useState(false);
  const [availableError, setAvailableError] = useState("");

  // Password
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwErrors, setPwErrors] = useState({});
  const [pwError, setPwError] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [pwSaving, setPwSaving] = useState(false);
  const [pwSaved, setPwSaved] = useState(false);

  const getToken = () => handlerToken || localStorage.getItem("handlerToken");
  const authHeaders = () => ({
    Authorization: `Bearer ${getToken()}`,
    Accept: "application/json",
  });

  const kycState = KYC_STATE[settings?.kyc_status] || "incomplete";
  const kyc = KYC_INFO[kycState];
  const isActive = kycState === "active";
  const available = !!settings?.is_active;

  // page khulte hi settings lo
  useEffect(() => {
    if (!getToken()) {
      setLoadError("Please login first.");
      return;
    }

    let ignore = false;
    setLoadError("");

    axios
      .get(`${baseUrl}/handler/settings`, { headers: authHeaders() })
      .then((res) => {
        if (ignore) return;
        setSettings(res.data.settings);
        setName(res.data.settings.name);
      })
      .catch(
        (err) =>
          !ignore &&
          setLoadError(
            err.response?.data?.message || "Unable to load your settings.",
          ),
      );

    return () => {
      ignore = true;
    };
  }, [baseUrl, handlerToken, reload]);

  async function handleProfileSave(e) {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 3)
      return setNameError("Name must be at least 3 characters");

    setProfileSaving(true);
    setProfileSaved(false);

    try {
      const res = await axios.post(
        `${baseUrl}/handler/settings/profile`,
        { name: trimmed },
        { headers: authHeaders() },
      );
      setSettings(res.data.settings);
      setName(res.data.settings.name);
      setProfileSaved(true);
    } catch (err) {
      setNameError(
        err.response?.data?.errors?.name?.[0] ||
          err.response?.data?.message ||
          "Unable to update your profile.",
      );
    } finally {
      setProfileSaving(false);
    }
  }

  async function handleToggle() {
    if (!isActive || availableSaving) return;

    setAvailableSaving(true);
    setAvailableError("");

    try {
      const res = await axios.post(
        `${baseUrl}/handler/settings/availability`,
        { available: !available },
        { headers: authHeaders() },
      );
      setSettings(res.data.settings);
    } catch (err) {
      setAvailableError(
        err.response?.data?.message || "Unable to update. Please try again.",
      );
    } finally {
      setAvailableSaving(false);
    }
  }

  function handlePwChange(e) {
    setPw({ ...pw, [e.target.name]: e.target.value });
    setPwErrors({ ...pwErrors, [e.target.name]: "" });
    setPwError("");
    setPwSaved(false);
  }

  async function handlePwSave(e) {
    e.preventDefault();
    const next = {};
    if (!pw.current) next.current = "Enter your current password";
    if (pw.next.length < 6)
      next.next = "Password must be at least 6 characters";
    if (pw.confirm !== pw.next) next.confirm = "Passwords do not match";
    if (Object.keys(next).length) return setPwErrors(next);

    setPwSaving(true);
    setPwError("");
    setPwSaved(false);

    try {
      await axios.post(
        `${baseUrl}/handler/settings/password`,
        {
          current_password: pw.current,
          password: pw.next,
          password_confirmation: pw.confirm,
        },
        { headers: authHeaders() },
      );
      setPw({ current: "", next: "", confirm: "" });
      setPwSaved(true);
    } catch (err) {
      const fieldErrors = err.response?.data?.errors;

      if (fieldErrors) {
        setPwErrors({
          current: fieldErrors.current_password?.[0] || "",
          next: fieldErrors.password?.[0] || "",
          confirm: "",
        });
      } else {
        setPwError(
          err.response?.data?.message ||
            "Unable to change password. Please try again.",
        );
      }
    } finally {
      setPwSaving(false);
    }
  }

  // token aur local storage dono saaf, phir login par (full reload se context bhi reset)
  function handleLogout() {
    localStorage.clear();
    window.location.href = "/wallet-handler/login";
  }

  if (loadError)
    return (
      <div className="mx-auto max-w-4xl rounded-2xl border border-line bg-white px-4 py-8 text-center text-sm text-red-700">
        <p role="alert">{loadError}</p>
        <button
          type="button"
          onClick={() => setReload((n) => n + 1)}
          className="btn btn-sm mt-3"
        >
          Try Again
        </button>
      </div>
    );

  if (!settings)
    return <p className="py-16 text-center text-burgundy">Loading...</p>;

  return (
    <div className="mx-auto grid max-w-4xl items-start gap-4 lg:grid-cols-2 lg:gap-6">
      {/* Left column */}
      <div className="grid content-start gap-4 lg:gap-6">
        {/* Profile */}
        <section className="rounded-3xl border border-line bg-white p-5 md:p-6">
          <div className="flex items-center gap-4">
            <div className="grid size-14 flex-none place-items-center rounded-2xl bg-burgundy font-display text-2xl uppercase text-golden">
              {settings.name.charAt(0)}
            </div>
            <div className="min-w-0">
              <h2 className="truncate font-display text-xl text-burgundy-dark">
                {settings.name}
              </h2>
              <p className="truncate text-sm text-muted">{settings.email}</p>
            </div>
          </div>

          <form
            onSubmit={handleProfileSave}
            noValidate
            className="mt-5 grid gap-4 border-t border-line pt-5"
          >
            {/* Full name */}
            <div>
              <label
                htmlFor="name"
                className="mb-1.5 block text-sm font-semibold text-ink"
              >
                Full name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setNameError("");
                  setProfileSaved(false);
                }}
                aria-invalid={nameError ? "true" : "false"}
                className={`h-12 w-full rounded-xl border bg-beige px-4 text-[0.95rem] outline-none focus:border-burgundy ${
                  nameError ? "border-orange" : "border-line"
                }`}
              />
              {nameError && (
                <p
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-orange-dark"
                >
                  ⚠ {nameError}
                </p>
              )}
            </div>

            {/* Email (cannot be changed, it is the login ID) */}
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-sm font-semibold text-ink"
              >
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={settings.email}
                readOnly
                className="h-12 w-full cursor-not-allowed rounded-xl border border-line bg-line/40 px-4 text-[0.95rem] text-muted outline-none"
              />
              <p className="mt-1.5 text-xs text-muted">
                This is your login email and cannot be changed here.
              </p>
            </div>

            <button
              type="submit"
              disabled={profileSaving}
              className="btn w-full disabled:opacity-60"
            >
              {profileSaving ? "Saving..." : "Save changes"}
            </button>
            {profileSaved && (
              <p
                role="status"
                className="text-center text-xs font-medium text-emerald-700"
              >
                Profile updated.
              </p>
            )}
          </form>
        </section>

        {/* Availability */}
        <section className="rounded-3xl border border-line bg-white p-5 md:p-6">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <h2 className="font-display text-lg text-burgundy-dark">
                Accepting requests
              </h2>
              <p className="mt-1 text-sm text-muted">
                {!isActive
                  ? "You can turn this on after your KYC is approved."
                  : available
                    ? "Customers can see you in the handler list and send you withdrawal requests."
                    : "You are hidden from the handler list. Requests you already have are not affected."}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={available}
              aria-label="Accepting requests"
              disabled={!isActive || availableSaving}
              onClick={handleToggle}
              className={`relative h-7 w-12 flex-none rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${available ? "bg-burgundy" : "bg-line"}`}
            >
              <span
                className={`absolute left-0.5 top-0.5 size-6 rounded-full bg-white shadow transition-transform ${
                  available ? "translate-x-5" : ""
                }`}
              />
            </button>
          </div>
          {availableError && (
            <p
              role="alert"
              className="mt-3 text-xs font-medium text-orange-dark"
            >
              ⚠ {availableError}
            </p>
          )}
        </section>

        {/* Verification */}
        <section className="rounded-3xl border border-line bg-white p-5 md:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="font-display text-lg text-burgundy-dark">
                Verification
              </h2>
              <p className="mt-1 text-sm text-muted">{kyc.text}</p>
            </div>
            <span
              className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-[0.68rem] font-semibold ${kyc.style}`}
            >
              {kyc.label}
            </span>
          </div>
          <Link
            href="/wallet-handler/kyc"
            className="ghost-btn mt-4 w-full text-center"
          >
            {kyc.button}
          </Link>
        </section>
      </div>

      {/* Right column */}
      <div className="grid content-start gap-4 lg:gap-6">
        {/* Change password */}
        <section className="rounded-3xl border border-line bg-white p-5 md:p-6">
          <h2 className="font-display text-lg text-burgundy-dark">
            Change password
          </h2>

          <form onSubmit={handlePwSave} noValidate className="mt-4 grid gap-4">
            {/* Current password */}
            <div>
              <label
                htmlFor="current"
                className="mb-1.5 block text-sm font-semibold text-ink"
              >
                Current password
              </label>
              <input
                id="current"
                name="current"
                type={showPw ? "text" : "password"}
                autoComplete="current-password"
                value={pw.current}
                onChange={handlePwChange}
                aria-invalid={pwErrors.current ? "true" : "false"}
                className={`h-12 w-full rounded-xl border bg-beige px-4 text-[0.95rem] outline-none focus:border-burgundy ${
                  pwErrors.current ? "border-orange" : "border-line"
                }`}
              />
              {pwErrors.current && (
                <p
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-orange-dark"
                >
                  ⚠ {pwErrors.current}
                </p>
              )}
            </div>

            {/* New password */}
            <div>
              <label
                htmlFor="next"
                className="mb-1.5 block text-sm font-semibold text-ink"
              >
                New password
              </label>
              <input
                id="next"
                name="next"
                type={showPw ? "text" : "password"}
                autoComplete="new-password"
                placeholder="At least 6 characters"
                value={pw.next}
                onChange={handlePwChange}
                aria-invalid={pwErrors.next ? "true" : "false"}
                className={`h-12 w-full rounded-xl border bg-beige px-4 text-[0.95rem] outline-none focus:border-burgundy ${
                  pwErrors.next ? "border-orange" : "border-line"
                }`}
              />
              {pwErrors.next && (
                <p
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-orange-dark"
                >
                  ⚠ {pwErrors.next}
                </p>
              )}
            </div>

            {/* Confirm password */}
            <div>
              <label
                htmlFor="confirm"
                className="mb-1.5 block text-sm font-semibold text-ink"
              >
                Confirm new password
              </label>
              <input
                id="confirm"
                name="confirm"
                type={showPw ? "text" : "password"}
                autoComplete="new-password"
                value={pw.confirm}
                onChange={handlePwChange}
                aria-invalid={pwErrors.confirm ? "true" : "false"}
                className={`h-12 w-full rounded-xl border bg-beige px-4 text-[0.95rem] outline-none focus:border-burgundy ${
                  pwErrors.confirm ? "border-orange" : "border-line"
                }`}
              />
              {pwErrors.confirm && (
                <p
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-orange-dark"
                >
                  ⚠ {pwErrors.confirm}
                </p>
              )}
            </div>

            <label className="flex items-center gap-2 text-sm text-muted">
              <input
                type="checkbox"
                checked={showPw}
                onChange={(e) => setShowPw(e.target.checked)}
                className="size-4 accent-burgundy"
              />
              Show passwords
            </label>

            {pwError && (
              <p role="alert" className="text-xs font-medium text-red-700">
                {pwError}
              </p>
            )}

            <button
              type="submit"
              disabled={pwSaving}
              className="btn w-full disabled:opacity-60"
            >
              {pwSaving ? "Updating..." : "Update password"}
            </button>
            {pwSaved && (
              <p
                role="status"
                className="text-center text-xs font-medium text-emerald-700"
              >
                Password changed.
              </p>
            )}
          </form>
        </section>

        {/* Log out */}
        <button
          type="button"
          onClick={handleLogout}
          className="rounded-full border border-burgundy bg-white px-5 py-[13px] text-center font-semibold text-burgundy transition-colors hover:bg-burgundy hover:text-white"
        >
          Log out
        </button>
      </div>
    </div>
  );
}
