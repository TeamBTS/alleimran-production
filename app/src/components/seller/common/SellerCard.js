export default function SellerCard({ as: Tag = "div", className = "", children, ...props }) {
  return (
    <Tag
      {...(Tag === "button" ? { type: "button" } : {})}
      className={
        "rounded-[22px] border border-[color:var(--seller-line)] bg-[var(--seller-white)] shadow-[var(--seller-shadow)] " +
        className
      }
      {...props}
    >
      {children}
    </Tag>
  );
}