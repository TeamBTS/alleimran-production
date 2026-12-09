"use client";
import { useContext, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { LuCheck, LuClock, LuInfo, LuPencil } from "react-icons/lu";
import {
  REST,
  OWNER,
  STEPS,
  HEAD,
  STATUS,
  KYC_ALLOWED,
  KYC_MAX_MB,
  IMG_MAX_MB,
  TYPES,
  validate,
} from "../../../src/helper/SellerHelper";

import StepDetails from "../../../src/components/seller/restaurantProfile/StepDetails";
import StepDocuments from "../../../src/components/seller/restaurantProfile/StepDocuments";
import StepReview from "../../../src/components/seller/restaurantProfile/StepReview";
import ReviewSummary from "../../../src/components/seller/restaurantProfile/ReviewSummary";
import ProfileView from "../../../src/components/seller/restaurantProfile/ProfileView";
import ProfileEdit from "../../../src/components/seller/restaurantProfile/ProfileEdit";
import AppContext from "../../../appcontext/AppContext";

// API -> form shape. r null ho to khali form.
const toForm = (r) => ({
  ownerName: r?.amseller?.name || "",
  ownerPhone: r?.amseller?.phoneNo || "",
  ownerCity: r?.amseller?.address || "",
  restName: r?.restaurant_name || "",
  restPhone: r?.phoneNo || "",
  street: r?.address || "",
  city: r?.city || "",
  desc: r?.description || "",
});
const EMPTY = toForm(null);
const fileName = (p) => (p ? p.split("/").pop() : "");
const fmtDate = (d) =>
  d
    ? new Date(d).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "";

// status chip ke colors (tone = STATUS se aata hai)
const CHIP = {
  orange: "bg-[#fdebd3] text-[#a85d14]",
  green: "bg-[#e0f3ea] text-[#1f7a4d]",
  red: "bg-[#fbe4e1] text-[#b3261e]",
};

const bannerBox = "flex items-start gap-3 rounded-2xl border px-4 py-3.5 ";
const bannerTile =
  "grid h-[38px] w-[38px] flex-none place-items-center rounded-xl bg-white/70 text-lg text-[color:var(--seller-primary)]";
const bannerB = "mb-0.5 block text-sm";
const bannerP =
  "text-[13px] leading-normal text-[color:var(--seller-text)] opacity-80";

export default function RestaurantProfile() {
  const { baseUrl, baseUrlForFile, loggedInSeller, sellerToken } =
    useContext(AppContext);

  // saved (backend)
  const [restaurantData, setRestaurantData] = useState(null);
  const [fetching, setFetching] = useState(true);

  // form (typing)
  const [form, setForm] = useState(EMPTY);
  const [logo, setLogo] = useState(null);
  const [doc, setDoc] = useState(null);
  const [note, setNote] = useState("");

  // ui
  const [step, setStep] = useState(0);
  const [editing, setEditing] = useState(false);
  const [tried, setTried] = useState(false);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [agree, setAgree] = useState({ terms: false, kyc: false });

  const onChange = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  /* ---------- derived from backend ---------- */
  const r = restaurantData;
  const saved = useMemo(() => toForm(r), [r]);

  const status = r?.kyc_status || "draft";
  const reason = r?.reject_reason || "";
  const submitted = fmtDate(r?.created_at);

  const setup = status === "draft" || status === "rejected";
  // "modified" = approved restaurant jisne edit kiya hai, wo bhi live hai
  const approved = status === "approved" || status === "modified";
  const [label, tone] = STATUS[status];

  /* ---------- file urls ---------- */
  const fileUrl = (p) => (p ? `${baseUrlForFile}/${p}` : "");
  // string = server path, File = naya chuna hua
  const preview = (f) =>
    !f ? "" : typeof f === "string" ? fileUrl(f) : URL.createObjectURL(f);

  const logoUrl = useMemo(() => preview(logo), [logo, baseUrlForFile]);

  /* ---------- fetch ---------- */
  const getRestaurant = () => {
    if (!loggedInSeller || !sellerToken) return;

    setFetching(true);

    axios
      .get(`${baseUrl}/seller/restaurant/viewRestaurant`, {
        params: { id: loggedInSeller.id },
        headers: {
          Authorization: `Bearer ${sellerToken}`,
          Accept: "application/json",
        },
      })
      .then((res) => {
        console.log(res.data);
        setRestaurantData(res.data.restaurant);

        if (res.data.restaurant?.kyc_status === "rejected") {
          const d = res.data.restaurant;
          setForm(toForm(d));
          setLogo(d.logo_path);
        }
      })
      .catch((e) => console.log(e))
      .finally(() => setFetching(false));
  };

  useEffect(() => {
    if (!sellerToken && !loggedInSeller) return;

    getRestaurant();
  }, [sellerToken, loggedInSeller]);

  /* ---------- helpers ---------- */
  const hasBadFields = (withOwner) =>
    (withOwner ? OWNER.some((f) => validate(f, form[f.k])) : false) ||
    REST.some((f) => validate(f, form[f.k]));

  const go = (n) => {
    setStep(n);
    setTried(false);
    setErr("");
    try {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {}
  };

  // curried hi rakha hai (pickImg("logo")(e)), taake StepDetails / ProfileEdit ka purana call na tute.
  // ab sirf logo hai, isliye argument ignore hota hai.
  const pickImg = () => (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    if (!f.type.startsWith("image/"))
      return setErr("Please choose an image file.");
    if (f.size > IMG_MAX_MB * 1048576)
      return setErr(`Images must be ${IMG_MAX_MB} MB or smaller.`);
    setLogo(f);
    setErr("");
  };

  // curried hi rakha hai (pickDoc()(e)), taake StepDocuments ka purana pickDoc(x) call na tute
  const pickDoc = () => (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    const ext = f.name.split(".").pop().toLowerCase();
    if (!KYC_ALLOWED.includes(ext))
      return setErr(`Only ${TYPES} files are accepted.`);
    if (f.size > KYC_MAX_MB * 1048576)
      return setErr(`File must be ${KYC_MAX_MB} MB or smaller.`);
    setDoc(f);
    setErr("");
  };

  /* ---------- setup flow ---------- */
  const next0 = (e) => {
    e.preventDefault();
    setTried(true);
    if (hasBadFields(true) || !logo)
      return setErr("Please fix the highlighted fields.");
    go(1);
  };
  const next1 = (e) => {
    e.preventDefault();
    if (!doc) return setErr("Upload your documents to continue.");
    go(2);
  };

  const submit = () => {
    if (hasBadFields(true) || !logo) {
      go(0);
      setTried(true);
      return setErr("Some details are missing. Please check them.");
    }

    if (!doc) {
      go(1);
      return setErr("Upload your documents to continue.");
    }

    if (!agree.terms || !agree.kyc)
      return setErr("Please tick both boxes to submit.");

    const fd = new FormData();
    fd.append("sellerId", loggedInSeller.id);

    // owner
    fd.append("ownerName", form.ownerName);
    fd.append("owner_phoneNo", form.ownerPhone);
    fd.append("owner_address", form.ownerCity);

    // restaurant
    fd.append("restaurant_name", form.restName);
    fd.append("res_phoneNo", form.restPhone);
    fd.append("res_address", form.street);
    fd.append("res_city", form.city);
    fd.append("description", form.desc);

    fd.append(
      "slug",
      form.restName
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, ""),
    );

    // approval request
    fd.append("req_type", "new");
    fd.append("note", note);

    // files (rejected prefill me logo string ho sakta hai, to sirf nayi File bhejo)
    if (logo instanceof File) fd.append("logo", logo);
    fd.append("docPdf", doc);

    setLoading(true);
    setErr("");

    axios
      .post(`${baseUrl}/seller/restaurant/addRestaurant`, fd, {
        headers: {
          Authorization: `Bearer ${sellerToken}`,
          Accept: "application/json",
        },
      })
      .then(() => {
        setAgree({ terms: false, kyc: false });
        getRestaurant();
      })
      .catch((e) => {
        console.log("STATUS:", e.response?.status);
        console.log("BACKEND ERROR:", e.response?.data);

        setErr(
          e.response?.data?.error ||
            e.response?.data?.message ||
            "Something went wrong.",
        );
      })
      .finally(() => setLoading(false));
  };

  /* ---------- edit mode (approved) ---------- */
  const startEdit = () => {
    setForm(saved);
    setLogo(r.logo_path);
    setDoc(null);
    setTried(false);
    setErr("");
    setEditing(true);
  };
  const cancelEdit = () => {
    setDoc(null); // chuna hua naya PDF discard
    setTried(false);
    setEditing(false);
    setErr("");
  };
  const save = (e) => {
    e.preventDefault();
    setTried(true);
    if (hasBadFields(false) || !logo)
      return setErr("Please fix the highlighted fields.");
    if (loading) return; // double click se bachne ke liye

    const fd = new FormData();
    fd.append("id", r.id);
    fd.append("restaurant_name", form.restName);
    fd.append("res_phoneNo", form.restPhone);
    fd.append("res_address", form.street);
    fd.append("res_city", form.city);
    fd.append("description", form.desc);

    // sirf nayi chuni hui files bhejo (string = purani server path, wo nahi bhejni)
    if (logo instanceof File) fd.append("logo", logo);
    if (doc instanceof File) fd.append("docPdf", doc);

    setLoading(true);
    setErr("");
    axios
      .post(`${baseUrl}/seller/restaurant/editResDetails`, fd, {
        headers: {
          Authorization: `Bearer ${sellerToken}`,
          Accept: "application/json",
        },
      })
      .then((res) => {
        console.log(res.data);
        if (res.data.success) {
          setDoc(null);
          setEditing(false);
          setTried(false);
          getRestaurant(); // status "modified" server se aa jayega
        } else {
          setErr(res.data.message || "Something went wrong. Try again.");
        }
      })
      .catch((e) =>
        setErr(e.response?.data?.message || "Something went wrong. Try again."),
      )
      .finally(() => setLoading(false));
  };

  /* ---------- header text ---------- */
  const title = setup
    ? HEAD[step][0]
    : status === "pending"
      ? "Under review"
      : editing
        ? "Edit profile"
        : "Your restaurant";
  const sub = setup
    ? HEAD[step][1]
    : status === "pending"
      ? "We are checking your documents."
      : editing
        ? "Update what your guests see."
        : "This is how your restaurant appears to guests.";

  const rootCls =
    "mx-auto flex flex-col gap-4 text-[color:var(--seller-text)] " +
    (approved ? "max-w-[1040px]" : "max-w-[720px]");

  if (fetching && !r) return <div className={rootCls}>Loading...</div>;

  const summaryProps = { values: form, logo, doc, note };
  const savedProps = r && {
    values: saved,
    logo: r.logo_path,
    doc: r.doc_path && { name: "KYC Document" },
    note: r?.note,
  };

  return (
    <div className={rootCls}>
      {/* ---------------- header ---------------- */}
      <header className="flex flex-col gap-3">
        {setup ? (
          <div className="rounded-[20px] border border-[#f0dfd2] bg-[linear-gradient(120deg,#fffaf5,#fff3e9)] px-4 py-4 sm:px-5 sm:py-5">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[color:var(--seller-primary)]">
                Restaurant onboarding
              </span>

              <span
                className={
                  "inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold " +
                  (CHIP[tone] || "bg-[#f1ebe6] text-[#6b625c]")
                }
              >
                {label}
              </span>
            </div>

            <h1 className="font-[family-name:var(--seller-font-serif),Georgia,serif] text-[26px] font-medium leading-tight tracking-[-0.02em] text-[color:var(--seller-text)] sm:text-[30px]">
            {step === 0
  ? "Register Your Restaurant"
  : title}

              
            </h1>

          <p className="mt-1.5 max-w-[540px] text-[13px] leading-relaxed text-[color:var(--seller-muted)]">
  {step === 0
    ? "Register your restaurant and submit the required documents for verification. Once approved, you'll get access to the full seller dashboard."
    : sub}
</p>
          </div>
        ) : (
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-[color:var(--seller-primary)]">
                Restaurant profile
              </div>

              <h1 className="my-1 font-[family-name:var(--seller-font-serif),Georgia,serif] text-[28px] font-medium leading-[1.15] tracking-[-0.01em] md:text-[32px]">
                {title}
              </h1>

              <p className="text-[13px] leading-normal text-[color:var(--seller-muted)]">
                {sub}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span
                className={
                  "inline-flex items-center rounded-full px-[11px] py-[5px] text-xs font-bold " +
                  (CHIP[tone] || "bg-[#f1ebe6] text-[#6b625c]")
                }
              >
                {label}
              </span>

              {approved && !editing && (
                <button
                  className="inline-flex h-[38px] cursor-pointer items-center justify-center gap-2 rounded-[14px] bg-[color:var(--seller-primary)] px-3.5 text-[13px] font-bold !text-white shadow-[0_8px_16px_rgba(122,31,43,0.2)] hover:bg-[color:var(--seller-primary-dark)]"
                  onClick={startEdit}
                >
                  <LuPencil /> Edit
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* ---------------- banners ---------------- */}
      {status === "rejected" && (
        <div className={bannerBox + "border-[#f2c9c4] bg-[#fbe4e1]"}>
          <span className={bannerTile}>
            <LuInfo />
          </span>
          <div>
            <b className={bannerB}>We couldn’t verify your documents</b>
            <p className={bannerP}>
              {reason ||
                "Please check your details and documents, then submit again."}
            </p>
          </div>
        </div>
      )}
      {status === "pending" && (
        <div
          className={
            bannerBox + "border-[color:var(--seller-line)] bg-[#fdebd3]"
          }
        >
          <span className={bannerTile}>
            <LuClock />
          </span>
          <div>
            <b className={bannerB}>Received on {submitted}</b>
            <p className={bannerP}>
              You can’t edit while we review. We’ll update this page once it’s
              checked.
            </p>
          </div>
        </div>
      )}

      {/* ---------------- setup: 3 steps ---------------- */}
      {setup && (
        <>
          <ol
            className="m-0 flex list-none items-start rounded-2xl border border-[color:var(--seller-line)] bg-[color:var(--seller-white)] px-2 py-3 sm:px-5 sm:py-4"
            aria-label="Setup progress"
          >
            {STEPS.map((s, i) => {
              const done = i < step;
              const now = i === step;

              return (
                <li
                  key={s}
                  className="relative flex flex-1 flex-col items-center text-center"
                  aria-current={now ? "step" : undefined}
                >
                  <div className="flex w-full items-center">
                    {i > 0 && (
                      <div
                        className={
                          "h-[2px] flex-1 " +
                          (done || now
                            ? "bg-[color:var(--seller-primary)]"
                            : "bg-[color:var(--seller-line)]")
                        }
                      />
                    )}

                    <span
                      className={
                        "grid h-8 w-8 flex-none place-items-center rounded-full border-2 text-xs font-bold " +
                        (done
                          ? "border-[color:var(--seller-primary)] bg-[color:var(--seller-primary)] text-white"
                          : now
                            ? "border-[color:var(--seller-primary)] bg-white text-[color:var(--seller-primary)] shadow-[0_0_0_4px_#f5e8e3]"
                            : "border-[color:var(--seller-line)] bg-white text-[color:var(--seller-muted)]")
                      }
                    >
                      {done ? <LuCheck size={15} /> : i + 1}
                    </span>

                    {i < STEPS.length - 1 && (
                      <div
                        className={
                          "h-[2px] flex-1 " +
                          (done
                            ? "bg-[color:var(--seller-primary)]"
                            : "bg-[color:var(--seller-line)]")
                        }
                      />
                    )}
                  </div>

                  <span
                    className={
                      "mt-2 text-[11px] font-semibold sm:text-xs " +
                      (now
                        ? "text-[color:var(--seller-primary)]"
                        : done
                          ? "text-[color:var(--seller-text)]"
                          : "text-[color:var(--seller-muted)]")
                    }
                  >
                    {s}
                  </span>
                </li>
              );
            })}
          </ol>

          {step === 0 && (
            <StepDetails
              values={form}
              onChange={onChange}
              logo={logo}
              logoUrl={logoUrl}
              pickImg={pickImg}
              tried={tried}
              err={err}
              onNext={next0}
            />
          )}

          {step === 1 && (
            <StepDocuments
              doc={doc}
              setDoc={setDoc}
              note={note}
              setNote={setNote}
              pickDoc={pickDoc}
              err={err}
              onBack={() => go(0)}
              onNext={next1}
            />
          )}

          {step === 2 && (
            <StepReview
              summaryProps={summaryProps}
              status={status}
              agree={agree}
              setAgree={setAgree}
              setErr={setErr}
              err={err}
              loading={loading}
              onEdit={go}
              onBack={() => go(1)}
              onSubmit={submit}
            />
          )}
        </>
      )}

      {/* ---------------- under review ---------------- */}
      {status === "pending" && (
        <div className="flex flex-col gap-4">
          <ReviewSummary {...savedProps} editable={false} />
        </div>
      )}

      {/* ---------------- approved / modified ---------------- */}
      {approved && !editing && <ProfileView restaurant={r} fileUrl={fileUrl} />}

      {approved && editing && (
        <ProfileEdit
          values={form}
          onChange={onChange}
          logoUrl={logoUrl}
          pickImg={pickImg}
          doc={doc}
          docName={r.doc_path ? "KYC Document" : ""}
          pickDoc={pickDoc}
          onClearDoc={() => setDoc(null)}
          tried={tried}
          err={err}
          onSave={save}
          onCancel={cancelEdit}
        />
      )}
    </div>
  );
}
