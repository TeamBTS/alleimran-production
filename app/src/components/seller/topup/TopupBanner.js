
import { LuStore, LuArrowRight, LuCheck, LuClock } from "react-icons/lu";
import { fmt } from "../../../helper/SellerHelper";
import TopupButton from "./TopupButton";

export default function TopupBanner({ state, name, min, onTopup }) {
  const config = {
    notlive: {
      icon: <LuStore size={19} />,
      title: `${name} isn't live yet`,
      text: `Top up at least ${fmt(min)} to make your restaurant visible to guests.`,
      style: "border-[#f2d8b8] bg-[#fff5e8] text-[#80511f]",
    },
    pending: {
      icon: <LuClock size={19} />,
      title: "Your top-up is under review",
      text: "Your restaurant will be activated once the transfer is approved.",
      style: "border-[#f2d8b8] bg-[#fff5e8] text-[#80511f]",
    },
    live: {
      icon: <LuCheck size={19} />,
      title: `${name} is live`,
      text: "Guests can discover your deals by scanning your table QR codes.",
      style: "border-[#cce7d8] bg-[#eff9f3] text-[#276b4d]",
    },
  };

  const item = config[state] || config.notlive;

  return (
    <section
      className={`mb-4 flex items-center gap-3 rounded-[16px] border px-3.5 py-3 ${item.style}`}
    >
      <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-white/80">
        {item.icon}
      </span>

      <div className="min-w-0 flex-1">
        <b className="block text-[12px] font-bold">{item.title}</b>
        <p className="mb-0 mt-0.5 text-[10.5px] leading-[1.4] opacity-80">
          {item.text}
        </p>
      </div>

      {state === "notlive" && (
        <button
          type="button"
          onClick={onTopup}
          className="flex flex-none items-center gap-1 rounded-xl bg-[#7a1f2b] px-3 py-2.5 text-[10px] font-bold text-white"
        >
          Top up <LuArrowRight size={13} />
        </button>
      )}
    </section>
  );
}
