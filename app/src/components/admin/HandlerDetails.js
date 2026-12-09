"use client";
// Location: app/src/components/admin/HandlerDetails.jsx
import { useContext, useEffect, useState } from "react";
import { notFound } from "next/navigation";
import Dialog from "../customer/Dialog";
import RejectDialog from "./RejectDialog";
import Toast from "./Toast";
import { initialOf } from "../../helper/AdminHelper";
import axios from "axios";
import AppContext from "../../../appcontext/AppContext";
import {
  PageHeading,
  DetailLayout,
  HeaderCard,
  InfoCard,
  DetailRows,
  PdfCard,
  StatusCard,
  ActionsCard,
  Timeline,
  NoteCard,
  buildTimeline,
  show,
  UserIcon,
  PhoneIcon,
  MailIcon,
  WalletIcon,
  FileIcon,
} from "./kycDetailShared";

const REASONS = [
  "A document is missing from the PDF",
  "CNIC photo is not clear, please upload it again",
  "CNIC name does not match the account title",
  "Account details do not match the submitted document",
];

export default function HandlerDetails({ id }) {
  const { baseUrl, baseUrlForFile, adminToken } = useContext(AppContext);
  const fileUrl = (p) => `${baseUrlForFile}/${p}`;

  const [h, setH] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checked, setChecked] = useState(false);
  const [dialog, setDialog] = useState(null); // "approve" | "reject"
  const [toast, setToast] = useState("");
  const [notFoundState, setNotFoundState] = useState(false);

  // fetch data of single handler request
  useEffect(() => {
    if (!adminToken) return;
    viewRequestDetails();
  }, [adminToken, id]);

  const viewRequestDetails = () => {
    setLoading(true);
    axios
      .get(`${baseUrl}/admin/handler/viewHandlerRequest`, {
        params: { id },
        headers: { Authorization: `Bearer ${adminToken}` },
      })
      .then((response) => {
        const data = response.data?.requestData;
        if (data) setH(data);
        else setNotFoundState(true);
      })
      .catch((error) => {
        console.log(error);
        if (error.response?.status === 404) setNotFoundState(true);
      })
      .finally(() => setLoading(false));
  };

  if (notFoundState) notFound();
  if (loading || !h)
    return (
      <div className="grid gap-[18px]">
        <p className="mb-2.5 text-[0.84rem] text-muted">Loading...</p>
      </div>
    );

  const name = h.name || "";
  const status = h.kyc_status;
  const canAct = status === "pending" || status === "submitted";

  // approve aur reject ek hi API call hain, backend sirf rejected par reason save karta hai
  const decide = (newStatus, reason) => {
    console.log(newStatus);

    const formData = new FormData();
    formData.append("id", id);
    formData.append("status", newStatus);
    if (reason) formData.append("reason", reason);

    axios
      .post(`${baseUrl}/admin/handler/updateHandlerReqStatus`, formData, {
        headers: { Authorization: `Bearer ${adminToken}` },
      })
      .then((response) => {
        console.log(response.data);
        if (response.data.success) {
          setDialog(null);
          setChecked(false);
          setToast(`${name} ${newStatus}`);
          viewRequestDetails();
        }
      })
      .catch((error) => console.log(error));
  };

  const timeline = buildTimeline({
    createdAt: h.created_at,
    updatedAt: h.updated_at,
    status,
    reason: h.reason,
    submittedText: "Wallet handler KYC request submitted.",
  });

  return (
    <div className="grid gap-[18px]">
      <PageHeading
        title="KYC Request Details"
        subtitle="Review the wallet handler's KYC information and take action"
      />

      <DetailLayout
        left={
          <>
            <HeaderCard
              avatar={initialOf(name)}
              title={name}
              badge="Wallet Handler"
              lines={[
                { Icon: MailIcon, text: h.email },
                { Icon: PhoneIcon, text: h.phone },
              ]}
              iso={h.created_at}
            />

            <InfoCard icon={UserIcon} title="Handler Details">
              <DetailRows
                rows={[
                  ["Name", h.name],
                  ["Email", h.email],
                  ["Phone", h.phone],
                ]}
              />
            </InfoCard>

            <InfoCard icon={WalletIcon} title="Wallet Details">
              <DetailRows
                rows={[
                  ["Wallet Name", h.walletName],
                  ["Wallet Type", h.walletType],
                  // NOTE: backend field ka spelling "acc_tittle" hi hai
                  ["Account Title", h.acc_tittle],
                  ["Account Number", h.acc_number],
                ]}
              />
            </InfoCard>

            <InfoCard icon={FileIcon} title="Submitted Documents">
              <PdfCard
                path={h.pdf_path}
                url={h.pdf_path ? fileUrl(h.pdf_path) : "#"}
                caption="CNIC and account proof"
              />
            </InfoCard>
          </>
        }
        sideTop={
          <>
            <StatusCard status={status} />
            <ActionsCard
              canAct={canAct}
              status={status}
              checked={checked}
              onCheck={() => setChecked(!checked)}
              onApprove={() => setDialog("approve")}
              onReject={() => setDialog("reject")}
            />
          </>
        }
        sideBottom={
          <>
            <Timeline steps={timeline} />
            <NoteCard />
          </>
        }
      />

      {dialog === "approve" && (
        <Dialog
          title="Approve this wallet handler?"
          subtitle={name}
          onClose={() => setDialog(null)}
          rows={[
            { label: "Name", value: h.name },
            { label: "Phone", value: h.phone },
            { label: "Wallet", value: h.walletName },
          ]}
          note="KYC will be marked as verified."
          actions={
            <>
              <button
                type="button"
                className="btn btn-orange"
                onClick={() => decide("approved")}
              >
                Yes, approve
              </button>
              <button
                type="button"
                className="text-btn"
                onClick={() => setDialog(null)}
              >
                Cancel
              </button>
            </>
          }
        />
      )}

      {dialog === "reject" && (
        <RejectDialog
          title="Reject this KYC?"
          subtitle={name}
          reasons={REASONS}
          onConfirm={(reason) => decide("rejected", reason)}
          onClose={() => setDialog(null)}
        />
      )}

      <Toast message={toast} onDone={() => setToast("")} />
    </div>
  );
}
