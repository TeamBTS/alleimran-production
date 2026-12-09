// Label + input (or select / textarea) + hint + error. Pass as="select" or as="textarea" for those.
export default function Field({
  id,
  label,
  hint,
  error,
  prefix,
  as: Tag = "input",
  children,
  ...props
}) {
  const describedBy =
    [hint && `${id}-hint`, error && `${id}-err`].filter(Boolean).join(" ") ||
    undefined;

  return (
    <div className="grid gap-1.5">
      <label
        htmlFor={id}
        className="text-[0.84rem] font-semibold text-burgundy-dark"
      >
        {label}
      </label>
      <div
        className={`flex items-stretch overflow-hidden rounded-[14px] border bg-white focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-golden ${
          error ? "border-[#B8620A]" : "border-line"
        }`}
      >
        {prefix && (
          <span className="grid place-items-center border-r border-line bg-beige px-3.5 text-[0.85rem] font-semibold text-muted">
            {prefix}
          </span>
        )}
        <Tag
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`min-w-0 flex-1 bg-transparent px-3.5 py-3 text-[0.92rem] text-ink outline-none ${
            Tag === "textarea" ? "resize-y" : ""
          }`}
          {...props}
        >
          {children}
        </Tag>
      </div>
      {hint && (
        <p
          id={`${id}-hint`}
          className="text-[0.78rem] leading-[1.4] text-muted"
        >
          {hint}
        </p>
      )}
      {error && (
        <p
          id={`${id}-err`}
          role="alert"
          className="text-[0.78rem] font-semibold text-[#B8620A]"
        >
          {error}
        </p>
      )}
    </div>
  );
}