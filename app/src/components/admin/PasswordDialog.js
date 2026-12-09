"use client";
import { useContext, useEffect, useId, useRef, useState } from "react";
import axios from "axios";
import AppContext from "../../../appcontext/AppContext";
import Field from "./Field";

const BLANK = { cur: "", nw: "", again: "" };

const SUB = "mt-2 text-[0.88rem] leading-[1.55] text-muted";
const TITLE = "text-2xl leading-[1.2] font-semibold text-burgundy";
const MAIN = "btn w-full px-5 py-3.5 text-[0.95rem]";
const CANCEL =
  "p-2.5 text-[0.88rem] font-semibold text-burgundy underline disabled:cursor-not-allowed disabled:opacity-50";

// Step 1: confirm the current password. Step 2: choose the new one. Then a "done" screen.
// It does not close when the dark background is clicked, so typing is not lost by accident.
export default function PasswordDialog({ onClose, onChanged }) {
  const { baseUrl, adminToken } = useContext(AppContext);
  const [step, setStep] = useState("verify"); // verify | new | done
  const [v, setV] = useState(BLANK);
  const [tried, setTried] = useState(false);
  const [wrong, setWrong] = useState(false);
  const [busy, setBusy] = useState(false);
  const [fail, setFail] = useState("");
  const [show, setShow] = useState(false);
  const panel = useRef(null);
  const alive = useRef(true);
  const titleId = useId();
  const set = (k) => (e) => {
    setV({ ...v, [k]: e.target.value });
    if (k === "cur") setWrong(false);
  };

  const config = {
    headers: {
      Authorization: `Bearer ${adminToken}`,
      Accept: "application/json",
    },
  };

  useEffect(() => {
    alive.current = true;
    document.body.style.overflow = "hidden";
    return () => {
      alive.current = false;
      document.body.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && !busy && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, busy]);

  // Move focus to the first field (or the button on the last screen) whenever the step changes
  useEffect(() => {
    panel.current?.querySelector("input,button[data-main]")?.focus();
  }, [step]);

  const rules = [
    { ok: v.nw.length >= 8, text: "At least 8 characters" },
    {
      ok: v.nw.length > 0 && v.nw !== v.cur,
      text: "Different from your current password",
    },
    { ok: v.nw.length > 0 && v.nw === v.again, text: "Both passwords match" },
  ];
  const valid = rules.every((r) => r.ok);

  const errors = {
    cur:
      tried && !v.cur
        ? "Enter your current password."
        : wrong
          ? "That password is not correct."
          : "",
    nw:
      tried && v.nw.length < 8
        ? "Use at least 8 characters."
        : tried && v.nw === v.cur
          ? "Choose a password you have not used before."
          : "",
    again: tried && v.again !== v.nw ? "The two passwords do not match." : "",
  };

  const verify = async (e) => {
    e.preventDefault();
    if (!v.cur) return setTried(true);
    setBusy(true);
    setFail("");
    try {
      await axios.post(
        `${baseUrl}/admin/verifyPassword`,
        { current_password: v.cur },
        config,
      );
      if (!alive.current) return;
      setTried(false);
      setStep("new");
    } catch (err) {
      if (!alive.current) return;
      if (err.response?.status === 422) setWrong(true);
      else setFail("Something went wrong. Please try again.");
    } finally {
      if (alive.current) setBusy(false);
    }
  };

  const update = async (e) => {
    e.preventDefault();
    if (!valid) return setTried(true);
    setBusy(true);
    setFail("");
    try {
      await axios.post(
        `${baseUrl}/admin/changePassword`,
        {
          current_password: v.cur,
          password: v.nw,
          password_confirmation: v.again,
        },
        config,
      );
      if (!alive.current) return;
      onChanged();
      setTried(false);
      setStep("done");
    } catch (err) {
      if (!alive.current) return;
      setFail(
        err.response?.data?.message ||
          "Something went wrong. Please try again.",
      );
    } finally {
      if (alive.current) setBusy(false);
    }
  };

  const failBox = fail && (
    <p
      role="alert"
      className="rounded-xl bg-[#FCE9E7] px-3.5 py-3 text-[0.85rem] font-semibold text-[#B3261E]"
    >
      {fail}
    </p>
  );

  return (
    <div className="fixed inset-0 z-[80] flex animate-[fade_0.2s] items-center justify-center bg-[rgba(41,37,36,0.62)] p-4">
      <div
        ref={panel}
        className="max-h-full w-full max-w-[440px] animate-[rise_0.28s_ease] overflow-auto rounded-[26px] bg-beige px-[26px] pt-7 pb-6 shadow-[0_20px_50px_rgba(0,0,0,0.3)]"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        {step !== "done" && (
          <div className="mb-[22px]">
            <span className="text-[0.75rem] font-semibold tracking-[0.08em] text-[#B8620A] uppercase">
              {step === "verify" ? "Step 1 of 2" : "Step 2 of 2"}
            </span>
            <div className="mt-2 flex gap-1.5" aria-hidden="true">
              <i className="h-[5px] flex-1 rounded-full bg-burgundy" />
              <i
                className={`h-[5px] flex-1 rounded-full ${
                  step === "new" ? "bg-burgundy" : "bg-line"
                }`}
              />
            </div>
          </div>
        )}

        {step === "verify" && (
          <form
            className="flex flex-col gap-[18px]"
            onSubmit={verify}
            noValidate
          >
            <div>
              <h2 id={titleId} className={TITLE}>
                Confirm it is you
              </h2>
              <p className={SUB}>Enter your current password to continue.</p>
            </div>
            <Field
              id="pw-cur"
              label="Current password"
              type="password"
              value={v.cur}
              onChange={set("cur")}
              error={errors.cur}
              autoComplete="current-password"
            />
            {failBox}
            <div className="mt-0.5 flex flex-col gap-1.5">
              <button type="submit" data-main className={MAIN} disabled={busy}>
                {busy ? "Checking…" : "Continue"}
              </button>
              <button
                type="button"
                className={CANCEL}
                onClick={onClose}
                disabled={busy}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {step === "new" && (
          <form
            className="flex flex-col gap-[18px]"
            onSubmit={update}
            noValidate
          >
            <div>
              <h2 id={titleId} className={TITLE}>
                Set a new password
              </h2>
              <p className={SUB}>Pick something you have not used before.</p>
            </div>
            <Field
              id="pw-new"
              label="New password"
              type={show ? "text" : "password"}
              value={v.nw}
              onChange={set("nw")}
              error={errors.nw}
              autoComplete="new-password"
            />
            <Field
              id="pw-again"
              label="New password again"
              type={show ? "text" : "password"}
              value={v.again}
              onChange={set("again")}
              error={errors.again}
              autoComplete="new-password"
            />
            <label className="flex cursor-pointer items-center gap-2.5 text-[0.85rem] font-medium">
              <input
                type="checkbox"
                className="size-[18px] accent-burgundy"
                checked={show}
                onChange={(e) => setShow(e.target.checked)}
              />
              Show passwords
            </label>
            <ul
              className="flex flex-col gap-1.5 rounded-[14px] border border-line bg-white px-3.5 py-3"
              aria-label="Password rules"
            >
              {rules.map((r) => (
                <li
                  key={r.text}
                  className={`flex items-center gap-2.5 text-[0.85rem] ${
                    r.ok ? "font-semibold text-[#1F5F3A]" : "text-muted"
                  }`}
                >
                  <b
                    aria-hidden="true"
                    className={`grid size-5 flex-none place-items-center rounded-full ${
                      r.ok
                        ? "bg-[#E3F3EA] text-[0.75rem] font-bold text-[#1F7A47]"
                        : "bg-[#F4ECDD] text-[0.7rem] font-normal text-muted"
                    }`}
                  >
                    {r.ok ? "✓" : "○"}
                  </b>
                  <span>{r.text}</span>
                  {r.ok && <span className="sr-only"> (done)</span>}
                </li>
              ))}
            </ul>
            {failBox}
            <div className="mt-0.5 flex flex-col gap-1.5">
              <button type="submit" data-main className={MAIN} disabled={busy}>
                {busy ? "Updating…" : "Update password"}
              </button>
              <button
                type="button"
                className={CANCEL}
                onClick={onClose}
                disabled={busy}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {step === "done" && (
          <div className="flex flex-col items-center gap-3.5 text-center">
            <b
              aria-hidden="true"
              className="grid size-[60px] place-items-center rounded-full bg-orange text-[1.75rem] text-white shadow-[0_0_0_4px_var(--beige),0_0_0_6px_var(--orange)]"
            >
              ✓
            </b>
            <h2 id={titleId} className={TITLE}>
              Password updated
            </h2>
            <p className="text-[0.88rem] leading-[1.55] text-muted">
              Use your new password the next time you log in.
            </p>
            <button
              type="button"
              data-main
              className={`${MAIN} mt-1.5`}
              onClick={onClose}
            >
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
