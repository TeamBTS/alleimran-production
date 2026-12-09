import Icon from "./Icon";

export default function Logo({ className = "", row = false }) {
  return (
    <a href="/" className={`items-center leading-none ${row ? "flex-row gap-2.5" : "flex flex-col"} ${className}`}>
      <span className="grid size-9 place-items-center rounded-xl bg-burgundy text-beige lg:size-11">
        <Icon name="flame" className="size-5 lg:size-6" stroke={2} />
      </span>
      <span className={`font-display text-burgundy-dark ${row ? "text-2xl" : "mt-1 text-[1.05rem]"}`}>Al Imran</span>
    </a>
  );
}
