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

export default function SignupPage() {
  const { baseUrl } = useContext(AppContext);
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const next = {};
    if (form.name.trim().length < 3)
      next.name = "Name must be at least 3 characters";
    if (!form.email.includes("@")) next.email = "Enter a valid email";
    if (form.password.length < 8)
      next.password = "Password must be at least 8 characters";
    if (Object.keys(next).length) return setErrors(next);

    setLoading(true);
    // DUMMY: sign-up API call goes here
    const formData = new FormData();
    formData.append("name", form.name);
    formData.append("email", form.email);
    formData.append("password", form.password);

    axios
      .post(`${baseUrl}/handler/auth/createHandler`, formData)
      .then((response) => {
        console.log(response.data);
        if (response.data.success) {
          router.push("/wallet-handler/auth");
        }
      })
      .catch((error) => {
        console.log(error);
        setErrors(error.response.data.message || "Error occured.");
      })
      .finally(() => {
        setLoading(false);
      });

    // Account created, now log in
  }

  return (
    <>
      <div className="text-center">
        <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-burgundy font-display text-2xl text-golden shadow-lg shadow-burgundy/30">
          A
        </div>
        <h1 className="mt-4 font-display text-3xl text-burgundy-dark">
          Create your account
        </h1>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-7 grid gap-4">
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
            placeholder="Ahmed Khan"
            value={form.name}
            onChange={handleChange}
            aria-invalid={errors.name ? "true" : "false"}
            className={inputClass(errors.name)}
          />
          <FieldError message={errors.name} />
        </div>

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
              autoComplete="new-password"
              placeholder="At least 6 characters"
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
          {loading ? "Creating account..." : "Sign up"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link
          href="/wallet-handler/login"
          className="font-semibold text-burgundy underline"
        >
          Log in
        </Link>
      </p>
    </>
  );
}
