import React, { useEffect, useState } from "react";
import { db } from "@/api/db";
import { useAuth } from "@/lib/AuthContext";
import CheckoutForm from "@/components/store/CheckoutForm";

const FIELDS = ["customer_name", "phone", "alt_phone", "email", "address", "city", "postal_code"];
const KEY = "mim_addresses";
const complete = (a) => FIELDS.every((k) => k === "alt_phone" || String(a[k] || "").trim()) && /^[6-9]\d{9}$/.test(a.phone);

// Signed-in customers keep addresses on the server, guests on this device.
export default function AddressBook({ form, setForm, saveRef }) {
  const { user, authChecked } = useAuth();
  const [list, setList] = useState([]);
  const [editing, setEditing] = useState("new");
  const [selected, setSelected] = useState("");
  const [message, setMessage] = useState("");

  const blank = () => ({ ...Object.fromEntries(FIELDS.map((k) => [k, ""])), email: user?.email || "" });
  const choose = (a) => { setSelected(a.id); setEditing(complete(a) ? "" : a.id); setForm(Object.fromEntries(FIELDS.map((k) => [k, a[k] || ""]))); };

  useEffect(() => {
    if (!authChecked) return;
    const load = async () => {
      let saved = [];
      try {
        saved = user ? await db.getAddresses() : JSON.parse(localStorage.getItem(KEY)) || [];
      } catch {}
      setList(saved);
      if (saved[0]) choose(saved[0]);
      else setForm(blank());
    };
    load();
  }, [authChecked, user?.email]);

  const save = async () => {
    if (!complete(form)) return setMessage("Fill in all the details");
    const same = list.find((a) => FIELDS.every((k) => (a[k] || "") === (form[k] || "")));
    const id = editing === "new" ? same?.id || crypto.randomUUID() : editing || selected;
    const entry = { ...form, id };
    const next = [entry, ...list.filter((a) => a.id !== id)].slice(0, 5);
    try {
      if (user) await db.saveAddresses(next);
      else localStorage.setItem(KEY, JSON.stringify(next));
      setList(next);
      setSelected(id);
      setEditing("");
      setMessage("");
    } catch (e) { setMessage(e.message); }
  };
  saveRef.current = save;

  return (
    <div className="space-y-4">
      {list.map((a) => (
        <div key={a.id} className={`p-4 rounded border ${selected === a.id && editing !== "new" ? "border-primary" : "border-border"}`}>
          <label className="flex gap-3">
            <input type="radio" name="saved-address" checked={selected === a.id && editing !== "new"} onChange={() => choose(a)} />
            <span className="text-sm"><strong>{a.customer_name}</strong><br />{a.address}, {a.city} - {a.postal_code}<br />{[a.phone, a.alt_phone].filter(Boolean).join(" / ") || "Add mobile number"}<br />{a.email}</span>
          </label>
          <button type="button" className="mt-2 ml-7 text-sm underline" onClick={() => { choose(a); setEditing(a.id); }}>Edit</button>
        </div>
      ))}
      {list.length > 0 && editing !== "new" && (
        <button type="button" className="text-sm underline" onClick={() => { setEditing("new"); setForm(blank()); }}>+ New address</button>
      )}
      {editing && (
        <>
          <CheckoutForm form={form} setForm={setForm} />
          <button type="button" className="h-11 px-5 rounded border border-primary text-primary text-sm" onClick={save}>Save address</button>
        </>
      )}
      {message && <p role="alert" className="text-sm text-destructive">{message}</p>}
    </div>
  );
}
