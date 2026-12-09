import { LuStar } from "react-icons/lu";

export default function SellerStars({ n }) {
  return (
    <span className="inline-flex gap-0.5 text-[color:var(--seller-gold)]">
      {[1, 2, 3, 4, 5].map((i) => (
        <LuStar key={i} fill={i <= Math.round(n) ? "currentColor" : "none"} />
      ))}
    </span>
  );
}