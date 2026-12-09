import {
  LuStar,
  LuMessageCircle,
  LuThumbsUp,
} from "react-icons/lu";

const cards = [
  {
    title: "Overall Rating",
    icon: LuStar,
    color: "#e9a72e",
    background: "#fff4dc",
  },
  {
    title: "Total Reviews",
    icon: LuMessageCircle,
    color: "#781b2a",
    background: "#f8e9e9",
  },
  {
    title: "Positive Reviews",
    icon: LuThumbsUp,
    color: "#269b55",
    background: "#e9f7ed",
  },
];

export default function RatingSummary({ avg, total, positive }) {
  const values = [avg, total, `${positive}%`];

  return (
    <section className="grid grid-cols-3 gap-2 sm:gap-3">
      {cards.map((card, index) => {
        const Icon = card.icon;

        return (
          <div
            key={card.title}
            className="flex min-h-[105px] flex-col items-start justify-center gap-2 rounded-[19px] border border-[#eee1d9] bg-white p-3 shadow-[0_3px_12px_rgba(70,35,20,0.05)] sm:min-h-[112px] sm:flex-row sm:items-center sm:gap-3 sm:p-5"
          >
            <div
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full"
              style={{
                backgroundColor: card.background,
                color: card.color,
              }}
            >
              <Icon
                size={24}
                fill={index === 0 ? "currentColor" : "none"}
              />
            </div>

            <div className="min-w-0">
              <div className="text-[25px] font-extrabold leading-none text-[color:var(--seller-text)] sm:text-[27px]">
                {values[index]}
              </div>

              <p className="mb-0 mt-2 text-[12px] font-semibold text-[color:var(--seller-muted)] sm:text-[11px] lg:text-xs">
                {card.title}
              </p>
            </div>
          </div>
        );
      })}
    </section>
  );
}