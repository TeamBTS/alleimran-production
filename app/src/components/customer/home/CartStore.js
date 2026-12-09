// Customer ka cart ("My picks"): localStorage mein. Home, Deals aur Cart page sab yehi use karte hain.
// Cart item = { id, name, image, price, old, items: ["..."], qty }
const KEY = "customerCart";

export const getCart = () => {
  if (typeof window === "undefined") return [];
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
};

const save = (items) => {
  localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new Event("cart-updated")); // isi tab ke baaki components ko bataao
};

// deal cart mein daalo (pehle se ho to qty +1)
export const addToCart = (deal) => {
  const items = getCart();
  const found = items.find((i) => i.id === deal.id);
  if (found) found.qty += 1;
  else
    items.push({
      id: deal.id,
      name: deal.name,
      image: deal.image || "",
      price: Number(deal.price) || 0,
      old: Number(deal.old) || 0,
      items: Array.isArray(deal.items) ? deal.items : [],
      qty: 1,
    });
  save(items);
};

export const setQty = (id, qty) => {
  const q = Math.max(1, Math.min(99, qty));
  save(getCart().map((i) => (i.id === id ? { ...i, qty: q } : i)));
};

export const removeFromCart = (id) => save(getCart().filter((i) => i.id !== id));

export const clearCart = () => save([]);

// kul quantity (header ke badge ke liye)
export const cartQty = (items = getCart()) => items.reduce((s, i) => s + i.qty, 0);

// cart badalne par callback (dusre tab mein badle tab bhi). unsubscribe function return karta hai.
export const subscribeCart = (cb) => {
  window.addEventListener("cart-updated", cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener("cart-updated", cb);
    window.removeEventListener("storage", cb);
  };
};