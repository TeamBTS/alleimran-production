const base =
  "flex h-11 items-center gap-2 rounded-[14px] border border-[color:var(--seller-line)] bg-white px-3 text-[color:var(--seller-text)] ";

/* as="label"  -> dropdown wrapper ("Showing [7 days]")
   as="button" -> sort / filter button */
export default function SellerSelectBox({ as: Tag = "label", children, ...props }) {
  return (
    <Tag
      {...(Tag === "button" ? { type: "button" } : {})}
      className={base + (Tag === "button" ? "cursor-pointer" : "text-[13px]")}
      {...props}
    >
      {children}
    </Tag>
  );
}