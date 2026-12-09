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

const detailHref = (r) => `/admin/approval-requests/${r.id}`;

// search kin fields par chale
const searchFields = (r) => [
  r.restaurant_name,
  r.amseller?.name,
  r.amseller?.phoneNo,
];

function Who({ r, baseUrlForFile }) {
  return (
    <span className="flex min-w-0 items-center gap-3 text-left">
      <span className="avatar overflow-hidden" aria-hidden="true">
        {r.logo_path ? (
          <img src={`${baseUrlForFile}/${r.logo_path}`} alt="" />
        ) : (
          initialOf(r.restaurant_name || "")
        )}
      </span>
      <span>
        <strong className="block text-[0.95rem]">
          {r.restaurant_name || ""}
        </strong>
        <small className="block text-[0.78rem] text-muted">
          {r.amseller?.address || ""}
        </small>
      </span>
    </span>
  );
}

export default function RestaurantRequests({
  requests,
  baseUrlForFile,
  loading,
  error,
}) {
  const list = useKycList(requests, searchFields);

  const emptyMessage = loading
    ? "Loading requests..."
    : error ||
      (requests.length === 0
        ? "No KYC is waiting. New restaurants will show up here when they apply."
        : "No requests match your search or filter.");

  return (
    <div className={TABLE.panel}>
      <KycToolbar
        search={list.search}
        onSearch={list.setSearch}
        status={list.status}
        onStatus={list.setStatus}
        placeholder="Search by name, restaurant..."
      />

      {list.pageRows.length === 0 ? (
        <p className={TABLE.empty}>{emptyMessage}</p>
      ) : (
        <>
          {/* Desktop and tablet: table */}
          <div className={`${TABLE.card} max-md:hidden`}>
            <div className={TABLE.scroll}>
              <table className={`${TABLE.table} min-w-[860px]`}>
                <caption className="sr-only">Restaurant KYC requests</caption>
                <thead className={TABLE.thead}>
                  <tr>
                    <th scope="col" className={TABLE.th}>
                      #
                    </th>
                    <th scope="col" className={TABLE.th}>
                      Restaurant Name
                    </th>
                    <th scope="col" className={TABLE.th}>
                      Owner Name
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
                  {list.pageRows.map((r, i) => (
                    <tr key={r.id} className={TABLE.row}>
                      <td className={`${TABLE.td} font-semibold`}>
                        {list.startIndex + i + 1}
                      </td>
                      <td className={TABLE.td}>
                        <Who r={r} baseUrlForFile={baseUrlForFile} />
                      </td>
                      <td className={TABLE.td}>
                        <ContactCell
                          name={r.amseller?.name}
                          phone={r.amseller?.phoneNo}
                        />
                      </td>
                      <td className={TABLE.td}>
                        <SubmittedCell iso={r.created_at} />
                      </td>
                      <td className={TABLE.td}>
                        <RequestBadge state={r.kyc_status} />
                      </td>
                      <td className={TABLE.td}>
                        <ViewButton
                          href={detailHref(r)}
                          label={`View KYC of ${r.restaurant_name || ""}`}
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
            {list.pageRows.map((r) => (
              <li key={r.id} className={TABLE.mobileCard}>
                <div className="flex items-center justify-between gap-2.5">
                  <Who r={r} baseUrlForFile={baseUrlForFile} />
                  <RequestBadge state={r.kyc_status} />
                </div>
                <div className="flex justify-between gap-4">
                  <ContactCell
                    name={r.amseller?.name}
                    phone={r.amseller?.phoneNo}
                  />
                  <SubmittedCell iso={r.created_at} />
                </div>
                <ViewButton
                  href={detailHref(r)}
                  label={`View KYC of ${r.restaurant_name || ""}`}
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
