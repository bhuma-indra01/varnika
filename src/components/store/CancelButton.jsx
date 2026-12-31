import React, { useState } from "react";
import { db } from "@/api/db";

export const canCancel = (order) =>
  ["pending", "placed"].includes(order.status) && order.items?.length > 0 && order.items.every((i) => i.cancellable === "yes");

export default function CancelButton({ order, onDone }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (!canCancel(order)) return null;
  const cancel = async () => {
    if (!window.confirm("Cancel this order?")) return;
    setBusy(true);
    try { onDone(await db.cancel(order.id)); } catch (e) { setError(e.message); }
    setBusy(false);
  };
  return (
    <div>
      <button type="button" disabled={busy} onClick={cancel} className="h-10 px-4 rounded border border-destructive text-destructive text-sm">
        {busy ? "Cancelling…" : "Cancel order"}
      </button>
      {error && <p role="alert" className="text-sm text-destructive mt-2">{error}</p>}
    </div>
  );
}
