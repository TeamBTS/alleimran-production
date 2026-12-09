"use client";
// Location: app/src/components/admin/RestaurantDetails.jsx
import { useContext, useEffect, useState } from "react";
import { notFound } from "next/navigation";
import Dialog from "../customer/Dialog";
import Panel from "./Panel";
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
  UserIcon,
  PhoneIcon,
  PinIcon,
  RestaurantIcon,
  FileIcon,
} from "./kycDetailShared";

const REASONS = {
  new: [
    "A document is missing from the PDF",
    "CNIC photo is not clear, please upload it again",
    "CNIC name does not match the owner's name",
    "Selfie does not match the CNIC photo",
  ],
};

export default function RestaurantDetails({ id }) {
  const { baseUrl, baseUrlForFile, sellerToken } = useContext(AppContext);
  const fileUrl = (p) => `${baseUrlForFile}/${p}`;

  const [r, setR] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checked, setChecked] = useState(false);
  const [dialog, setDialog] = useState(null); // "approve" | "reject"
  const [toast, setToast] = useState("");
  const [notFoundState, setNotFoundState] = useState(false);

  // fetch data of single restaurant request
  useEffect(() => {
    if (!sellerToken) return;
    viewRequestDetails();
  }, [sellerToken, id]);

  const viewRequestDetails = () => {
    setLoading(true);
    axios
      .get(`${baseUrl}/admin/restaurant/viewRestaurantRequest`, {
        params: { id },
        headers: { Authorization: `Bearer ${sellerToken}s` },
      })
      .then((response) => {
        const data = response.data?.requestData;
        if (data) setR(data);
        else setNotFoundState(true);
      })
      .catch((error) => {
        console.log(error);
        if (error.response?.status === 404) setNotFoundState(true);
      })
      .finally(() => setLoading(false));
  };

  if (notFoundState) notFound();
  if (loading || !r)
    return (
      <div className="grid gap-[18px]">
        <p className="mb-2.5 text-[0.84rem] text-muted">Loading...</p>
      </div>
    );

  const owner = r.amseller;
  const name = r.restaurant_name || "";
  const status = r.kyc_status;
  // "modified" status = seller ne approved details update ki hain
  const update = r.req_type === "update" || status === "modified";
  const kind = update ? "update" : "new";
  const canAct = status === "pending" || status === "modified";
  const changes = r.changes || [];

  // approve aur reject ek hi API call hain, bas status (aur reason) ka farq hai
  const decide = (newStatus, reason) => {
    const formData = new FormData();
    formData.append("id", id);
    formData.append("status", newStatus);
    if (reason) formData.append("reason", reason);

    axios
      .post(`${baseUrl}/admin/restaurant/updateRestaurantReqStatus`, formData, {
        headers: { Authorization: `Bearer ${sellerToken}` },
      })
      .then((response) => {
        console.log(response.data);
        if (response.data.success) {
          setDialog(null);
          setChecked(false);
          setToast(`${update ? `Changes of ${name}` : name} ${newStatus}`);
          viewRequestDetails();
        }
      })
      .catch((error) => console.log(error));
  };

  const timeline = buildTimeline({
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    status,
    reason: r.reason || r.reject_reason,
    submittedText: update
      ? "Restaurant update request sent by seller."
      : "Restaurant KYC request submitted by seller.",
  });

  return (
    <div className="grid gap-[18px]">
      <PageHeading
        title="KYC Request Details"
        subtitle="Review the restaurant's KYC information and take action"
      />

      <DetailLayout
        left={
          <>
            <HeaderCard
              avatar={
                r.logo_path ? (
                  <img
                    src={fileUrl(r.logo_path)}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  initialOf(name)
                )
              }
              title={name}
              badge={update ? "Restaurant · Update" : "Restaurant"}
              lines={[
                { Icon: PinIcon, text: r.address },
                { Icon: PhoneIcon, text: r.phoneNo },
              ]}
              iso={r.created_at}
            />

            {update && changes.length > 0 && (
              <Panel title="What changed">
                <p className="mb-2.5 text-[0.84rem] text-muted">
                  The approved version stays live until you decide.
                </p>
                <ul className="grid list-none gap-3">
                  {changes.map((c) => (
                    <li
                      key={c.field}
                      className="grid gap-2.5 rounded-[14px] border border-line bg-beige px-4 py-3.5 min-[700px]:grid-cols-[130px_1fr_1fr] min-[700px]:items-start"
                    >
                      <strong>{c.field}</strong>
                      <span className="text-[0.9rem] [overflow-wrap:anywhere]">
                        <small className="mb-0.5 block text-[0.72rem] text-muted">
                          Live now
                        </small>
                        <span className="text-muted line-through">{c.was}</span>
                      </span>
                      <span className="text-[0.9rem] [overflow-wrap:anywhere]">
                        <small className="mb-0.5 block text-[0.72rem] text-muted">
                          New
                        </small>
                        <span className="font-semibold text-[#1f7a4d]">
                          {c.now}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </Panel>
            )}

            <InfoCard icon={UserIcon} title="Owner Details">
              <DetailRows
                rows={[
                  ["Owner Name", owner?.name],
                  ["Owner Phone", owner?.phoneNo],
                  ["Email", owner?.email],
                  ["City", owner?.address],
                ]}
              />
            </InfoCard>

            <InfoCard icon={RestaurantIcon} title="Restaurant Details">
              <DetailRows
                rows={[
                  ["Restaurant Name", name],
                  ["Phone No", r.phoneNo],
                  ["City", r.city],
                  ["Address", r.address],
                  ["Description", r.description],
                ]}
              />
            </InfoCard>

            <InfoCard icon={FileIcon} title="Submitted Documents">
              <PdfCard
                path={r.doc_path}
                url={r.doc_path ? fileUrl(r.doc_path) : "#"}
                caption={
                  update
                    ? "New document"
                    : "CNIC, license, address proof and selfie"
                }
                note={r.note}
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
          title={update ? "Approve these changes?" : "Approve this restaurant?"}
          subtitle={name}
          onClose={() => setDialog(null)}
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
        >
          <dl className="dialog-rows">
            {update && changes.length > 0 ? (
              <div>
                <dt>Changes</dt>
                <dd>{changes.map((c) => c.field).join(", ")}</dd>
              </div>
            ) : (
              <>
                <div>
                  <dt>Owner</dt>
                  <dd>{owner?.name || ""}</dd>
                </div>
                <div>
                  <dt>Mobile</dt>
                  <dd>{owner?.phoneNo || ""}</dd>
                </div>
                <div>
                  <dt>City</dt>
                  <dd>{r.city || ""}</dd>
                </div>
              </>
            )}
          </dl>
          <p className="dialog-note">
            {update
              ? "The new details go live right away."
              : "KYC is marked verified. They get their vendor dashboard. Their wallet starts at Rs. 0, so they need an approved top-up before they can take orders."}
          </p>
        </Dialog>
      )}

      {dialog === "reject" && (
        <RejectDialog
          title={update ? "Reject these changes?" : "Reject this KYC?"}
          subtitle={name}
          reasons={REASONS[kind] || []}
          onConfirm={(reason) => decide("rejected", reason)}
          onClose={() => setDialog(null)}
        />
      )}

      <Toast message={toast} onDone={() => setToast("")} />
    </div>
  );
}
