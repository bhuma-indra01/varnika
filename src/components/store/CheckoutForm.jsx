import React from "react";

const FIELDS = [
  { name: "customer_name", label: "Full name", span: 2 },
  { name: "phone", label: "Mobile number", type: "tel", span: 1, pattern: "[6-9][0-9]{9}" },
  { name: "alt_phone", label: "Alternate number (optional)", type: "tel", span: 1, pattern: "[6-9][0-9]{9}", optional: true },
  { name: "email", label: "Email", type: "email", span: 2 },
  { name: "address", label: "Address", span: 2 },
  { name: "city", label: "City", span: 1 },
  { name: "postal_code", label: "Postal code", span: 1 },
];

export default function CheckoutForm({ form, setForm }) {
  return (
    <div className="grid grid-cols-2 gap-x-5 gap-y-7">
      {FIELDS.map((f) => (
        <label key={f.name} className={f.span === 2 ? "col-span-2" : "col-span-2 sm:col-span-1"}>
          <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{f.label}</span>
          <input
            required={!f.optional}
            pattern={f.pattern}
            maxLength={f.type === "tel" ? 10 : undefined}
            type={f.type || "text"}
            value={form[f.name] || ""}
            onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
            className="mt-2 w-full bg-transparent border-b border-border focus:border-foreground outline-none py-2 transition-colors"
          />
        </label>
      ))}
    </div>
  );
}