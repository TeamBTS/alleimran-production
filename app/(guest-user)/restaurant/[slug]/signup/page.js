"use client";

import { Suspense, useState, useContext, useEffect } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import AppContext from "../../../../appcontext/AppContext";
import AuthLayout from "../../../../src/components/customer/AuthLayout";

function Signup() {
  const { slug } = useParams();
  const router = useRouter();
  const { baseUrl } = useContext(AppContext);
  const table = useSearchParams().get("table");

  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const query = table ? `?table=${encodeURIComponent(table)}` : "";
  const home = `/restaurant/${slug}${query}`;

useEffect(() => {
  if (localStorage.getItem("customerToken")) {
    router.replace(home);
    return;
  }

  const savedEmail = localStorage.getItem("pendingEmail");
  const expiry = localStorage.getItem("otpExpires");

  if (savedEmail && expiry) {
    if (new Date(expiry).getTime() > Date.now()) {
      const q = new URLSearchParams({ email: savedEmail });

      if (table) q.set("table", table);

      router.replace(`/restaurant/${slug}/verify-otp?${q}`);
    } else {
      localStorage.removeItem("pendingEmail");
      localStorage.removeItem("otpExpires");
    }
  }
}, [home, router, slug, table]);

  const submit = async (e) => {
    e.preventDefault();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return setError("Enter a valid email address.");
    }

    try {
      setLoading(true);
      setError("");

      const formData = new FormData();
      formData.append("email", email.trim());

      const response = await fetch(`${baseUrl}/customer/signup`, {
        method: "POST",
        headers: {
          Accept: "application/json",
        },
        body: formData,
      });

      const data = await response.json();

  if (!response.ok || !data.success) {
  setError(data.message || "Signup failed. Please try again.");
  return;
}

localStorage.setItem("pendingEmail", email.trim());
localStorage.setItem("otpExpires", data.otp_expires);

const q = new URLSearchParams({ email: email.trim() });
if (table) q.set("table", table);

router.push(`/restaurant/${slug}/verify-otp?${q}`);
    } catch (err) {
      console.error("Customer Signup Error:", err);
      setError("Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      slug={slug}
      title="Create your account"
      subtitle="Sign up once and order from your table in a few taps."
      footer={{
        text: "Already have an account?",
        href: `/restaurant/${slug}/login${query}`,
        label: "Log in",
      }}
    >
      <form onSubmit={submit} noValidate>
        <label
          htmlFor="su-email"
          className="mb-1.5 block text-[13px] font-semibold"
        >
          Email
        </label>

        <div
          className={`flex items-center overflow-hidden rounded-xl border-[1.5px] bg-white ${
            error
              ? "border-red-700 bg-red-50"
              : "border-line focus-within:border-burgundy focus-within:ring-3 focus-within:ring-burgundy/15"
          }`}
        >
          <input
            id="su-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="name@example.com"
            className="min-w-0 flex-1 bg-transparent px-3 py-3.5 text-base font-medium text-ink outline-none"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError("");
            }}
            aria-invalid={!!error}
            aria-describedby={error ? "su-err" : undefined}
          />
        </div>

        {error && (
          <p id="su-err" className="mt-2 text-[13px] text-red-700" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="btn mt-5 w-full disabled:cursor-not-allowed"
          disabled={!email.trim() || loading}
        >
          {loading ? "Creating account..." : "Create account"}
        </button>
      </form>
    </AuthLayout>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={null}>
      <Signup />
    </Suspense>
  );
}
