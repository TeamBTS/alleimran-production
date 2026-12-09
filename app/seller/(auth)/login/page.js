"use client";
import { useState, useContext } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import {
  LuMail,
  LuShieldCheck,
  LuEye,
  LuEyeOff,
  LuArrowRight,
} from "react-icons/lu";
import AppContext from "../../../appcontext/AppContext";
import { BRAND, RESTAURANT } from "../../../src/helper/SellerHelper";

// Is page ke words yahan edit karo.
const COPY = {
  eyebrow: "Your restaurant, right here",
  title: "Welcome back.",
  sub: `Sign in to keep the day moving at ${RESTAURANT.name}.`,
  cta: "Sign in to your dashboard",
};

// Tailwind classes (colors seedha hex me, kyunke .sa wale CSS variables ab nahi hain)
const field = "mb-4 block";
const fieldLabel = "mb-[7px] block text-xs font-bold";
const inputBox =
  "flex h-[54px] items-center gap-3 rounded-2xl border border-[#efe3d3] bg-[#fffcf7] px-3.5 transition-[border-color,box-shadow] duration-150 focus-within:border-[#f28c28] focus-within:shadow-[0_0_0_3px_rgba(242,140,40,0.15)]";
const icon = "flex-none text-lg text-[#a89d94]";
const input =
  "min-w-0 flex-1 border-0 bg-transparent text-sm font-semibold text-[#292524] outline-none placeholder:text-[#b9aea4]";
const eye =
  "grid cursor-pointer border-0 bg-transparent p-1.5 text-[19px] text-[#a89d94]";

export default function SellerLogin() {
  const router = useRouter();
  const { baseUrl, setSellerToken, setLoggedInSeller } = useContext(AppContext);

  const [f, setF] = useState({ email: "", password: "" });
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => {
    setF({ ...f, [k]: e.target.value });
    setErr("");
  };

  const loginSeller = async (e) => {
    e.preventDefault();
    setErr("");
    setNote("");
    setLoading(true);

    const formData = new FormData();
    formData.append("email", f.email);
    formData.append("password", f.password);

    try {
      const response = await axios.post(`${baseUrl}/seller-login`, formData);

      if (response.data.success) {
        const token = response.data.token;

        if (!token) {
          setErr("Login successful, but token was not received.");
          return;
        }

        localStorage.setItem("sellerToken", token);
        setSellerToken(token);

        localStorage.setItem(
          "loggedInSeller",
          JSON.stringify(response.data.seller),
        );
        setLoggedInSeller(response.data.seller);

        router.push("/seller/restaurant-profile");
      } else {
        setErr(response.data.message || "Login failed.");
      }
    } catch (error) {
      console.error("Login error:", error.response?.data || error.message);
      setErr(error.response?.data?.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={loginSeller}>
      <div className="mb-3 flex items-center gap-2.5 text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#b07a45]">
        <i className="h-px w-6 bg-[#d9b98f]" />
        {COPY.eyebrow}
      </div>
      <h1 className="mb-2 font-[family-name:var(--seller-font-serif),Georgia,serif] text-[38px] font-semibold leading-[1.05] tracking-[-0.035em] lg:text-[clamp(40px,4vw,54px)]">
        {COPY.title}
      </h1>
      <p className="mb-[22px] text-[13.5px] text-[#8a7f78]">{COPY.sub}</p>

      {err && (
        <div
          className="mb-3.5 rounded-xl bg-[#fbe3e3] px-3 py-2.5 text-[12.5px] font-semibold text-[#b3261e]"
          role="alert"
        >
          {err}
        </div>
      )}
      {note && (
        <div
          className="mb-3.5 rounded-xl bg-[#fdebd3] px-3 py-2.5 text-[12.5px] text-[#b8691a]"
          role="status"
        >
          {note}
        </div>
      )}

      <label className={field}>
        <span className={fieldLabel}>Email address</span>
        <div className={inputBox}>
          <LuMail className={icon} />
          <input
            className={input}
            type="email"
            value={f.email}
            onChange={set("email")}
            placeholder="you@yourrestaurant.pk"
            autoComplete="email"
            required
          />
        </div>
      </label>

      <label className={field}>
        <span className={fieldLabel}>Password</span>
        <div className={inputBox}>
          <LuShieldCheck className={icon} />
          <input
            className={input}
            type={show ? "text" : "password"}
            value={f.password}
            onChange={set("password")}
            placeholder="Enter your password"
            autoComplete="current-password"
            required
          />
          <button
            type="button"
            className={eye}
            onClick={() => setShow(!show)}
            aria-label={show ? "Hide password" : "Show password"}
          >
            {show ? <LuEyeOff /> : <LuEye />}
          </button>
        </div>
      </label>

      <div className="mb-5 mt-1 flex items-center justify-between gap-2.5">
        <button
          type="button"
          className="cursor-pointer border-0 bg-transparent p-0 text-[12.5px] font-bold text-[#7a1f2b]"
          onClick={() =>
            setNote(
              "Password reset by email will work once the backend is connected.",
            )
          }
        >
          Forgot password?
        </button>
      </div>

      <button
        type="submit"
        className="flex h-[54px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl border-0 bg-[#7a1f2b] text-sm font-bold !text-white shadow-[0_12px_24px_rgba(122,31,43,0.28)] active:bg-[#5e1520]"
        disabled={loading}
      >
        {loading ? "Signing in..." : COPY.cta} <LuArrowRight />
      </button>

      <div className="mt-5 text-center text-[12.5px] text-[#8a7f78]">
        New to {BRAND.name}?{" "}
        <Link href="/seller/signup" className="font-bold text-[#7a1f2b]">
          Create a partner account
        </Link>
      </div>
      <div className="mt-3.5 flex items-center justify-center gap-[7px] text-[11.5px] text-[#a89d94]">
        <LuShieldCheck className="text-[15px] text-[#d9a441]" /> Your restaurant
        account stays yours.
      </div>
    </form>
  );
}
