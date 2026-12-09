"use client";
import { useState } from "react";
import SettingsCard, { Details, FormFoot } from "./SettingsCard";
import Field from "./Field";
import { initialOf } from "../../helper/AdminHelper";

// The form only exists while editing, so Cancel throws away whatever was typed
function ProfileEdit({ saved, onSave, onCancel }) {
  const [v, setV] = useState(saved);
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });

  const errors = {
    name: v.name.trim().length < 2 ? "Enter your name." : "",
    email: !/^\S+@\S+\.\S+$/.test(v.email.trim())
      ? "Enter a valid email address."
      : "",
  };
  const valid = !errors.name && !errors.email;
  const dirty = JSON.stringify(v) !== JSON.stringify(saved);

  const submit = (e) => {
    e.preventDefault();
    if (!dirty || !valid) return;
    onSave(v);
  };

  return (
    <form className="grid gap-4" onSubmit={submit} noValidate>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-x-5 gap-y-[18px]">
        <Field
          id="name"
          label="Name"
          value={v.name}
          onChange={set("name")}
          error={errors.name}
          autoComplete="name"
        />
        <Field
          id="email"
          label="Email"
          type="email"
          value={v.email}
          onChange={set("email")}
          error={errors.email}
          autoComplete="email"
        />
      </div>
      <FormFoot onCancel={onCancel} disabled={!dirty || !valid} dirty={dirty} />
    </form>
  );
}

export default function ProfileForm({ initial, onSave }) {
  const [saved, setSaved] = useState(initial);

  return (
    <SettingsCard
      icon="user"
      title="Admin Profile"
      editLabel="Edit Profile"
      lead={
        <div className="flex flex-wrap items-center gap-x-6 gap-y-[18px]">
          <span
            className="relative grid size-24 flex-none place-items-center rounded-full bg-linear-to-br from-burgundy to-[#A33A47] text-[2.4rem] font-semibold text-white shadow-[0_0_0_5px_#FDF0E0]"
            aria-hidden="true"
          >
            {initialOf(saved.name)}
            <i className="absolute right-[3px] bottom-[5px] size-[18px] rounded-full border-[3px] border-white bg-[#2F9E5B]" />
          </span>
          <div className="min-w-0">
            <h3 className="text-2xl leading-[1.2] font-semibold text-ink">
              {saved.name}
            </h3>
            <span className="mt-2 mb-1.5 inline-block rounded-full bg-[#FDF0E0] px-3.5 py-1 text-[0.75rem] font-semibold text-[#8A4A06]">
              Super Admin
            </span>
            <p className="text-[0.875rem] [overflow-wrap:anywhere] text-muted">
              {saved.email}
            </p>
          </div>
        </div>
      }
      view={
        <Details
          items={[
            { label: "Name", value: saved.name },
            { label: "Email", value: saved.email },
          ]}
        />
      }
      form={(close) => (
        <ProfileEdit
          saved={saved}
          onCancel={close}
          onSave={async (v) => {
            if (await onSave(v)) {
              setSaved(v);
              close();
            }
          }}
        />
      )}
    />
  );
}
