"use client";
import { useContext, useState } from "react";
import {
  LuUtensils,
  LuMail,
  LuLock,
  LuEye,
  LuEyeOff,
  LuInfo,
  LuArrowRight,
} from "react-icons/lu";
import axios from "axios";
import AppContext from "../../appcontext/AppContext";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const { baseUrl, setAdminToken } = useContext(AppContext);
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !password)
      return setErr("Please enter your email and password.");
    setErr("");
    setLoading(true);

    const formData = new FormData();
    formData.append("email", email);
    formData.append("password", password);

    axios
      .post(`${baseUrl}/admin/auth/login`, formData)
      .then((response) => {
        console.log(response.data);

        if (response.data.success) {
          localStorage.setItem("adminToken", response.data.token);
          setAdminToken(response.data.token);
          router.push("/admin");
        } else {
          setErr(response.data.message || "Wrong email or password.");
        }
      })
      .catch((error) => {
        console.log(error);
        setErr(error.response?.data?.message || "Wrong email or password.");
      })
      .finally(() => setLoading(false));
  };

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[linear-gradient(160deg,var(--burgundy)_0%,var(--burgundy-dark)_100%)] px-4 py-6">
      <span
        className="pointer-events-none absolute -top-20 -left-20 size-[260px] rounded-full bg-golden opacity-45 blur-[60px] min-[600px]:size-[360px]"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute -right-[60px] -bottom-[70px] size-[220px] rounded-full bg-orange opacity-45 blur-[60px] min-[600px]:size-[320px]"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute top-[55%] left-[60%] size-40 rounded-full bg-[#b0384a] opacity-35 blur-[60px]"
        aria-hidden="true"
      />

      <section className="relative z-[1] w-full max-w-[400px] rounded-3xl bg-white px-6 pt-9 pb-6 text-center shadow-[0_24px_60px_rgba(0,0,0,0.28)] min-[600px]:px-9 min-[600px]:pt-10 min-[600px]:pb-7">
        <div
          className="mx-auto -mt-[68px] mb-4 grid size-16 place-items-center rounded-[20px] border-4 border-beige bg-linear-to-br from-orange to-golden text-[28px] text-white shadow-[0_10px_24px_rgba(242,140,40,0.45)]"
          aria-hidden="true"
        >
          <LuUtensils />
        </div>
        <h1 className="mb-1.5 font-display text-[30px] font-normal text-burgundy">
          Welcome back
        </h1>
        <p className="mb-6 text-sm text-[#78716c]">
          Sign in to manage restaurants and requests.
        </p>

        <form onSubmit={handleSubmit} noValidate>
          <label className="mb-4 block text-left">
            <span className="mb-1.5 block text-[13px] font-semibold text-ink">
              Email
            </span>
            <div className="flex h-[50px] items-center gap-2.5 rounded-[14px] border-[1.5px] border-[#eadfc8] bg-beige px-3.5 transition-[border-color,box-shadow] duration-150 focus-within:border-orange focus-within:shadow-[0_0_0_4px_rgba(242,140,40,0.18)]">
              <LuMail
                className="shrink-0 text-lg text-burgundy"
                aria-hidden="true"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                autoComplete="username"
                aria-invalid={!!err && !email.trim()}
                className="h-full min-w-0 flex-1 border-0 bg-transparent text-[15px] text-ink outline-none placeholder:text-[#a8a29e] aria-[invalid=true]:text-[#b42318]"
              />
            </div>
          </label>

          <label className="mb-4 block text-left">
            <span className="mb-1.5 block text-[13px] font-semibold text-ink">
              Password
            </span>
            <div className="flex h-[50px] items-center gap-2.5 rounded-[14px] border-[1.5px] border-[#eadfc8] bg-beige px-3.5 transition-[border-color,box-shadow] duration-150 focus-within:border-orange focus-within:shadow-[0_0_0_4px_rgba(242,140,40,0.18)]">
              <LuLock
                className="shrink-0 text-lg text-burgundy"
                aria-hidden="true"
              />
              <input
                type={show ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                aria-invalid={!!err && !password}
                className="h-full min-w-0 flex-1 border-0 bg-transparent text-[15px] text-ink outline-none placeholder:text-[#a8a29e] aria-[invalid=true]:text-[#b42318]"
              />
              <button
                type="button"
                onClick={() => setShow(!show)}
                aria-label={show ? "Hide password" : "Show password"}
                className="grid size-8 shrink-0 place-items-center rounded-full text-lg text-[#78716c] hover:bg-burgundy/10 hover:text-burgundy"
              >
                {show ? <LuEyeOff /> : <LuEye />}
              </button>
            </div>
          </label>

          {err && (
            <div
              className="mb-4 flex items-center gap-2 rounded-xl border border-[#fecdca] bg-[#fef3f2] px-3 py-2.5 text-left text-[13px] text-[#b42318]"
              role="alert"
            >
              <LuInfo className="shrink-0" /> {err}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex h-[52px] w-full items-center justify-center gap-2 rounded-[14px] bg-linear-to-br from-burgundy to-burgundy-dark text-base font-bold text-white shadow-[0_10px_22px_rgba(122,31,43,0.35)] transition duration-150 enabled:hover:-translate-y-px enabled:hover:shadow-[0_14px_26px_rgba(122,31,43,0.4)] enabled:active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? "Signing in..." : "Sign in"}
            {!loading && <LuArrowRight />}
          </button>
        </form>

        <p className="mt-[22px] text-xs text-[#a8a29e]">
          All-e-Imran · Admin panel
        </p>
      </section>
    </main>
  );
}
