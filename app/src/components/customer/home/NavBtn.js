import Icon from "./Icon";

export default function NavBtn({ id, label, icon, tab, setTab, href }) {
  const active = tab === id;
  return (
    <a
      href={href}
      onClick={() => setTab(id)}
      className={`flex w-14 flex-col items-center gap-0.5 py-1 text-[0.65rem] font-semibold transition-colors ${
        active ? "text-burgundy" : "text-stone-500"
      }`}
    >
      <Icon name={icon} className="size-6" />
      {label}
    </a>
  );
}
