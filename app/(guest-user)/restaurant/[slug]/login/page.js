"use client";

import { Suspense, useState, useEffect, useContext } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import AppContext from "../../../../appcontext/AppContext";
import AuthLayout from "../../../../src/components/customer/AuthLayout";

function Login() {
  const { baseUrl } = useContext(AppContext);
  const { slug } = useParams();
  const router = useRouter();
  const table = useSearchParams().get("table");

  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const query = table ? `?table=${encodeURIComponent(table)}` : "";
  const home = `/restaurant/${slug}${query}`;

  useEffect(() => {
    if (localStorage.getItem("customerToken")) router.replace(home);
  }, [home, router]);

  const submit = async (e) => {
    e.preventDefault();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return setError("Enter a valid email address.");
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${baseUrl}/customer/login`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(data.message || "Login failed.");
        return;
      }

      localStorage.setItem("customerToken", data.token);
      router.replace(home);
    } catch (err) {
      console.error("Customer Login Error:", err);
      setError("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      slug={slug}
      title="Welcome back"
      subtitle="Log in with your email to order."
      footer={{
        text: "New here?",
        href: `/restaurant/${slug}/signup${query}`,
        label: "Create an account",
      }}
    >
      <form onSubmit={submit} noValidate>
        <label
          htmlFor="li-email"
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
            id="li-email"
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
            aria-describedby={error ? "li-err" : undefined}
            autoFocus
          />
        </div>

        {error && (
          <p id="li-err" className="mt-2 text-[13px] text-red-700" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="btn mt-5 w-full disabled:cursor-not-allowed"
          disabled={!email.trim() || loading}
        >
          {loading ? "Logging in..." : "Log in"}
        </button>
      </form>
    </AuthLayout>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <Login />
    </Suspense>
  );
}
