"use client";

import { useRef, useState, useEffect, useContext } from "react";
import axios from "axios";
import { AppContext } from "../../../appcontext/AppContext";
import { LuArrowRight, LuFileText, LuShieldCheck } from "react-icons/lu";

import { fmt } from "../../../src/helper/SellerHelper";
import SellerCard from "../../../src/components/seller/common/SellerCard";
import TopupHeader from "../../../src/components/seller/topup/TopupHeader";
import TopupBanner from "../../../src/components/seller/topup/TopupBanner";
import TopupEyebrow from "../../../src/components/seller/topup/TopupEyebrow";
import TopupIcon from "../../../src/components/seller/topup/TopupIcon";
import TopupButton from "../../../src/components/seller/topup/TopupButton";
import TopupLabel from "../../../src/components/seller/topup/TopupLabel";
import TopupField from "../../../src/components/seller/topup/TopupField";
import AmountInput from "../../../src/components/seller/topup/AmountInput";
import AmountChips from "../../../src/components/seller/topup/AmountChips";
import ReceiptUpload from "../../../src/components/seller/topup/ReceiptUpload";
import BalanceCard from "../../../src/components/seller/topup/BalanceCard";
import BankCard from "../../../src/components/seller/topup/BankCard";
import StepsCard from "../../../src/components/seller/topup/StepsCard";
import RequestHistory from "../../../src/components/seller/topup/RequestHistory";

const QUICK = [2000, 5000, 10000];

const STEPS = [
  ["Payment submitted", "Your transfer details are received."],
  ["Admin verification", "Our team verifies your payment."],
  ["Wallet credited", "Approved amount is added to your wallet."],
];

export default function SellerTopup() {
  const { baseUrl, loggedInSeller, sellerToken, restaurant } =
    useContext(AppContext);

  const [balance, setBalance] = useState(0);
  const [requests, setRequests] = useState([]);
  const [min] = useState(2000);
  const [loading, setLoading] = useState(false);

  const [amount, setAmount] = useState("2000");
  const [txn, setTxn] = useState("");
  const [file, setFile] = useState(null);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");
  const restaurantName = restaurant?.restaurant_name || "Your restaurant";
  const restaurantArea = restaurant?.address
    ? restaurant.address.split(",")[0]
    : "Location not added";
  const [paymentDetails, setPaymentDetails] = useState(null);
  const [paymentLoading, setPaymentLoading] = useState(true);

  const formRef = useRef(null);
  const amountRef = useRef(null);

  const pending = requests.some((r) => r.status === "pending");
  const live = balance > 0;
  const state = live ? "live" : pending ? "pending" : "notlive";

  const fetchTopupData = async () => {
    if (!baseUrl || !loggedInSeller?.id || !sellerToken) return;

    try {
      const response = await axios.get(
        `${baseUrl}/seller/topup/viewMyRequests`,
        {
          headers: {
            Authorization: `Bearer ${sellerToken}`,
          },
          params: {
            sellerId: loggedInSeller.id,
          },
        },
      );

      setRequests(response.data.data || []);
      setBalance(Number(response.data.totalBalance || 0));
    } catch (error) {
      console.log("Top-up data error:", error.response?.data || error);
    }
  };

  const fetchPaymentDetails = async () => {
    if (!sellerToken) return;

    try {
      setPaymentLoading(true);

      const response = await axios.get(
        `${baseUrl}/seller/topup/viewPaymentDetails`,
        {
          headers: {
            Authorization: `Bearer ${sellerToken}`,
            Accept: "application/json",
          },
        },
      );

      setPaymentDetails(response.data.data || null);
    } catch (error) {
      console.log("Payment details error:", error.response?.data || error);
      setPaymentDetails(null);
    } finally {
      setPaymentLoading(false);
    }
  };

  useEffect(() => {
    if (loggedInSeller && sellerToken) {
      fetchTopupData();
      fetchPaymentDetails();
    }
  }, [loggedInSeller, sellerToken]);

  const goToForm = () => {
    formRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
    amountRef.current?.focus({ preventScroll: true });
  };

  const pick = (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";

    if (!f) return;

    if (!/\.(jpe?g|png|pdf)$/i.test(f.name)) {
      return setErr("Receipt must be a JPG, PNG or PDF file.");
    }

    if (f.size > 8 * 1024 * 1024) {
      return setErr("Receipt must be 8 MB or smaller.");
    }

    if (file?.url) URL.revokeObjectURL(file.url);

    setFile({
      name: f.name,
      size: f.size,
      url: URL.createObjectURL(f),
      image: f.type.startsWith("image/"),
      rawFile: f,
    });

    setErr("");
  };

  const removeFile = () => {
    if (file?.url) URL.revokeObjectURL(file.url);
    setFile(null);
  };

  const submit = async () => {
    setErr("");
    setOk("");

    if (!loggedInSeller || !sellerToken) {
      return setErr("Please login again to continue.");
    }

    if (pending) {
      return setErr("You already have a pending top-up request.");
    }

    if (Number(amount) < min) {
      return setErr("Minimum top-up amount is Rs. 2,000.");
    }

    if (!txn.trim()) {
      return setErr("Please enter transaction ID.");
    }

    if (!file?.rawFile) {
      return setErr("Please upload payment receipt.");
    }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("amount", amount);
      formData.append("transaction_id", txn);
      formData.append("receipt", file.rawFile);
      formData.append("sellerId", loggedInSeller.id);

      const response = await axios.post(
        `${baseUrl}/seller/topup/submitRequest`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${sellerToken}`,
          },
        },
      );

      setOk(response.data.message || "Top-up request submitted successfully.");

      setAmount("2000");
      setTxn("");
      removeFile();

      await fetchTopupData();
    } catch (error) {
      setErr(error.response?.data?.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const retry = (r) => {
    setAmount(String(r.amount));
    setTxn("");
    removeFile();
    setErr("");
    setOk("");
    goToForm();
  };

  return (
    <div className="mx-auto block w-full max-w-[1400px] pb-5">
      {/* Hero banner */}
      <TopupHeader restaurantName={restaurantName} area={restaurantArea} />

      {/* Mobile overlapping balance card */}
      <div className="relative z-20 -mt-12 mx-4 mb-4 lg:hidden">
        <BalanceCard balance={balance} min={min} />
      </div>

      <TopupBanner
        state={state}
        name={restaurantName}
        min={min}
        onTopup={goToForm}
      />

      <div className="grid items-start gap-3.5 lg:grid-cols-[1.5fr_1fr]">
        {/* Partner bank account */}
        <div className="order-1 lg:order-2 lg:col-start-2">
          <div className="lg:hidden">
            <BankCard
              paymentDetails={paymentDetails}
              loading={paymentLoading}
            />
          </div>

          <div className="hidden lg:grid lg:gap-3.5">
            <BalanceCard balance={balance} min={min} />
            <BankCard
              paymentDetails={paymentDetails}
              loading={paymentLoading}
            />
            <StepsCard title="What happens next?" steps={STEPS} />
          </div>
        </div>

        {/* Top-up request form */}
        <div
          ref={formRef}
          className="order-2 scroll-mt-5 lg:order-1 lg:col-start-1 lg:row-span-2"
        >
          <SellerCard
            as="form"
            className="p-4 sm:p-5 lg:p-6"
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
          >
            <div className="flex items-center gap-3">
              <TopupIcon>
                <LuFileText />
              </TopupIcon>

              <div>
                <TopupEyebrow line>Wallet recharge</TopupEyebrow>
                <h2 className="mb-0 mt-1 text-[21px] font-bold leading-tight sm:text-[25px]">
                  Top-up request
                </h2>
                <p className="mb-0 mt-1 text-[12px] text-[color:var(--seller-muted)]">
                  Transfer funds and submit your payment details.
                </p>
              </div>
            </div>

            <TopupLabel hint={`Minimum ${fmt(min)}`}>
              Amount to top up *
            </TopupLabel>

            <AmountInput
              inputRef={amountRef}
              min={min}
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setErr("");
              }}
            />

            <AmountChips
              options={QUICK}
              value={amount}
              onPick={(q) => {
                setAmount(String(q));
                setErr("");
              }}
            />

            <TopupLabel>Bank transaction ID *</TopupLabel>

            <TopupField
              value={txn}
              onChange={(e) => {
                setTxn(e.target.value);
                setErr("");
              }}
              placeholder="Enter your transaction ID"
            />

            <small className="mt-1.5 block text-[11px] text-[color:var(--seller-muted)]">
              Find this in your bank app or transfer receipt.
            </small>

            <TopupLabel>Payment receipt *</TopupLabel>

            <ReceiptUpload file={file} onPick={pick} onRemove={removeFile} />

            {err && (
              <div
                role="alert"
                className="mt-4 rounded-xl bg-[#fbe3e3] px-3 py-2.5 text-[12.5px] font-semibold text-[#b3261e]"
              >
                {err}
              </div>
            )}

            {ok && (
              <div
                role="status"
                className="mt-4 rounded-xl bg-[#e0f3ea] px-3 py-2.5 text-[12.5px] font-semibold text-[#1f6b4b]"
              >
                {ok}
              </div>
            )}

            <TopupButton
              type="submit"
              size="full"
              className="mt-5"
              disabled={pending || loading}
            >
              {loading
                ? "Submitting..."
                : pending
                  ? "Request under review"
                  : "Submit request"}
              {!loading && <LuArrowRight />}
            </TopupButton>

            <div className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] text-[#a89d94] [&_svg]:text-[#3a9d70]">
              <LuShieldCheck />
              Your receipt is only used to verify this payment.
            </div>
          </SellerCard>
        </div>

        {/* What happens next - mobile */}
        <div className="order-3 lg:hidden">
          <StepsCard title="What happens next?" steps={STEPS} />
        </div>
      </div>

      {/* Request history */}
      <RequestHistory requests={requests} onRetry={retry} />
    </div>
  );
}
