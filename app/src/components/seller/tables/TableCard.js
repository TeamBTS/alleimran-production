
import { QRCodeSVG } from "qrcode.react";
import {
  LuEye,
  LuDownload,
  LuPrinter,
  LuClock,
  LuQrCode,
  LuChevronRight,
} from "react-icons/lu";

import { fmt } from "../../../helper/SellerHelper";
import SellerCard from "../common/SellerCard";
import SellerChip from "../common/SellerChip";

const actBtn =
  "inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-[11px] font-bold text-[#781b2a] transition hover:bg-[#fff0ef] sm:text-xs";

export default function TableCard({
  table: t,
  number,
  qrUrl,
  onView,
  onDownload,
  onPrint,
}) {
  const busy = Boolean(t.order);

  return (
    <SellerCard
      as="article"
      className={
        "overflow-hidden border border-[#f0dfd2] border-l-4 bg-white p-3 shadow-[0_5px_18px_rgba(90,50,30,.035)] transition hover:border-[#e4c7b5] sm:p-4 " +
        (busy
          ? "border-l-[#f28b20]"
          : "border-l-[#24996c]")
      }
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">

        {/* QR Preview + Table Information */}
        <div className="flex min-w-0 flex-1 items-center gap-3">

          <button
            type="button"
            onClick={onView}
            aria-label={`View Table ${number} QR code`}
            className="grid h-[62px] w-[62px] shrink-0 place-items-center rounded-xl bg-[#fff0ef] p-2 transition hover:bg-[#ffe7e5] sm:h-[68px] sm:w-[68px]"
          >
            {qrUrl ? (
              <QRCodeSVG
                id={`qr-${t.id}`}
                value={qrUrl}
                size={52}
                level="H"
                bgColor="#fff0ef"
                fgColor="#781b2a"
                className="h-full w-full"
              />
            ) : (
              <LuQrCode size={32} className="text-[#781b2a]" />
            )}
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="m-0 text-base font-extrabold text-[#32171b] sm:text-lg">
                Table {number}
              </h3>

              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                  busy
                    ? "bg-[#fff0d9] text-[#b85b12]"
                    : "bg-[#eaf5e9] text-[#207b4c]"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    busy ? "bg-[#ed820d]" : "bg-[#26945e]"
                  }`}
                />
                {busy ? "Ordering" : "Ready"}
              </span>
            </div>

            <p className="mb-0 mt-1 text-[11px] text-[#806f64] sm:text-xs">
              QR Code available · Scan to view menu
            </p>

            {busy ? (
              <div className="mt-2 rounded-lg bg-[#fff3e3] px-3 py-2 text-[11px] text-[#76513a] sm:max-w-[300px]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-1">
                    <LuClock size={13} />
                    {t.order.mins} min ago
                  </span>

                  <b className="text-[#781b2a]">
                    {fmt(t.order.total)}
                  </b>
                </div>

                <p className="mb-0 mt-1">{t.order.text}</p>
              </div>
            ) : (
              <p className="mb-0 mt-1 text-[11px] text-[#927f73]">
                Ready for your next guests
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onView}
            aria-label="View QR details"
            className="shrink-0 text-[#927f73] sm:hidden"
          >
            <LuChevronRight size={19} />
          </button>
        </div>

        {/* Desktop Status */}
        <div className="hidden min-w-[115px] justify-center sm:flex">
          <SellerChip green={!busy}>
            {busy ? "● Ordering" : "● Ready"}
          </SellerChip>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-around border-t border-[#f0e5dc] pt-2 sm:w-auto sm:justify-end sm:gap-1 sm:border-l sm:border-t-0 sm:pl-3 sm:pt-0">

          <button
            type="button"
            className={actBtn}
            onClick={onView}
          >
            <LuEye size={16} />
            <span>View</span>
          </button>

          <button
            type="button"
            className={actBtn}
            onClick={onDownload}
            aria-label="Download QR"
          >
            <LuDownload size={16} />
            <span className="hidden sm:inline">Download</span>
          </button>

          <button
            type="button"
            className={actBtn}
            onClick={onPrint}
            aria-label="Print QR"
          >
            <LuPrinter size={16} />
            <span className="hidden sm:inline">Print</span>
          </button>

        </div>
      </div>
    </SellerCard>
  );
}
