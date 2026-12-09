/* eslint-disable @next/next/no-img-element */
"use client";

import { useState, useEffect, useContext } from "react";
import axios from "axios";
import {
  LuPlus,
  LuSearch,
  LuGift,
  LuTag,
  LuUtensilsCrossed,
  LuArrowDownRight,
  LuPencil,
  LuClock,
  LuImagePlus,
  LuTrash2,
} from "react-icons/lu";

import AppContext from "../../../appcontext/AppContext";
import { fmt } from "../../../src/helper/SellerHelper";
import SellerModal from "../../../src/components/seller/common/SellerModal";

import Card from "../../../src/components/seller/deals/Card";
import Chip from "../../../src/components/seller/deals/Chip";
import KpiCard from "../../../src/components/seller/deals/KpiCard";
import Thumb from "../../../src/components/seller/deals/Thumb";
import Field, { INPUT } from "../../../src/components/seller/deals/Field";

const MAX_MB = 2;
const OK_TYPES = ["image/jpeg", "image/png", "image/webp"];
const IMAGE_REQUIRED = false;

const EMPTY = {
  name: "",
  items: "",
  description: "",
  price: "",
  was: "",
  category: "",
  image: null,
};

const TABS = [
  ["all", "All deals"],
  ["on", "Active"],
  ["off", "Inactive"],
];

const CATEGORIES = [
  "Family",
  "Combo",
  "Student",
  "Party",
  "Midnight",
  "Breakfast",
  "Lunch",
  "Dinner",
  "Fast Food",
  "Pizza",
  "Burger",
  "BBQ",
  "Desserts",
  "Drinks",
  "Snacks",
  "Other",
];

const PHOTO_BG = "bg-[linear-gradient(135deg,#f7dcc5,#f3c9a6)]";

const BADGE =
  "absolute left-0 top-0 z-[1] bg-[var(--seller-orange)] font-bold text-white";

const MINI_BTN =
  "inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] border border-[var(--seller-line)] bg-white px-3 py-[9px] text-xs font-semibold text-[var(--seller-text)]";

const discountPct = (d) =>
  d.was > d.price && d.was > 0
    ? Math.round(((d.was - d.price) / d.was) * 100)
    : 0;

export default function SellerDealsPage() {
  const { baseUrl, baseUrlForFile, sellerToken } = useContext(AppContext);
  const [deals, setDeals] = useState([]);
  const [tab, setTab] = useState("all");
  const [q, setQ] = useState("");
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [imgErr, setImgErr] = useState("");

  const getImageUrl = (image) => {
    if (!image) return null;

    const path = image.replace(/^\/+/, "").replace(/^storage\//, "");

    return `${baseUrlForFile.replace(/\/+$/, "")}/${path}`;
  };

  const live = deals.filter((d) => d.on).length;
  const totalDeals = deals.length;
  const orders = deals.reduce((s, d) => s + d.orders, 0);

  const avg = orders
    ? Math.round(
        deals.reduce((s, d) => s + (d.was - d.price) * d.orders, 0) / orders,
      )
    : 0;

  const shown = deals.filter(
    (d) =>
      (tab === "all" || (tab === "on") === d.on) &&
      (d.name || "").toLowerCase().includes(q.trim().toLowerCase()),
  );

  const openModal = (d) => {
    setForm(
      d
        ? {
            name: d.name,
            items: d.items || "",
            description: d.description || "",
            price: String(d.price),
            was: String(d.was),
            image: d.image ? { url: d.image, local: false } : null,
            category: d.category || "",
          }
        : EMPTY,
    );

    setImgErr("");
    setModal(d || {});
  };

  const pickImage = (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";

    if (!f) return;

    if (!OK_TYPES.includes(f.type))
      return setImgErr("Please choose a JPG, PNG or WebP image.");

    if (f.size > MAX_MB * 1024 * 1024)
      return setImgErr(`Image must be ${MAX_MB} MB or smaller.`);

    if (form.image?.local) URL.revokeObjectURL(form.image.url);

    setForm({
      ...form,
      image: {
        url: URL.createObjectURL(f),
        local: true,
        file: f,
      },
    });

    setImgErr("");
  };

  const removeImage = () => {
    if (form.image?.local) URL.revokeObjectURL(form.image.url);

    setForm({ ...form, image: null });
  };

  const save = () => {
    if (modal?.id) editDeal();
    else createDeal();
  };

  const toggle = async (id) => {
    const deal = deals.find((d) => d.id === id);
    if (!deal) return;

    const newStatus = deal.on ? 0 : 1;

    try {
      const response = await axios.post(
        `${baseUrl}/seller/deals/toggleDeal`,
        { id: id, is_active: newStatus },
        {
          headers: {
            Authorization: `Bearer ${sellerToken}`,
          },
        },
      );

      if (response.data.success) {
        setDeals((prev) =>
          prev.map((d) =>
            d.id === id
              ? {
                  ...d,
                  on: newStatus === 1,
                  when: newStatus === 1 ? "Ongoing" : "Paused",
                }
              : d,
          ),
        );
      }
    } catch (error) {
      console.log(error.response?.data || error.message);

      alert(error.response?.data?.message || "Unable to update deal status.");
    }
  };

  // Create deal
  const createDeal = () => {
    const formData = new FormData();

    formData.append("name", form.name);
    formData.append("items", form.items);
    formData.append("description", form.description);
    formData.append("price", form.price);
    formData.append("category", form.category);

    if (form.image?.file) {
      formData.append("image", form.image.file);
    }

    axios
      .post(`${baseUrl}/seller/deals/createDeal`, formData, {
        headers: {
          Authorization: `Bearer ${sellerToken}`,
        },
      })
      .then((response) => {
        console.log(response);
        fetchDeals();
        setModal(null);
        setForm(EMPTY);
        alert("Deal created successfully!");
      })
      .catch((error) => {
        console.log(error.response?.data || error.message);
      });
  };

  // Fetch deals
  const fetchDeals = async () => {
    try {
      const response = await axios.get(`${baseUrl}/seller/deals/viewAllDeals`, {
        headers: {
          Authorization: `Bearer ${sellerToken}`,
        },
      });

      if (response.data.success) {
        setDeals(
          response.data.deals.map((d) => ({
            id: d.id,
            name: d.name,
            items: d.items || "",
            description: d.description || "",
            category: d.category || "",
            price: Number(d.price || 0),
            was: Number(d.original_price || 0),
            on: Boolean(Number(d.is_active ?? 1)),
            orders: Number(d.orders || 0),
            tag: "Deal",
            when: Number(d.is_active ?? 1) ? "Ongoing" : "Paused",
            image: getImageUrl(d.image),
          })),
        );
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    if (sellerToken) fetchDeals();
  }, [sellerToken]);

  // Edit deal
  const editDeal = () => {
    const formData = new FormData();

    formData.append("id", modal.id);
    formData.append("name", form.name);
    formData.append("items", form.items);
    formData.append("description", form.description);
    formData.append("category", form.category);
    formData.append("price", form.price);
    formData.append("original_price", form.was);

    if (form.image?.file) {
      formData.append("image", form.image.file);
    }

    axios
      .post(`${baseUrl}/seller/deals/editDeal`, formData, {
        headers: {
          Authorization: `Bearer ${sellerToken}`,
        },
      })
      .then(() => {
        fetchDeals();
        setModal(null);
        setForm(EMPTY);
        alert("Deal updated successfully!");
      })
      .catch((error) => {
        console.log(error.response?.data || error.message);

        alert(error.response?.data?.message || "Failed to update deal.");
      });
  };

  // Delete deal
  const deleteDeal = async (id) => {
    if (!window.confirm("Are you sure you want to delete this deal?")) return;

    try {
      const response = await axios.post(`${baseUrl}/seller/deals/deleteDeal`, {
        headers: { Authorization: `Bearer ${sellerToken}` },
        id: id,
      });

      if (response.data.success) {
        setDeals((prev) => prev.filter((deal) => deal.id !== id));

        alert("Deal deleted successfully!");
      }
    } catch (error) {
      console.log(error.response?.data || error.message);

      alert(error.response?.data?.message || "Failed to delete deal.");
    }
  };

  return (
    <div className="space-y-5">
      {/* Hero Banner */}

      {/* Hero Banner */}
      <section className="relative isolate flex min-h-[180px] items-center overflow-hidden rounded-[22px] bg-[#741626] px-5 py-7 text-white shadow-sm sm:min-h-[210px] sm:px-8 lg:min-h-[225px] lg:px-10">
        {/* Background Image - Same as Reviews */}
        <img
          src="/images/banner-image1.png"
          alt="Restaurant Deals"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />

        {/* Gradient Overlay - Same as Reviews */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#681020] via-[#681020]/90 to-[#681020]/20" />

        {/* Banner Content */}
        <div className="relative z-10 max-w-[470px]">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[.2em] text-[#f2c66d] sm:text-xs">
            Your restaurant offers
          </p>

          <h1 className="m-0 text-[27px] font-extrabold leading-tight sm:text-[36px] lg:text-[42px]">
            Deals
          </h1>

          <p className="mb-0 mt-2 text-[13px] text-white/90 sm:text-[15px]">
            Give guests a good reason to order again.
          </p>

          {/* Create Deal Button */}
          <button
            type="button"
            onClick={() => openModal(null)}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#f2bd4f] px-5 py-2.5 text-xs font-extrabold text-[#681020] shadow-sm transition hover:bg-[#f7ce78]"
          >
            <LuPlus size={16} />
            Create a deal
          </button>
        </div>
      </section>

      {/* ===== KPIs ===== */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
        <KpiCard value={live} label="Live deals" tone="hot" icon={<LuTag />} />

        <KpiCard
          value={orders}
          label="Orders from deals"
          tone="gold"
          icon={<LuUtensilsCrossed />}
        />

        <KpiCard
          value={fmt(avg)}
          label="Average guest saving per order"
          tone="default"
          icon={<LuArrowDownRight />}
        />
        <KpiCard
          value={totalDeals}
          label="Total Deals"
          tone="ok"
          icon={<LuGift />}
        />
      </div>

      {/* ===== Deals list ===== */}
      <Card className="overflow-hidden">
        <div className="space-y-3.5 p-3.5 sm:p-4 lg:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-[15px] font-extrabold">
              Your deals
              <Chip tone="grey">{deals.length}</Chip>
            </h3>

            <span className="text-[11px] text-[var(--seller-muted)]">
              Manage your restaurant offers
            </span>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <label className="flex h-11 min-w-0 items-center gap-2.5 rounded-[13px] border border-[var(--seller-line)] bg-white px-3.5 text-[var(--seller-muted)] sm:w-[min(100%,300px)]">
              <LuSearch className="shrink-0" />

              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search deals"
                className="min-w-0 flex-1 border-0 bg-transparent text-[13px] text-[var(--seller-text)] outline-0 placeholder:text-[var(--seller-muted)]"
              />
            </label>

            <div className="grid grid-cols-3 gap-1 rounded-[13px] bg-[#f7ecdf] p-1 sm:flex sm:w-auto">
              {TABS.map(([k, l]) => (
                <button
                  key={k}
                  onClick={() => setTab(k)}
                  className={`flex min-h-9 cursor-pointer items-center justify-center whitespace-nowrap rounded-[10px] px-3 text-[12px] font-bold transition sm:px-4 sm:text-[13px] ${
                    tab === k
                      ? "bg-white text-[var(--seller-primary)] shadow-[0_2px_8px_rgba(80,35,25,.08)]"
                      : "text-[var(--seller-muted)] hover:text-[var(--seller-primary)]"
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
        </div>

        {shown.length === 0 ? (
          <div className="border-t border-[var(--seller-line)] px-4 py-12 text-center">
            <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-[#f8eee5] text-2xl text-[var(--seller-primary)]">
              <LuGift />
            </div>

            <p className="text-sm font-bold text-[var(--seller-text)]">
              No deals found.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 border-t border-[var(--seller-line)] bg-[#fffaf5] p-3 sm:gap-4 sm:p-4 lg:gap-5 lg:p-5">
            {shown.map((d) => {
              const pct = discountPct(d);

              return (
                <Card
                  as="article"
                  key={d.id}
                  className="overflow-hidden !rounded-[18px] !border !border-[#f0dfd2] !bg-white shadow-[0_5px_18px_rgba(122,31,43,.055)] transition-shadow hover:shadow-[0_9px_24px_rgba(122,31,43,.10)]"
                >
                  <div className="flex gap-3 p-3 sm:gap-3.5 sm:p-3.5">
                    <div
                      className={`relative h-[104px] w-[104px] flex-none overflow-hidden rounded-[14px] sm:h-[116px] sm:w-[116px] lg:h-[124px] lg:w-[124px] ${PHOTO_BG}`}
                    >
                      <Thumb src={d.image} name={d.name} />

                      {pct > 0 && (
                        <span
                          className={`${BADGE} rounded-br-[10px] px-2 py-1 text-[10px]`}
                        >
                          {pct}% off
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex items-start justify-between gap-2">
                        <h4 className="line-clamp-2 text-[16px] font-bold leading-[1.2] text-[var(--seller-text)] [font-family:var(--seller-font-serif),Georgia,serif] sm:text-[18px]">
                          {d.name}
                        </h4>

                        <span
                          className={`inline-flex flex-none items-center gap-1.5 rounded-full px-2 py-1 text-[10px] font-bold ${
                            d.on
                              ? "bg-[#e9f5eb] text-[#25834c]"
                              : "bg-[#f3eeeb] text-[var(--seller-muted)]"
                          }`}
                        >
                          <i
                            className={`h-1.5 w-1.5 rounded-full ${
                              d.on ? "bg-[#2c9b5c]" : "bg-[#aaa09a]"
                            }`}
                          />

                          {d.on ? "Active" : "Inactive"}
                        </span>
                      </div>

                      <p className="line-clamp-2 text-[11.5px] leading-[1.45] text-[var(--seller-muted)] sm:text-xs">
                        {d.items}
                      </p>

                      <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <span className="text-[20px] font-extrabold leading-none tracking-[-.025em] text-[var(--seller-primary)] sm:text-[22px]">
                          {fmt(d.price)}
                        </span>

                        {d.was > d.price && (
                          <span className="text-[11px] text-[#a8a29e] line-through">
                            {fmt(d.was)}
                          </span>
                        )}
                      </div>

                      <div className="mt-2 flex items-center gap-1.5 text-[10.5px] text-[var(--seller-muted)]">
                        <LuClock className="shrink-0" />

                        <span>{d.when}</span>

                        <span className="text-[#d7c6b9]">·</span>

                        <span>
                          {d.orders} {d.orders === 1 ? "order" : "orders"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {d.description && (
                    <div className="mx-3 border-t border-[var(--seller-line)] px-0 py-2.5 sm:mx-3.5">
                      <p className="line-clamp-2 text-[11.5px] leading-[1.5] text-[var(--seller-muted)]">
                        {d.description}
                      </p>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2 border-t border-[var(--seller-line)] bg-[#fffdfa] px-3 py-2.5 sm:px-3.5">
                    <button
                      type="button"
                      onClick={() => toggle(d.id)}
                      aria-pressed={d.on}
                      className={`inline-flex cursor-pointer items-center gap-2 text-[11px] font-bold ${
                        d.on ? "text-[#25834c]" : "text-[var(--seller-muted)]"
                      }`}
                    >
                      <span
                        className={`relative h-[19px] w-[34px] rounded-full transition ${
                          d.on ? "bg-[#319b70]" : "bg-[#c9c1bc]"
                        }`}
                      >
                        <span
                          className={`absolute top-[3px] h-[13px] w-[13px] rounded-full bg-white shadow-sm transition-all ${
                            d.on ? "left-[18px]" : "left-[3px]"
                          }`}
                        />
                      </span>

                      {d.on ? "Active" : "Inactive"}
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        className="grid h-9 w-9 cursor-pointer place-items-center rounded-[11px] border border-[var(--seller-line)] bg-white text-[15px] text-[var(--seller-text)] transition hover:border-[var(--seller-primary)] hover:text-[var(--seller-primary)]"
                        onClick={() => openModal(d)}
                        aria-label={`Edit ${d.name}`}
                        title="Edit deal"
                      >
                        <LuPencil />
                      </button>

                      <button
                        type="button"
                        className="grid h-9 w-9 cursor-pointer place-items-center rounded-[11px] border border-[#f0d6d2] bg-white text-[15px] text-[#b3261e] transition hover:bg-[#fff0ee]"
                        onClick={() => deleteDeal(d.id)}
                        aria-label={`Delete ${d.name}`}
                        title="Delete deal"
                      >
                        <LuTrash2 />
                      </button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </Card>

      {/* ===== Modal ===== */}
      {modal && (
        <SellerModal
          title={modal.id ? "Edit deal" : "Create a deal"}
          onClose={() => setModal(null)}
          onSubmit={save}
          submitLabel={modal.id ? "Save changes" : "Create deal"}
        >
          <div className="mb-3.5 block">
            <span className="mb-1.5 block text-xs font-semibold">
              Deal image{IMAGE_REQUIRED ? " *" : ""}
            </span>

            {form.image ? (
              <>
                <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-[#f3e3df]">
                  <img
                    src={form.image.url}
                    alt="Deal preview"
                    className="block h-full w-full object-cover"
                  />
                </div>

                <div className="mt-2.5 flex gap-2">
                  <label className={MINI_BTN}>
                    <LuImagePlus />
                    Change
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      hidden
                      onChange={pickImage}
                    />
                  </label>

                  <button
                    type="button"
                    onClick={removeImage}
                    className={`${MINI_BTN} !text-[#b3261e]`}
                  >
                    <LuTrash2 />
                    Remove
                  </button>
                </div>
              </>
            ) : (
              <label className="flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl border-[1.5px] border-dashed border-[#e3c9a8] bg-[var(--seller-bg)] px-3.5 py-6 text-center hover:border-[var(--seller-orange)]">
                <LuImagePlus className="text-2xl text-[var(--seller-primary)]" />

                <b className="text-[13px] text-[var(--seller-primary)]">
                  Add a photo of this deal
                </b>

                <small className="text-[11.5px] text-[var(--seller-muted)]">
                  JPG, PNG or WebP · up to {MAX_MB} MB · best in landscape
                  (16:10)
                </small>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  hidden
                  onChange={pickImage}
                />
              </label>
            )}

            {imgErr && (
              <div className="mt-2 text-xs font-semibold text-[#b3261e]">
                {imgErr}
              </div>
            )}
          </div>

          <Field label="Deal name">
            <input
              className={INPUT}
              value={form.name}
              onChange={(e) =>
                setForm({
                  ...form,
                  name: e.target.value,
                })
              }
              required
              autoFocus
            />
          </Field>

          <Field label="Items included">
            <input
              className={INPUT}
              value={form.items}
              onChange={(e) =>
                setForm({
                  ...form,
                  items: e.target.value,
                })
              }
              placeholder="e.g. 2 burgers, 2 drinks, fries (comma separated)"
            />
          </Field>

          <Field label="Description">
            <textarea
              className={INPUT}
              value={form.description}
              onChange={(e) =>
                setForm({
                  ...form,
                  description: e.target.value,
                })
              }
              placeholder="Describe your deal..."
              rows={3}
            />
          </Field>

          <Field label="Deal category">
            <select
              className={INPUT}
              value={form.category}
              onChange={(e) =>
                setForm({
                  ...form,
                  category: e.target.value,
                })
              }
              required
            >
              <option value="">Select category</option>

              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Deal price (Rs.)">
            <input
              className={INPUT}
              type="number"
              min="1"
              value={form.price}
              onChange={(e) =>
                setForm({
                  ...form,
                  price: e.target.value,
                })
              }
              required
            />
          </Field>
        </SellerModal>
      )}
    </div>
  );
}
