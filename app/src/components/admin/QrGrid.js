"use client";
import { useState } from "react";

const FIRST = 6;

export default function QrGrid({ slug, tables = [], siteUrl }) {
  const [all, setAll] = useState(false);
  const [copied, setCopied] = useState(null);

  const visible = all ? tables : tables.slice(0, FIRST);

  // Customer URL using unique QR token
  const linkFor = (t) =>
    `${siteUrl}/r/${slug}?qr=${encodeURIComponent(t.qr_code)}`;

  const copy = async (t) => {
    try {
      await navigator.clipboard.writeText(linkFor(t));
      setCopied(t.id);
      setTimeout(() => setCopied(null), 1600);
    } catch (error) {
      console.log("Could not copy link:", error);
    }
  };

  if (tables.length === 0) {
    return <p className="rd-note">No tables have been added yet.</p>;
  }

  return (
    <div className="grid gap-4">
      <ul className="grid list-none grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3.5">
        {visible.map((t) => {
          const url = linkFor(t);

          return (
            <li
              key={t.id}
              className="grid justify-items-center gap-2 rounded-2xl border border-line bg-white p-3.5"
            >
              <img
                className="size-[120px] rounded-[10px]"
                src={`https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=6&data=${encodeURIComponent(url)}`}
                alt={`QR code for table ${t.table_no}`}
                loading="lazy"
              />

              <strong className="font-display text-[1.1rem] font-normal text-burgundy">
                Table {t.table_no}
              </strong>

              <div className="flex gap-3.5">
                <button
                  type="button"
                  className="text-btn"
                  onClick={() => copy(t)}
                >
                  {copied === t.id ? "Copied" : "Copy link"}
                </button>

                <a
                  className="text-btn"
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open
                </a>
              </div>
            </li>
          );
        })}
      </ul>

      {tables.length > FIRST && (
        <button
          type="button"
          className="ghost-btn justify-self-start"
          onClick={() => setAll((v) => !v)}
        >
          {all ? "Show fewer tables" : `Show all ${tables.length} tables`}
        </button>
      )}
    </div>
  );
}
