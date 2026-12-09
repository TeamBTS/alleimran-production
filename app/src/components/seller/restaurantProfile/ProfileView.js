const card =
  "flex flex-col gap-3.5 rounded-[22px] border border-[color:var(--seller-line)] bg-[color:var(--seller-white)] p-[18px] [box-shadow:var(--seller-shadow)] md:p-[22px]";

// Approved hone ke baad ka view mode. Data seedha backend (restaurant) se.
export default function ProfileView({ restaurant: r, fileUrl }) {
  const row = (l, v) => (
    <div className="flex justify-between gap-4 text-[13px]" key={l}>
      <span className="flex-none text-[color:var(--seller-muted)]">{l}</span>
      <b className="break-words text-right font-semibold">{v || "—"}</b>
    </div>
  );

  const logo = fileUrl(r.logo_path);
  const submitted = r.created_at
    ? new Date(r.created_at).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "";

  return (
    <>
      <section className={card}>
        <div className="flex items-start gap-4">
          <div className="grid h-[76px] w-[76px] flex-none cursor-default place-items-center overflow-hidden rounded-[22px] border border-[color:var(--seller-line)] bg-[color:var(--seller-primary)] font-[family-name:var(--seller-font-serif),Georgia,serif] text-[32px] text-white">
            {logo ? (
              <img
                src={logo}
                alt="Restaurant logo"
                className="h-full w-full object-cover"
              />
            ) : (
              (r.restaurant_name || "R").charAt(0)
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="break-words font-[family-name:var(--seller-font-serif),Georgia,serif] text-[22px] font-medium">
              {r.restaurant_name}
            </h2>
            <p className="mt-1 text-[13px] leading-normal text-[color:var(--seller-muted)]">
              {r.description || "No description yet."}
            </p>
          </div>
        </div>
      </section>

      <div className="grid items-start gap-4 md:grid-cols-2 md:gap-5">
        <section className={card}>
          <h2 className="text-[15px] font-bold">Contact and location</h2>
          {row("Restaurant phone", r.phoneNo)}
          {row("Street address", r.address)}
          {row("City", r.city)}
          <p className="text-[13px] leading-normal text-[color:var(--seller-muted)]">
            Your personal details are in Settings.
          </p>
        </section>

        <section className={card}>
          <div className="flex items-center justify-between gap-2.5">
            <h2 className="text-[15px] font-bold">Verification</h2>
            <span className="inline-flex items-center rounded-full bg-[#e0f3ea] px-[11px] py-[5px] text-xs font-bold text-[#1f7a4d]">
              Approved
            </span>
          </div>
          {row("Document", r.doc_path ? "KYC Document" : "")}
          {row("Submitted", submitted)}
        </section>
      </div>
    </>
  );
}
