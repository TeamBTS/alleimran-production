"use client";

import { useEffect, useState, useContext } from "react";
import { QRCodeSVG } from "qrcode.react";
import { LuPlus, LuSearch, LuCheck, LuQrCode } from "react-icons/lu";
import axios from "axios";

import { RESTAURANT } from "../../../src/helper/SellerHelper";
import AppContext from "../../../appcontext/AppContext";

import SellerModal from "../../../src/components/seller/common/SellerModal";
import SellerField from "../../../src/components/seller/common/SellerField";

import TablesSummary from "../../../src/components/seller/tables/TablesSummary";
import TableCard from "../../../src/components/seller/tables/TableCard";

const pad = (n) => String(n).padStart(2, "0");

export default function SellerTables() {
  const { baseUrl, sellerToken } = useContext(AppContext);

  const [tables, setTables] = useState([]);
  const [q, setQ] = useState("");
  const [view, setView] = useState(null);
  const [adding, setAdding] = useState(false);
  const [tableNo, setTableNo] = useState("");
  const [origin, setOrigin] = useState("");

  /* ---------- Helpers ---------- */

  const getQrUrl = (t) => {
    if (!t.restaurant_slug || !t.qr_code || !origin) return "";

    return `${origin}/restaurant/${t.restaurant_slug}?table=${encodeURIComponent(t.qr_code)}`;
  };

  const svgText = (id) => {
    const element = document.getElementById(id);

    if (!element) return "";

    return new XMLSerializer().serializeToString(element);
  };

  const download = (t) => {
    const svg = svgText(`qr-${t.id}`);

    if (!svg) return;

    const blob = new Blob([svg], {
      type: "image/svg+xml",
    });

    const a = document.createElement("a");

    a.href = URL.createObjectURL(blob);
    a.download = `table-${pad(t.id)}-qr.svg`;
    a.click();

    URL.revokeObjectURL(a.href);
  };

  const print = (t) => {
    const svg = svgText(`qr-${t.id}`);

    if (!svg) return;

    const w = window.open("", "_blank", "width=480,height=640");

    if (!w) return;

    w.document.write(`
      <html>
        <body style="font-family:sans-serif;text-align:center;padding:40px">
          <h2>${RESTAURANT.name}</h2>
          <h1>Table ${pad(t.id)}</h1>
          <div style="width:320px;margin:auto">
            ${svg
              .replace(/width="[^"]+"/, 'width="320"')
              .replace(/height="[^"]+"/, 'height="320"')}
          </div>
          <p>Scan to order</p>
        </body>
      </html>
    `);

    w.document.close();
    w.focus();
    w.print();
  };

  /* ---------- API ---------- */

  const fetchTables = async () => {
    if (!sellerToken || !baseUrl) {
      console.error("Seller token not found.");
      return;
    }

    try {
      const response = await axios.get(`${baseUrl}/get-qr-tables`, {
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${sellerToken}`,
        },
      });

      if (response.data.success) {
        setTables(
          response.data.data.map((table) => ({
            ...table,
            id: table.table_no,
            order: null,
          })),
        );
      }
    } catch (error) {
      console.error(
        "Fetch tables error:",
        error.response?.data || error.message,
      );
    }
  };

  const addTable = () => {
    if (!sellerToken) {
      alert("Seller token does not exist.");
      return;
    }

    const formData = new FormData();

    formData.append("table_no", tableNo);
    formData.append("status", "active");

    axios
      .post(`${baseUrl}/create-qr-table`, formData, {
        headers: {
          Authorization: `Bearer ${sellerToken}`,
        },
      })
      .then(() => {
        fetchTables();
        setAdding(false);
        setTableNo("");
      })
      .catch((error) => {
        console.error("Backend Error:", error.response?.data || error.message);

        alert(error.response?.data?.message || "Table is not created.");
      });
  };

  useEffect(() => {
    setOrigin(window.location.origin);

    if (baseUrl && sellerToken) {
      fetchTables();
    }
  }, [baseUrl, sellerToken]);

  /* ---------- Derived ---------- */

  const shown = tables.filter((t) =>
    `table ${pad(t.id)}`.includes(q.trim().toLowerCase()),
  );

  const busy = tables.filter((t) => t.order).length;
  const ready = tables.length - busy;

  /* ---------- UI ---------- */

  return (
    <div className="space-y-5 pb-8">
      {/* Hero Banner */}
      <section className="relative isolate flex min-h-[205px] items-center overflow-hidden rounded-[22px] bg-[#741626] px-5 py-6 text-white shadow-[0_10px_24px_rgba(122,31,43,.12)] sm:min-h-[225px] sm:px-8 lg:min-h-[265px] lg:px-9">
        <img
          src="/images/table-banner5.png"
          alt="Restaurant Tables and QR"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />

        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(104,16,32,0.98)_0%,rgba(104,16,32,0.95)_38%,rgba(104,16,32,0.75)_52%,rgba(104,16,32,0.30)_65%,rgba(104,16,32,0.05)_78%,transparent_88%)]" />

        <div className="relative z-10 w-full max-w-[500px]">
          <span className="inline-flex rounded-full bg-[#f2bd4f] px-3 py-1 text-[10px] font-extrabold uppercase tracking-[.16em] text-[#681020] sm:text-xs">
            Floor Service
          </span>

          <h1 className="mt-3 text-[26px] font-extrabold leading-tight sm:text-[38px] lg:text-[46px]">
            Tables <span className="text-[#f2bd4f]">& QR</span>
          </h1>

          <p className="mb-0 mt-2 max-w-[240px] text-[12px] leading-relaxed text-white/90 sm:max-w-[390px] sm:text-[15px]">
            Manage your restaurant tables and QR codes easily.
          </p>

          <button
            type="button"
            onClick={() => setAdding(true)}
            className="mt-4 inline-flex items-center justify-center gap-2 rounded-full bg-[#f2bd4f] px-4 py-2.5 text-xs font-extrabold text-[#681020] shadow-md transition hover:bg-[#f7ce78] active:scale-[.98] sm:mt-5 sm:px-5 sm:py-3 sm:text-sm"
          >
            <LuPlus size={19} />
            Add Table
          </button>
        </div>
      </section>

      {/* Summary Cards */}
      <TablesSummary total={tables.length} ready={ready} busy={busy} />

      {/* Search */}
      <div className="flex h-[48px] items-center gap-3 rounded-full border border-[#f0dfd2] bg-white px-4 shadow-[0_4px_14px_rgba(90,50,30,.03)] transition focus-within:border-[#781b2a]">
        <LuSearch size={19} className="shrink-0 text-[#806f64]" />

        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search table..."
          className="h-full w-full border-0 bg-transparent text-sm text-[#32171b] outline-none placeholder:text-[#a18e83]"
        />
      </div>

      {/* Tables Heading */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="h-8 w-1.5 rounded-full bg-[#781b2a]" />

            <h2 className="m-0 text-[21px] font-extrabold text-[#32171b] sm:text-[25px]">
              Your Tables
            </h2>
          </div>

          <span className="rounded-full border border-[#f0dfd2] bg-white px-3 py-2 text-[11px] font-bold text-[#781b2a] sm:px-4 sm:text-xs">
            {shown.length} Tables
          </span>
        </div>

        {/* Empty State */}
        {shown.length === 0 ? (
          <div className="rounded-[20px] border border-[#f0dfd2] bg-white px-5 py-12 text-center shadow-sm">
            <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-[#fff2d9] text-[#c58b23]">
              <LuQrCode size={28} />
            </div>

            <h3 className="m-0 text-base font-extrabold text-[#32171b]">
              {tables.length === 0 ? "No tables added yet" : "No table found"}
            </h3>

            <p className="mb-0 mt-1 text-xs text-[#927f73]">
              {tables.length === 0
                ? "Add your first table to generate its QR code."
                : "Try searching with another table number."}
            </p>

            {tables.length === 0 && (
              <button
                type="button"
                onClick={() => setAdding(true)}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#781b2a] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#641421]"
              >
                <LuPlus size={15} />
                Add your first table
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {shown.map((t) => (
              <TableCard
                key={t.id}
                table={t}
                number={pad(t.id)}
                qrUrl={getQrUrl(t)}
                onView={() => setView(t)}
                onDownload={() => download(t)}
                onPrint={() => print(t)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Footer Note */}
      <p className="mt-3 flex items-start gap-2 text-[12px] leading-relaxed text-[#927f73] sm:text-[13px]">
        <LuCheck size={17} className="mt-0.5 shrink-0" />
        Print each code and place it on its matching table.
      </p>

      {/* View QR Modal */}
      {view && (
        <SellerModal
          title={`Table ${pad(view.id)} · QR code`}
          onClose={() => setView(null)}
          onSubmit={() => setView(null)}
          submitLabel="Done"
        >
          <div className="mb-3.5 text-center">
            <QRCodeSVG
              value={getQrUrl(view)}
              size={240}
              className="mx-auto max-w-full"
            />

            <p className="mt-2 text-[13px] text-[color:var(--seller-muted)]">
              Guests scan this to order from Table {pad(view.id)}.
            </p>
          </div>
        </SellerModal>
      )}

      {/* Add Table Modal */}
      {adding && (
        <SellerModal
          title="Add table"
          onClose={() => {
            setAdding(false);
            setTableNo("");
          }}
          onSubmit={addTable}
          submitLabel="Add table"
        >
          <p className="mb-3 text-[13px] text-[color:var(--seller-muted)]">
            Enter the table number you want to create.
          </p>

          <SellerField
            label="Table Number"
            type="number"
            min="1"
            step="1"
            value={tableNo}
            onChange={(e) => setTableNo(e.target.value)}
            placeholder="e.g. 1"
            required
          />
        </SellerModal>
      )}
    </div>
  );
}
