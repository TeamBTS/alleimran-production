"use client";
import RequestBadge from "./RequestBadge";
import { initialOf } from "../../helper/AdminHelper";
import {
  TABLE,
  ViewButton,
  SubmittedCell,
  ContactCell,
  KycToolbar,
  KycPagination,
  useKycList,
} from "./kycShared";

// type=handler se [id]/page.js HandlerDetails component kholta hai
const detailHref = (h) => `/admin/approval-requests/${h.id}?type=handler`;

// search kin fields par chale
const searchFields = (h) => [h.name, h.email, h.phone];

function Who({ h }) {
  return (
    <span className="flex min-w-0 items-center gap-3 text-left">
      <span className="avatar overflow-hidden" aria-hidden="true">
        {initialOf(h.name || "")}
      </span>
      <span>
        <strong className="block text-[0.95rem]">{h.name || ""}</strong>
        <small className="block text-[0.78rem] text-muted">
          {h.email || ""}
        </small>
      </span>
    </span>
  );
}

export default function HandlerRequests({ requests, loading, error }) {
  const list = useKycList(requests, searchFields);

  const emptyMessage = loading
    ? "Loading requests..."
    : error ||
      (requests.length === 0
        ? "No KYC is waiting. New wallet handlers will show up here when they apply."
        : "No requests match your search or filter.");

  return (
    <div className={TABLE.panel}>
      <KycToolbar
        search={list.search}
        onSearch={list.setSearch}
        status={list.status}
        onStatus={list.setStatus}
        placeholder="Search by name, email..."
      />

      {list.pageRows.length === 0 ? (
        <p className={TABLE.empty}>{emptyMessage}</p>
      ) : (
        <>
          {/* Desktop and tablet: table */}
          <div className={`${TABLE.card} max-md:hidden`}>
            <div className={TABLE.scroll}>
              <table className={`${TABLE.table} min-w-[760px]`}>
                <caption className="sr-only">
                  Wallet handler KYC requests
                </caption>
                <thead className={TABLE.thead}>
                  <tr>
                    <th scope="col" className={TABLE.th}>
                      #
                    </th>
                    <th scope="col" className={TABLE.th}>
                      Handler Name
                    </th>
                    <th scope="col" className={TABLE.th}>
                      Contact
                    </th>
                    <th scope="col" className={TABLE.th}>
                      Submission Date
                    </th>
                    <th scope="col" className={TABLE.th}>
                      KYC Status
                    </th>
                    <th scope="col" className={TABLE.th}>
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {list.pageRows.map((h, i) => (
                    <tr key={h.id} className={TABLE.row}>
                      <td className={`${TABLE.td} font-semibold`}>
                        {list.startIndex + i + 1}
                      </td>
                      <td className={TABLE.td}>
                        <Who h={h} />
                      </td>
                      <td className={TABLE.td}>
                        <ContactCell phone={h.phone} />
                      </td>
                      <td className={TABLE.td}>
                        <SubmittedCell iso={h.created_at} />
                      </td>
                      <td className={TABLE.td}>
                        <RequestBadge state={h.kyc_status} />
                      </td>
                      <td className={TABLE.td}>
                        <ViewButton
                          href={detailHref(h)}
                          label={`View KYC of ${h.name || ""}`}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Phone: one card per request */}
          <ul className="hidden list-none gap-3.5 max-md:grid">
            {list.pageRows.map((h) => (
              <li key={h.id} className={TABLE.mobileCard}>
                <div className="flex items-center justify-between gap-2.5">
                  <Who h={h} />
                  <RequestBadge state={h.kyc_status} />
                </div>
                <div className="flex justify-between gap-4">
                  <ContactCell phone={h.phone} />
                  <SubmittedCell iso={h.created_at} />
                </div>
                <ViewButton
                  href={detailHref(h)}
                  label={`View KYC of ${h.name || ""}`}
                  block
                />
              </li>
            ))}
          </ul>
        </>
      )}

      <KycPagination
        page={list.page}
        total={list.total}
        onChange={list.setPage}
      />
    </div>
  );
}
