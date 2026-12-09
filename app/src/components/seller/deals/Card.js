export default function Card({ as: Tag = "section", className = "", children, ...props }) {
  return (
    <Tag
      className={`rounded-[22px] border border-[var(--seller-line)] bg-[var(--seller-white)] shadow-[var(--seller-shadow)] ${className}`}
      {...props}
    >
      {children}
    </Tag>
  );
}