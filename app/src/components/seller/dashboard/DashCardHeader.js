export default function DashCardHeader({ title, sub, action }) {
  return (
    <header className="mb-3.5 flex items-start justify-between gap-2.5">
      <div>
        <h3 className="m-0 text-[16px] font-bold">{title}</h3>
        <small className="text-[12px] text-[color:var(--seller-muted)]">{sub}</small>
      </div>
      {action}
    </header>
  );
}