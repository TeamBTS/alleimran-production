"use client";
import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import AppContext from "../../appcontext/AppContext";
import ProfileForm from "../../src/components/admin/ProfileForm";
import PaymentForm from "../../src/components/admin/PaymentForm";
import PasswordForm from "../../src/components/admin/PasswordForm";
import Toast from "../../src/components/admin/Toast";
import Dialog from "../../src/components/customer/Dialog";
import { Icon } from "../../src/components/admin/SettingsCard";

// The icon's SVG is styled from its parent, so the stroke rules live on the wrappers below
const SVG =
  "[&_svg]:fill-none [&_svg]:stroke-current [&_svg]:stroke-[1.8] [&_svg]:[stroke-linecap:round] [&_svg]:[stroke-linejoin:round]";

export default function SettingsPage() {
  const { baseUrl, adminToken, setAdminToken } = useContext(AppContext);
  const router = useRouter();

  const [admin, setAdmin] = useState(null);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [asking, setAsking] = useState(false);
  const logoutBtn = useRef(null);

  const config = {
    headers: {
      Authorization: `Bearer ${adminToken}`,
      Accept: "application/json",
    },
  };

  const clearSession = () => {
    localStorage.removeItem("adminToken");
    setAdminToken(null);
    router.replace("/admin/login");
  };

  useEffect(() => {
    if (!adminToken) return;

    axios
      .get(`${baseUrl}/admin/profile`, config)
      .then((res) => setAdmin(res.data.admin))
      .catch((e) => {
        if (e.response?.status === 401) clearSession();
        else setError("Unable to load settings.");
      });
  }, [adminToken]);

  // true = saved, false = failed (form khula rehta hai)
  const save = async (path, values, message) => {
    try {
      const res = await axios.post(`${baseUrl}/admin/${path}`, values, config);
      setAdmin(res.data.admin);
      setToast(message);
      return true;
    } catch (e) {
      if (e.response?.status === 401) clearSession();
      else setToast(e.response?.data?.message || "Unable to save.");
      return false;
    }
  };

  const closeDialog = useCallback(() => {
    setAsking(false);
    requestAnimationFrame(() => logoutBtn.current?.focus());
  }, []);

  const logout = async () => {
    try {
      await axios.post(`${baseUrl}/admin/logout`, {}, config);
    } catch (e) {
      console.log(e);
    } finally {
      clearSession();
    }
  };

  if (!admin) return <p>{error || "Loading..."}</p>;

  return (
    <div className="grid gap-5">
      <ProfileForm
        initial={{ name: admin.name || "", email: admin.email || "" }}
        onSave={(v) => save("updateProfile", v, "Profile saved")}
      />

      <PaymentForm
        initial={{
          payment_method: admin.payment_method || "",
          account_title: admin.account_title || "",
          account_number: admin.account_number || "",
          payment_instructions: admin.payment_instructions || "",
        }}
        onSave={(v) => save("updatePayment", v, "Payment details saved")}
      />

      <PasswordForm onSaved={setToast} />

      {/* logout */}
      <section
        className="flex flex-wrap items-center gap-x-4 gap-y-3.5 rounded-[22px] border border-[#F1D4D1] bg-white px-6 py-[22px] font-body shadow-[0_8px_24px_rgba(122,31,43,0.07)]"
        aria-labelledby="lo-title"
      >
        <span
          className={`grid size-[46px] flex-none place-items-center rounded-xl bg-[#FCE9E7] text-[#B3261E] [&_svg]:size-[22px] ${SVG}`}
          aria-hidden="true"
        >
          <Icon name="alert" />
        </span>
        <div className="min-w-0 flex-[1_1_220px]">
          <h2 id="lo-title" className="text-base font-semibold text-ink">
            Logout from Admin Panel
          </h2>
          <p className="mt-0.5 text-[0.84rem] text-muted">
            You will be redirected to the login page.
          </p>
        </div>
        <button
          ref={logoutBtn}
          type="button"
          onClick={() => setAsking(true)}
          className={`inline-flex items-center gap-2 rounded-xl bg-[#B3261E] px-[26px] py-3 text-[0.875rem] font-semibold text-white transition-colors duration-200 hover:bg-[#8F1D17] [&_svg]:size-[17px] ${SVG}`}
        >
          <Icon name="logout" />
          Logout
        </button>
      </section>

      {asking && (
        <Dialog
          title="Log out?"
          subtitle="You will need to sign in again"
          onClose={closeDialog}
          actions={
            <>
              <button type="button" className="btn" onClick={logout}>
                Yes, log out
              </button>
              <button
                type="button"
                className="rounded-full px-3 py-2 text-[0.875rem] font-semibold text-burgundy underline"
                autoFocus
                onClick={closeDialog}
              >
                Stay logged in
              </button>
            </>
          }
        />
      )}

      <Toast message={toast} onDone={() => setToast("")} />
    </div>
  );
}
