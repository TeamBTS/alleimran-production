export const formatPrice = (n) => `Rs. ${Number(n).toLocaleString()}`;
export const discountOf = (d) => Math.round((1 - d.price / d.old) * 100);

// Image load na ho to placeholder lag jaye
export const fallbackImg = (e) => {
  const el = e.currentTarget;
  if (el.dataset.fb) return (el.style.display = "none");
  el.dataset.fb = "1";
  el.src = `https://picsum.photos/seed/${encodeURIComponent(el.alt || "food")}${Math.floor(Math.random() * 99)}/1000/700`;
};
