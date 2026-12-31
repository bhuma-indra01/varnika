import React, { useEffect, useState } from "react";
import { db } from "@/api/db";

const refund = (o) => (!o.payment_id ? 0 : o.payment === "partial" ? o.advance : o.total);

export default function Cancellations() {
  const [orders, setOrders] = useState(null);
  useEffect(() => { db.cancelledOrders().then(setOrders).catch(() => setOrders([])); }, []);
  if (!orders) return <p>Loading…</p>;
  if (!orders.length) return <p className="text-muted-foreground">No cancelled orders.</p>;
  return (
    <ul>
      {orders.map((o) => (
        <li key={o.id} className="py-4 border-b border-border text-sm space-y-1">
          <p className="font-medium">#{o.id.slice(-8)} · {o.customer_name} · ₹{o.total}</p>
          <p>{[o.phone, o.alt_phone].filter(Boolean).join(" / ")}</p>
          <p className="text-muted-foreground">{o.items.map((i) => `${i.code || ""} ${i.name} × ${i.qty}`).join(", ")}</p>
          <p>Cancelled on {new Date(o.cancelled_date).toLocaleDateString("en-IN")}</p>
          {refund(o) > 0 && <p className="text-destructive">Refund ₹{refund(o)} in Razorpay (payment {o.payment_id})</p>}
        </li>
      ))}
    </ul>
  );
}
