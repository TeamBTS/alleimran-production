"use client";

import { Suspense, useEffect, useRef, useState, useContext } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import AppContext from "../../../../appcontext/AppContext";
import AuthLayout from "../../../../src/components/customer/AuthLayout";

const LENGTH = 6;
const RESEND_SECONDS = 60;

const linkClass =
  "py-1 text-[13px] font-semibold text-burgundy underline cursor-pointer";

function Verify() {
  const { slug } = useParams();
  const { baseUrl } = useContext(AppContext);
  const router = useRouter();
  const params = useSearchParams();

  const email = params.get("email") || "";
  const table = params.get("table");
  const query = table ? `?table=${encodeURIComponent(table)}` : "";

  const boxes = useRef([]);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [left, setLeft] = useState(RESEND_SECONDS);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);

useEffect(() => {
  const savedEmail = localStorage.getItem("pendingEmail");
  const expiry = localStorage.getItem("otpExpires");

  if (!savedEmail || savedEmail !== email || !expiry) {
    router.replace(`/restaurant/${slug}/signup${query}`);
    return;
  }

  const expiresAt = new Date(expiry).getTime();

  const checkExpiry = () => {
    const remaining = Math.ceil((expiresAt - Date.now()) / 1000);

    if (remaining <= 0) {
      localStorage.removeItem("pendingEmail");
      localStorage.removeItem("otpExpires");

      router.replace(`/restaurant/${slug}/signup${query}`);
      return;
    }

    setLeft(remaining);
  };

  checkExpiry();

  const timer = setInterval(checkExpiry, 1000);

  return () => clearInterval(timer);
}, [email, slug, query, router]);

  const focus = (i) =>
    boxes.current[Math.max(0, Math.min(LENGTH - 1, i))]?.focus();

  const verify = async (value) => {
    if (value.length !== LENGTH || loading) return;

    try {
      setLoading(true);
      setError("");
      setNote("");

      const formData = new FormData();
      formData.append("email", email);
      formData.append("otp", value);

      const response = await fetch(`${baseUrl}/customer-verify-otp`, {
        method: "POST",
        headers: {
          Accept: "application/json",
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(data.message || "Invalid OTP. Please try again.");
        setCode("");
        focus(0);
        return;
      }

      if (!data.token) {
        setError("Email verified, but login token was not received.");
        return;
      }

      localStorage.setItem("customerToken", data.token);
      localStorage.removeItem("pendingEmail");
localStorage.removeItem("otpExpires");

      if (data.customer) {
        localStorage.setItem("loggedInCustomer", JSON.stringify(data.customer));
      }

      router.replace(`/restaurant/${slug}${query}`);
    } catch (err) {
      console.error("OTP Verification Error:", err);
      setError("Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Sends a new code through the same API that signup uses
  const resend = async () => {
    if (sending) return;

    try {
      setSending(true);
      setError("");
      setNote("");

      const formData = new FormData();
      formData.append("email", email);

      const response = await fetch(`${baseUrl}/customer/signup`, {
        method: "POST",
        headers: {
          Accept: "application/json",
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(
          data.message || "Could not resend the code. Please try again.",
        );
        return;
      }

      setCode("");
      setLeft(RESEND_SECONDS);
      setNote("A new code was sent.");
      focus(0);
    } catch (err) {
      console.error("Resend OTP Error:", err);
      setError("Unable to connect to the server. Please try again.");
    } finally {
      setSending(false);
    }
  };

  const type = (i, text) => {
    const clean = text.replace(/\D/g, "");
    if (!clean) return;
    const next = (code.slice(0, i) + clean).slice(0, LENGTH);
    setCode(next);
    setError("");
    setNote("");
    focus(i + clean.length);
    if (next.length === LENGTH) verify(next);
  };

  const onKey = (i) => (e) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      if (code[i]) setCode(code.slice(0, i) + code.slice(i + 1));
      else if (i > 0) {
        setCode(code.slice(0, i - 1) + code.slice(i));
        focus(i - 1);
      }
    } else if (e.key === "ArrowLeft") focus(i - 1);
    else if (e.key === "ArrowRight") focus(i + 1);
  };

  return (
    <AuthLayout
      slug={slug}
      title="Enter the code"
      subtitle={
        <>
          We sent a 6-digit verification code to <strong>{email}</strong>.
        </>
      }
    >
      <div
        className="flex justify-center gap-2 max-[360px]:gap-1.5"
        role="group"
        aria-label="6 digit code"
      >
        {Array.from({ length: LENGTH }, (_, i) => (
          <input
            key={i}
            ref={(el) => (boxes.current[i] = el)}
            className={`h-[54px] w-11 rounded-xl border-[1.5px] bg-white text-center text-[22px] font-bold text-ink outline-none transition max-[360px]:h-[50px] max-[360px]:w-10 ${
              error
                ? "border-red-700 bg-red-50"
                : "border-line focus:border-burgundy focus:ring-3 focus:ring-burgundy/15"
            }`}
            type="text"
            inputMode="numeric"
            autoComplete={i === 0 ? "one-time-code" : "off"}
            aria-label={`Digit ${i + 1}`}
            maxLength={LENGTH}
            value={code[i] || ""}
            onChange={(e) => type(i, e.target.value)}
            onKeyDown={onKey(i)}
            onFocus={(e) => e.target.select()}
            autoFocus={i === 0}
          />
        ))}
      </div>

      {error && (
        <p className="mt-2 text-center text-[13px] text-red-700" role="alert">
          {error}
        </p>
      )}
      {note && !error && (
        <p
          className="mt-2 text-center text-[13px] text-green-700"
          role="status"
        >
          {note}
        </p>
      )}

      <button
        type="button"
        className="btn mt-5 w-full disabled:cursor-not-allowed"
        disabled={code.length < LENGTH || loading}
        onClick={() => verify(code)}
      >
        {loading ? "Verifying..." : "Verify"}
      </button>

      <div className="mt-3.5 flex justify-between gap-3 text-[13px] text-stone-500">
        {left > 0 ? (
          <span>Resend code in {left}s</span>
        ) : (
          <button
            type="button"
            className={linkClass}
            onClick={resend}
            disabled={sending}
          >
            {sending ? "Sending..." : "Resend code"}
          </button>
        )}
        <Link href={`/restaurant/${slug}/signup${query}`} className={linkClass}>
          Change email
        </Link>
      </div>
    </AuthLayout>
  );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={null}>
      <Verify />
    </Suspense>
  );
}
