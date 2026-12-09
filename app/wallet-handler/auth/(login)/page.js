"use client";

import { useContext, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import AppContext from "../../../appcontext/AppContext";

const inputClass = (error, extra = "") =>
  `h-12 w-full rounded-xl border bg-beige px-4 text-[0.95rem] outline-none transition focus:border-burgundy focus:ring-4 focus:ring-burgundy/10 ${extra} ${
    error ? "border-orange" : "border-line"
  }`;

function FieldError({ message }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-1.5 text-xs font-medium text-orange-dark">
      ⚠ {message}
    </p>
  );
}

export default function LoginPage() {
  const { baseUrl, setHandlerToken, setLoggedInHandler } =
    useContext(AppContext);
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "", form: "" });
  }

  function handleSubmit(e) {
    e.preventDefault();
    const next = {};
    if (!form.email.includes("@")) next.email = "Enter a valid email";
    if (!form.password) next.password = "Enter your password";
    if (Object.keys(next).length) return setErrors(next);

    setLoading(true);
    const formData = new FormData();
    formData.append("email", form.email);
    formData.append("password", form.password);

    axios
      .post(`${baseUrl}/handler/auth/handlerLogin`, formData)
      .then((response) => {
        console.log(response.data);
        if (response.data.success) {
          setLoggedInHandler(response.data.handler);
          setHandlerToken(response.data.token);
          localStorage.setItem(
            "loggedInHandler",
            JSON.stringify(response.data.handler),
          );
          localStorage.setItem("handlerToken", response.data.token);
          router.push("/wallet-handler/dashboard");
        }
      })
      .catch((error) => {
        console.log(error);
        setErrors(error.response?.data?.message || "Error occured.");
      })
      .finally(() => {
        setLoading(false);
      });
  }

  return (
    <>
      <div className="text-center">
        <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-burgundy font-display text-2xl text-golden shadow-lg shadow-burgundy/30">
          A
        </div>
        <h1 className="mt-4 font-display text-3xl text-burgundy-dark">
          Welcome back
        </h1>
        <p className="mt-1 text-sm text-muted">
          Log in to your wallet handler account
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-7 grid gap-4">
        {errors.form && (
          <p
            role="alert"
            className="rounded-xl bg-orange/10 px-4 py-3 text-sm font-medium text-orange-dark"
          >
            ⚠ {errors.form}
          </p>
        )}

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
            autoComplete="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={handleChange}
            aria-invalid={errors.email ? "true" : "false"}
            className={inputClass(errors.email)}
          />
          <FieldError message={errors.email} />
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-1.5 block text-sm font-semibold text-ink"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="••••••"
              value={form.password}
              onChange={handleChange}
              aria-invalid={errors.password ? "true" : "false"}
              className={inputClass(errors.password, "pr-16")}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-burgundy"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          <FieldError message={errors.password} />
        </div>

        <button type="submit" disabled={loading} className="btn mt-2 w-full">
          {loading ? "Logging in..." : "Log in"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        New here?{" "}
        <Link
          href="/wallet-handler/auth/sign-up"
          className="font-semibold text-burgundy underline"
        >
          Create an account
        </Link>
      </p>
    </>
  );
}
