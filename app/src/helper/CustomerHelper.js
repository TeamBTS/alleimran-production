"use client";
import { useSyncExternalStore } from "react";

export const pretty = (s) =>
  String(s || "")
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

/* ---------- Price helpers ---------- */
export const formatPrice = (n) =>
  `Rs. ${Number(n ?? 0).toLocaleString("en-PK")}`;

export const discountOf = (deal) => {
  const price = Number(deal?.deal_price ?? 0);
  const original = Number(deal?.original_price ?? 0);

  if (!original || price >= original) return 0;

  return Math.round((1 - price / original) * 100);
};

/* ---------- Small localStorage store (one per kind of data) ----------
   Each store has its own cache, listeners and localStorage key, so the basket
   and the orders can never overwrite each other. */
const EMPTY = [];

function createStore(prefix) {
  const cache = {};
  const listeners = new Set();
  const keyOf = (slug) => `all-e-imran:${prefix}:${slug}`;

  const read = (slug) => {
    try {
      return JSON.parse(localStorage.getItem(keyOf(slug))) || EMPTY;
    } catch {
      return EMPTY;
    }
  };
  const get = (slug) => (cache[slug] ??= read(slug));
  const write = (slug, items) => {
    cache[slug] = items;
    try {
      localStorage.setItem(keyOf(slug), JSON.stringify(items));
    } catch {}
    listeners.forEach((l) => l());
  };
  const subscribe = (cb) => {
    const onStorage = () => {
      Object.keys(cache).forEach((s) => delete cache[s]);
      cb();
    };
    listeners.add(cb);
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(cb);
      window.removeEventListener("storage", onStorage);
    };
  };
  const useStore = (slug) =>
    useSyncExternalStore(
      subscribe,
      () => get(slug),
      () => EMPTY,
    );

  return { get, write, useStore };
}

const basketStore = createStore("basket");
const orderStore = createStore("orders");

/* ---------- Basket ---------- */
export function useBasket(slug) {
  const items = basketStore.useStore(slug);
  const current = () => basketStore.get(slug);
  const write = (next) => basketStore.write(slug, next);

  const add = (deal) => {
    const list = current();
    write(
      list.some((i) => i.id === deal.id)
        ? list.map((i) => (i.id === deal.id ? { ...i, qty: i.qty + 1 } : i))
        : [
            ...list,
            {
              id: deal.id,
              name: deal.name,
              image: deal.image,
              price: deal.price,
              original: deal.original,
              serves: deal.serves,
              qty: 1,
            },
          ],
    );
  };
  const setQty = (id, qty) =>
    write(
      qty < 1
        ? current().filter((i) => i.id !== id)
        : current().map((i) =>
            i.id === id ? { ...i, qty: Math.min(qty, 20) } : i,
          ),
    );
  const remove = (id) => write(current().filter((i) => i.id !== id));
  const clear = () => write(EMPTY);

  const count = items.reduce((s, i) => s + i.qty, 0);
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);
  const savings = items.reduce((s, i) => s + (i.original - i.price) * i.qty, 0);
  return { items, count, total, savings, add, setQty, remove, clear };
}

/* ---------- Orders ---------- */
export const saveOrder = (slug, order) =>
  orderStore.write(slug, [order, ...orderStore.get(slug)].slice(0, 20));

export const useOrders = (slug) => orderStore.useStore(slug);
