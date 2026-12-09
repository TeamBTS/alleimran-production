// Section title + white card jis mein rows aati hain (rows ke beech line)
export default function MoreSection({ title, children }) {
  return (
    <section>
      {title && <h2 className="mb-2 px-1 font-display text-[1.25rem] text-burgundy-dark">{title}</h2>}
      <div className="divide-y divide-line overflow-hidden rounded-[20px] border border-line bg-white shadow-[0_8px_20px_rgba(122,31,43,0.06)]">
        {children}
      </div>
    </section>
  );
}