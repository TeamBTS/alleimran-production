"use client";
import axios from "axios";
import AppContext from "../../../appcontext/AppContext";
import { useState, useEffect, useContext } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import {
  LuShieldCheck,
  LuUser,
  LuMail,
  LuPhone,
  LuStore,
  LuKeyRound,
  LuLogOut,
  LuChevronRight,
  LuSettings,
  LuChefHat,
  LuCamera,
  LuPencil,
  LuShield,
  LuLock,
} from "react-icons/lu";
import { RESTAURANT } from "../../../src/helper/SellerHelper";
import SellerModal from "../../../src/components/seller/common/SellerModal";
import SellerPageHeader from "../../../src/components/seller/common/SellerPageHeader";
import SellerBadge from "../../../src/components/seller/common/SellerBadge";
import SellerNotice from "../../../src/components/seller/common/SellerNotice";
import SellerCard from "../../../src/components/seller/common/SellerCard";
import SellerButton from "../../../src/components/seller/common/SellerButton";
import SellerChip from "../../../src/components/seller/common/SellerChip";
import SellerField from "../../../src/components/seller/common/SellerField";
import InfoItem from "../../../src/components/seller/settings/InfoItem";
import SettingsLinkCard from "../../../src/components/seller/settings/SettingsLinkCard";

export default function SellerSettings() {
  const router = useRouter();
  const {
    baseUrl,
    sellerToken,
    setSellerToken,
    setLoggedInSeller,
    setRestaurant,
  } = useContext(AppContext);
  const [modal, setModal] = useState(null); // "details" | "password" | null
  const [pw, setPw] = useState({ old: "", next: "", again: "" });
  const [msg, setMsg] = useState("");
  const [done, setDone] = useState("");

  const [acc, setAcc] = useState({
    name: "",
    email: "",
    mobile: "",
    role: "Restaurant owner",
    address: "",
  });

  const [form, setForm] = useState({
    name: "",
    email: "",
    mobile: "",
    address: "",
  });

  const initials = acc.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = () => {
    Swal.fire({
      title: "Are you sure?",
      text: "Do you want to sign out of your account?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Sign Out",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#7A1F2B",
    }).then((result) => {
      if (result.isConfirmed) {
        axios
          .post(
            `${baseUrl}/seller/auth/sellerLogout`,
            {},
            {
              headers: {
                Authorization: `Bearer ${sellerToken}`,
              },
            },
          )
          .then((response) => {
            if (response.data.success) {
              localStorage.removeItem("token");
              localStorage.removeItem("loggedInSeller");

              setSellerToken(null);
              setLoggedInSeller(null);
              setRestaurant(null);

              Swal.fire({
                title: "Signed Out!",
                text: "You have signed out successfully.",
                icon: "success",
                timer: 1500,
                showConfirmButton: false,
              }).then(() => {
                router.replace("/seller/login");
              });
            }
          })
          .catch((error) => {
            console.log(error);
            Swal.fire({
              title: "Error",
              text: "Unable to sign out. Please try again.",
              icon: "error",
            });
          });
      }
    });
  };
  const fetchProfile = () => {
    if (!sellerToken || !baseUrl) return;

    axios
      .get(`${baseUrl}/seller/profile/getMyProfile`, {
        headers: {
          Authorization: `Bearer ${sellerToken}`,
        },
      })
      .then((response) => {
        if (response.data.success) {
          console.log(response.data);
          const seller = response.data.seller;

          const sellerData = {
            name: seller.name || "",
            email: seller.email || "",
            mobile: seller.phoneNo || "",
            address: seller.address || "",
            role: "Restaurant owner",
          };

          setAcc(sellerData);
          setForm(sellerData);
        }
      })
      .catch((error) => {
        console.log(error);
      });
  };
  useEffect(() => {
    if (sellerToken && baseUrl) {
      fetchProfile();
    }
  }, [sellerToken, baseUrl]);

  const saveDetails = () => {
    const formData = new FormData();
    formData.append("name", form.name);
    formData.append("email", form.email);
    formData.append("phoneNo", form.mobile);
    formData.append("address", form.address);

    axios
      .post(`${baseUrl}/seller/profile/updateMyProfile`, formData, {
        headers: {
          Authorization: `Bearer ${sellerToken}`,
        },
      })
      .then((response) => {
        if (response.data.success) {
          fetchProfile();
          setModal(null);
          setDone("Account details updated.");
          setMsg("");
        }
      })
      .catch((error) => {
        console.log(error);
        setMsg(error.response?.data?.message || "Unable to update profile.");
      });
  };

  const savePassword = () => {
    setMsg("");
    setDone("");

    if (pw.next.length < 8) {
      return setMsg("New password must be at least 8 characters.");
    }

    if (pw.next !== pw.again) {
      return setMsg("The two new passwords do not match.");
    }

    const formData = new FormData();
    formData.append("oldPassword", pw.old);
    formData.append("newPassword", pw.next);

    axios
      .post(`${baseUrl}/seller/auth/changePassword`, formData, {
        headers: {
          Authorization: `Bearer ${sellerToken}`,
        },
      })
      .then((response) => {
        if (response.data.success) {
          setPw({ old: "", next: "", again: "" });
          setMsg("");
          setModal(null);
          setDone("Password changed successfully.");
        }
      })
      .catch((error) => {
        console.log("Change Password Error:", error.response?.data);
        setMsg(error.response?.data?.message || "Unable to change password.");
      });
  };

  return (
    <div className="w-full max-w-[1220px] pb-8">
      {/* Account Settings Banner */}
      <section className="relative isolate mb-6 min-h-[175px] overflow-hidden rounded-[24px] bg-gradient-to-r from-[#570d1b] via-[#7a1f2b] to-[#941e38] shadow-[0_10px_25px_rgba(87,31,43,.16)] sm:min-h-[195px]">
        {/* Background glow */}
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_78%_35%,rgba(245,201,108,.22),transparent_32%)]" />

        {/* Decorative circles */}
        <div className="pointer-events-none absolute -right-12 -top-24 -z-10 h-64 w-64 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute right-20 -top-16 -z-10 h-48 w-48 rounded-full border border-[#f5c96c]/15" />

        {/* Golden bottom waves */}
        <div
          className="pointer-events-none absolute -bottom-1 right-0 -z-10 h-[48px] w-[48%] bg-gradient-to-r from-[#d99735] via-[#f5c96c] to-[#f9dfa0] opacity-90"
          style={{
            clipPath:
              "polygon(0 100%, 25% 35%, 48% 65%, 72% 15%, 100% 0, 100% 100%)",
          }}
        />
        <div
          className="pointer-events-none absolute bottom-0 right-0 -z-10 h-[27px] w-[42%] bg-[#681522]"
          style={{
            clipPath: "polygon(0 100%, 35% 45%, 60% 70%, 100% 10%, 100% 100%)",
          }}
        />

        {/* Owner badge */}
        <div className="absolute right-3 top-3 z-20 sm:right-5 sm:top-5">
          <SellerBadge>
            <LuShieldCheck /> Owner account
          </SellerBadge>
        </div>

        {/* Shield illustration */}
        <div className="pointer-events-none absolute bottom-5 right-[5%] top-9 z-0 flex w-[34%] items-center justify-center sm:right-[8%] sm:w-[30%]">
          <div className="relative flex h-[110px] w-[110px] items-center justify-center sm:h-[145px] sm:w-[145px]">
            <div className="absolute inset-0 rounded-full bg-[#f5c96c]/10 blur-2xl" />

            <LuShield
              className="absolute h-full w-full text-[#f5c96c] drop-shadow-[0_5px_12px_rgba(0,0,0,.2)]"
              strokeWidth={1.5}
            />

            <LuLock
              className="relative z-10 h-[40%] w-[40%] text-[#ffe3a0] drop-shadow-[0_3px_6px_rgba(0,0,0,.25)]"
              strokeWidth={1.8}
            />

            <span className="absolute -bottom-1 -right-3 grid h-10 w-10 place-items-center rounded-xl border border-[#f5c96c]/50 bg-[#a94a24] text-[#ffdc86] shadow-lg sm:h-12 sm:w-12">
              <LuSettings size={25} />
            </span>
          </div>
        </div>

        {/* Text content */}
        <div className="relative z-10 flex min-h-[175px] max-w-[68%] flex-col justify-center px-4 py-7 sm:min-h-[195px] sm:max-w-[65%] sm:px-7 sm:py-8">
          <p className="mb-2 inline-flex w-fit items-center gap-2 rounded-full bg-[#f5c96c] px-3 py-1 text-[9px] font-extrabold uppercase tracking-[1.3px] text-[#681522] sm:text-[10px]">
            <LuSettings size={12} />
            Your Account
          </p>

          <h1 className="mb-1.5 font-[family-name:var(--seller-font-serif),Georgia,serif] text-[23px] font-semibold leading-tight tracking-tight text-white sm:text-[34px]">
            Account Settings
          </h1>

          <p className="max-w-[390px] text-[10px] leading-relaxed text-white/85 sm:text-[13px]">
            Manage your personal details, password, and account security.
          </p>
        </div>
      </section>

      {done && (
        <SellerNotice onClick={() => setDone("")} hint="(tap to dismiss)">
          {done}
        </SellerNotice>
      )}

      {/* Main Profile Card */}
      <section className="relative mb-5 overflow-hidden rounded-[24px] border border-[#f0dfd0] bg-white shadow-[0_10px_30px_rgba(87,45,24,.065)]">
        <div className="grid md:grid-cols-[218px_minmax(0,1fr)]">
          {/* Owner Profile Panel */}
          <div className="relative flex flex-row items-center gap-4 overflow-hidden bg-gradient-to-br from-[#681522] via-[#7a1f2b] to-[#941d35] px-4 py-5 text-white md:flex-col md:justify-center md:gap-3 md:px-5 md:py-7">
            <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full border border-white/10" />
            <div className="pointer-events-none absolute -bottom-16 -left-10 h-40 w-40 rounded-full border border-white/10" />

            <div className="relative flex-none">
              <div className="grid h-[72px] w-[72px] place-items-center rounded-full border-[3px] border-white/90 bg-[#f8e4d7] text-[25px] font-extrabold text-[#7a1f2b] shadow-lg md:h-[112px] md:w-[112px] md:text-[36px]">
                {initials || "S"}
              </div>

              <span className="absolute -bottom-1 -right-1 grid h-8 w-8 place-items-center rounded-full border-2 border-[#7a1f2b] bg-[#f5c96c] text-[#681522]">
                <LuCamera size={15} />
              </span>
            </div>

            <div className="relative min-w-0 flex-1 md:flex-none md:text-center">
              <h2 className="truncate text-[17px] font-bold text-white md:mt-1 md:text-[19px]">
                {acc.name || "Restaurant Owner"}
              </h2>

              <span className="mt-1.5 inline-flex rounded-full border border-white/40 bg-white/10 px-3.5 py-1 text-[10px] font-semibold text-white">
                Owner
              </span>
            </div>

            {/* Mobile Edit Button */}
            <button
              type="button"
              onClick={() => {
                setForm(acc);
                setModal("details");
              }}
              className="relative flex-none rounded-xl border border-white/50 px-3 py-2 text-[11px] font-bold text-white transition hover:bg-white/10 md:hidden"
            >
              Edit details
            </button>
          </div>

          {/* Account Information */}
          <div className="relative min-w-0 overflow-hidden p-4 sm:p-5 md:p-6">
            <LuStore
              size={145}
              className="pointer-events-none absolute -bottom-7 right-2 hidden text-[#7a1f2b]/[0.055] md:block"
            />

            <div className="relative z-10 mb-5 hidden items-center justify-between gap-3 md:flex">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[1.5px] text-[#7a1f2b]">
                  Personal Information
                </p>
                <h3 className="mt-1 text-[18px] font-bold text-[color:var(--seller-text)]">
                  Account Details
                </h3>
              </div>

              <SellerButton
                variant="ghost"
                onClick={() => {
                  setForm(acc);
                  setModal("details");
                }}
              >
                <span className="flex items-center gap-2">
                  <LuPencil size={15} />
                  Edit Details
                </span>
              </SellerButton>
            </div>

            <div className="relative z-10 grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2 md:gap-y-5">
              <InfoItem
                icon={<LuUser />}
                label="Full Name"
                value={acc.name || "Not provided"}
              />

              <InfoItem
                icon={<LuMail />}
                label="Email Address"
                value={acc.email || "Not provided"}
              />

              <InfoItem
                icon={<LuPhone />}
                label="Mobile Number"
                value={acc.mobile || "Not provided"}
              />

              <InfoItem
                icon={<LuShieldCheck />}
                label="Account Role"
                value={acc.role}
              />

              <InfoItem
                icon={<LuStore />}
                label="Address"
                value={acc.address || "Not provided"}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Password & Security */}
      <SettingsLinkCard
        icon={<LuKeyRound size={25} />}
        title="Password & Security"
        desc="Update the password you use to sign in."
        action={
          <span className="inline-flex items-center gap-2 rounded-full bg-[#7a1f2b] px-3.5 py-2.5 text-[11px] font-bold text-white transition group-hover:bg-[#681522] sm:px-5 sm:text-[12px]">
            <span className="hidden sm:inline">Change Password</span>
            <span className="sm:hidden">Change</span>
            <LuChevronRight size={16} />
          </span>
        }
        onClick={() => {
          setMsg("");
          setModal("password");
        }}
      />

      {/* Sign Out */}
      <SettingsLinkCard
        tone="hot"
        icon={<LuLogOut size={25} />}
        title="Leaving for the day?"
        desc="Sign out of your restaurant account on this device."
        action={
          <span className="inline-flex items-center gap-2 rounded-full bg-[#fff0dc] px-3.5 py-2.5 text-[11px] font-bold text-[#8b3b16] transition group-hover:bg-[#f5c96c] sm:px-5 sm:text-[12px]">
            Sign Out
            <LuChevronRight size={16} />
          </span>
        }
        onClick={handleLogout}
      />

      {/* Edit Details Modal */}
      {modal === "details" && (
        <SellerModal
          title="Edit account details"
          onClose={() => setModal(null)}
          onSubmit={saveDetails}
        >
          <SellerField
            label="Full name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
            autoFocus
          />

          <SellerField
            label="Email address"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />

          <SellerField
            label="Mobile number"
            value={form.mobile}
            onChange={(e) => setForm({ ...form, mobile: e.target.value })}
          />

          <SellerField
            label="Address"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
        </SellerModal>
      )}

      {/* Change Password Modal */}
      {modal === "password" && (
        <SellerModal
          title="Change password"
          onClose={() => setModal(null)}
          onSubmit={savePassword}
          submitLabel="Update password"
        >
          <SellerField
            label="Current password"
            type="password"
            value={pw.old}
            onChange={(e) => setPw({ ...pw, old: e.target.value })}
            required
            autoFocus
          />

          <SellerField
            label="New password"
            type="password"
            value={pw.next}
            onChange={(e) => setPw({ ...pw, next: e.target.value })}
            required
          />

          <SellerField
            label="Confirm new password"
            type="password"
            value={pw.again}
            onChange={(e) => setPw({ ...pw, again: e.target.value })}
            required
          />

          {msg && (
            <div className="-mt-1 mb-3 text-[12px] font-semibold text-[#b3261e]">
              {msg}
            </div>
          )}
        </SellerModal>
      )}
    </div>
  );
}
