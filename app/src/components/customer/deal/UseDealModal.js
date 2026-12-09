"use client";
import { useEffect, useState } from "react";

// Deal detail modal ke liye: selected deal + page scroll lock + Escape se band
export default function useDealModal() {
  const [selected, setSelected] = useState(null);

  // modal khula ho to page scroll band
  useEffect(() => {
    document.body.style.overflow = selected ? "hidden" : "";
    return () => (document.body.style.overflow = "");
  }, [selected]);

  // Escape dabane se modal band
  useEffect(() => {
    if (!selected) return;
    const onKey = (e) => e.key === "Escape" && setSelected(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  return { selected, open: setSelected, close: () => setSelected(null) };
}