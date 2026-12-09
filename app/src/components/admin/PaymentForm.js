"use client";
import { useState } from "react";
import SettingsCard, { Details, FormFoot } from "./SettingsCard";
import Field from "./Field";

function PaymentEdit({ saved, onSave, onCancel }) {
  const [v, setV] = useState(saved);
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });

  const errors = {
    payment_method: !v.payment_method.trim() ? "Enter the payment method." : "",
    account_title: !v.account_title.trim() ? "Enter the account title." : "",
    account_number: !v.account_number.trim() ? "Enter the account number." : "",
    payment_instructions:
      v.payment_instructions.trim().length < 10
        ? "Write at least 10 characters so vendors know how to pay."
        : "",
  };
  const valid = Object.values(errors).every((e) => !e);
  const dirty = JSON.stringify(v) !== JSON.stringify(saved);

  const submit = (e) => {
    e.preventDefault();
    if (!dirty || !valid) return;
    onSave(v);
  };

  return (
    <form className="grid gap-4" onSubmit={submit} noValidate>
      <Field
        id="payment_method"
        label="Payment method"
        value={v.payment_method}
        onChange={set("payment_method")}
        error={errors.payment_method}
        placeholder="Bank name or wallet"
        autoComplete="off"
      />
      <Field
        id="account_title"
        label="Account title"
        value={v.account_title}
        onChange={set("account_title")}
        error={errors.account_title}
        placeholder="Name on the account"
        autoComplete="off"
      />
      <Field
        id="account_number"
        label="Account number or IBAN"
        value={v.account_number}
        onChange={set("account_number")}
        error={errors.account_number}
        placeholder="Add the account vendors should pay into"
        autoComplete="off"
      />
      <Field
        id="payment_instructions"
        label="Instructions for vendors"
        as="textarea"
        rows={4}
        value={v.payment_instructions}
        onChange={set("payment_instructions")}
        error={errors.payment_instructions}
        hint="Vendors see this when they send a top-up request."
      />
      <FormFoot onCancel={onCancel} disabled={!dirty || !valid} dirty={dirty} />
    </form>
  );
}

export default function PaymentForm({ initial, onSave }) {
  const [saved, setSaved] = useState(initial);
  const missing = !saved.account_title.trim() || !saved.account_number.trim();

  return (
    <SettingsCard
      icon="bank"
      title="Top-up payment details"
      subtitle="Where restaurants send their top-up money"
      editName="Edit top-up payment details"
      view={
        <>
          {missing && (
            <p
              className="mb-5 flex gap-2.5 rounded-[14px] border border-golden bg-[#FDF1D4] px-3.5 py-3 text-[0.84rem] leading-[1.45]"
              role="status"
            >
              <b className="flex-none text-[#9A4F06]" aria-hidden="true">
                ▲
              </b>
              <span>
                Restaurants cannot see where to pay yet. Add the account title
                and number so they can send top-ups.
              </span>
            </p>
          )}
          <Details
            cols={2}
            items={[
              { label: "Payment method", value: saved.payment_method },
              { label: "Account title", value: saved.account_title },
              {
                label: "Account number",
                value: saved.account_number,
                style: "mono",
              },
              {
                label: "Instructions for vendors",
                value: saved.payment_instructions,
                wide: true,
                style: "long",
              },
            ]}
          />
        </>
      }
      form={(close) => (
        <PaymentEdit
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
