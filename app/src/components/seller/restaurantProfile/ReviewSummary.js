import { LuPencil } from "react-icons/lu";
import { OWNER, REST, kb } from "../../../../src/helper/SellerHelper";

const card =
  "flex flex-col gap-3.5 rounded-[22px] border border-[color:var(--seller-line)] bg-[color:var(--seller-white)] p-[18px] [box-shadow:var(--seller-shadow)] md:p-[22px]";
const top = "flex items-center justify-between gap-2.5";

// Seller ne jo bhi bhara, wo sab. Step 3 aur "Under review" dono me use hota hai.
// editable=true ho to Edit buttons dikhte hain, onEdit(stepNumber) se wapis jaate hain.
export default function ReviewSummary({
  values,
  logo,
  doc,
  note,
  editable,
  onEdit,
}) {
  const row = (l, v) => (
    <div className="flex justify-between gap-4 text-[13px]" key={l}>
      <span className="flex-none text-[color:var(--seller-muted)]">{l}</span>
      <b className="break-words text-right font-semibold">{v || "—"}</b>
    </div>
  );

  const editBtn = (step) =>
    editable && (
      <button
        type="button"
        className="inline-flex h-[38px] cursor-pointer items-center justify-center gap-2 rounded-[14px] border border-[color:var(--seller-line)] bg-white px-3.5 text-[13px] font-bold !text-[color:var(--seller-primary)] hover:bg-[color:var(--seller-bg)]"
        onClick={() => onEdit(step)}
      >
        <LuPencil /> Edit
      </button>
    );

  return (
    <>
      <section className={card}>
        <div className={top}>
          <h2 className="text-[15px] font-bold">Owner</h2>
          {editBtn(0)}
        </div>
        {OWNER.map((f) => row(f.label, values[f.k]))}
      </section>

      <section className={card}>
        <div className={top}>
          <h2 className="text-[15px] font-bold">Restaurant</h2>
          {editBtn(0)}
        </div>
        {row("Logo", logo ? "Added" : "Not added")}
        {REST.map((f) => row(f.label, values[f.k]))}
      </section>

      <section className={card}>
        <div className={top}>
          <h2 className="text-[15px] font-bold">Documents</h2>
          {editBtn(1)}
        </div>
        {row(
          "File",
          doc ? `${doc.name}${doc.size ? ` · ${kb(doc.size)}` : ""}` : "",
        )}
        {row("Note", note)}
      </section>
    </>
  );
}
