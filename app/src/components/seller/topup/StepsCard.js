
import { LuCheck, LuClipboardCheck, LuWallet } from "react-icons/lu";

const STEP_ICONS = [LuClipboardCheck, LuCheck, LuWallet];

export default function StepsCard({ title, steps }) {
  return (
    <section className="rounded-[20px] border border-[#f3e3d2] bg-[#fff5e9] p-4 sm:p-5">
      <h3 className="mb-4 text-[14px] font-extrabold text-[#382c27]">
        <span className="mr-2 inline-grid h-7 w-7 place-items-center rounded-full bg-[#7a1f2b] text-white">
          i
        </span>
        {title}
      </h3>

      <div className="grid grid-cols-3 gap-2">
        {steps.map(([heading], i) => {
          const Icon = STEP_ICONS[i];

          return (
            <div key={heading} className="relative text-center">
              <span className="mx-auto grid h-9 w-9 place-items-center rounded-full bg-[#7a1f2b] text-white shadow-sm">
                <Icon size={17} />
              </span>

              {i < steps.length - 1 && (
                <span className="absolute left-[calc(50%+23px)] top-[17px] h-[2px] w-[calc(100%-25px)] bg-[#dfb6b4]" />
              )}

              <b className="mx-auto mt-2 block max-w-[100px] text-[10px] leading-[1.35] text-[#54252a] sm:text-[11px]">
                {heading}
              </b>
            </div>
          );
        })}
      </div>
    </section>
  );
}
