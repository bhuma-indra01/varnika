import React, { useEffect, useState } from "react";
import { db } from "@/api/db";

export default function DeliverySettings() {
  const [all, setAll] = useState([]);
  const [states, setStates] = useState([]);
  const [from, setFrom] = useState("");
  const [message, setMessage] = useState("");
  useEffect(() => {
    db.getDeliverySettings().then((s) => { setAll(s.all); setStates(s.states); setFrom(s.from_address); }).catch((e) => setMessage(e.message));
  }, []);
  const toggle = (name) => setStates(states.includes(name) ? states.filter((s) => s !== name) : [...states, name]);
  const save = async () => {
    try { await db.saveDeliverySettings({ states, from_address: from }); setMessage("Saved"); } catch (e) { setMessage(e.message); }
  };

  return (
    <div className="mb-10 pb-6 border-b border-border space-y-3">
      <p className="font-display text-xl">Delivery</p>
      <details className="border border-border rounded">
        <summary className="p-3 cursor-pointer">States ({states.length ? `${states.length} selected` : "all India"})</summary>
        <div className="max-h-64 overflow-y-auto p-3 border-t border-border grid sm:grid-cols-2 gap-2">
          {all.map((name) => (
            <label key={name} className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={states.includes(name)} onChange={() => toggle(name)} /> {name}
            </label>
          ))}
        </div>
      </details>
      <textarea aria-label="From address for labels" placeholder="From address and phone (printed on shipping label)" rows={3} value={from} onChange={(e) => setFrom(e.target.value)} className="w-full p-3 text-sm rounded border border-border bg-card" />
      <button type="button" onClick={save} className="h-10 px-5 rounded bg-primary text-primary-foreground text-sm">Save delivery settings</button>
      <p role="status" className="text-sm text-muted-foreground">{message}</p>
    </div>
  );
}
