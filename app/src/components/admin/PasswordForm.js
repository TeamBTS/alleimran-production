"use client";
import { useCallback, useRef, useState } from "react";
import { Icon } from "./SettingsCard";
import PasswordDialog from "./PasswordDialog";

// Just a button on the page. The password steps happen in a dialog.
export default function PasswordForm({ onSaved }) {
  const [open, setOpen] = useState(false);
  const btn = useRef(null);

  const close = useCallback(() => {
    setOpen(false);
    requestAnimationFrame(() => btn.current?.focus());
  }, []);

  return (
    <section
      className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-3.5 rounded-[22px] border border-line bg-white px-6 py-[22px] font-body shadow-[0_8px_24px_rgba(122,31,43,0.07)]"
      aria-labelledby="pw-card-title"
    >
      <span
        className="grid size-11 flex-none place-items-center rounded-xl bg-[#FDF0E0] [&_svg]:size-[22px] [&_svg]:fill-none [&_svg]:stroke-orange [&_svg]:stroke-[1.8] [&_svg]:[stroke-linecap:round] [&_svg]:[stroke-linejoin:round]"
        aria-hidden="true"
      >
        <Icon name="lock" />
      </span>
      <div className="min-w-0 flex-[1_1_220px]">
        <h2
          id="pw-card-title"
          className="text-[1.19rem] leading-[1.25] font-semibold text-burgundy"
        >
          Password
        </h2>
      </div>
      <button
        ref={btn}
        type="button"
        className="btn px-[26px] py-3 text-[0.875rem]"
        onClick={() => setOpen(true)}
      >
        Change password
      </button>

      {open && (
        <PasswordDialog
          onClose={close}
          onChanged={() => {
            onSaved("Password changed");
          }}
        />
      )}
    </section>
  );
}
