import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { db } from "@/api/db";
import { useAuth } from "@/lib/AuthContext";
import CancelButton from "@/components/store/CancelButton";

export default function MyOrders() {
  const { user, authChecked } = useAuth();
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    if (user) db.myOrders().then(setOrders).catch((e) => setError(e.message));
  }, [user?.email]);

  if (!authChecked) return null;
  return (
    <div className="max-w-2xl mx-auto px-5 py-12">
      <h1 className="font-display text-3xl mb-6">My orders</h1>
      {!user && <p><Link to="/login" className="underline">Log in</Link> to see your orders.</p>}
      {error && <p role="alert" className="text-destructive">{error}</p>}
      {orders?.length === 0 && <p className="text-muted-foreground">No orders yet.</p>}
      {orders?.map((o) => (
        <div key={o.id} className="py-5 border-b border-border space-y-3">
          <div className="flex justify-between gap-3">
            <Link to={"/order/" + o.id} className="underline">Order #{o.id.slice(-8)}</Link>
            <span className="capitalize text-sm">{o.status === "pending" ? "Awaiting payment" : o.status}</span>
          </div>
          <p className="text-sm text-muted-foreground">{o.items.map((i) => `${i.name} × ${i.qty}`).join(", ")}</p>
          <p className="text-sm">₹{o.total} · {new Date(o.created_date).toLocaleDateString("en-IN")}</p>
          <CancelButton order={o} onDone={(changed) => setOrders(orders.map((x) => (x.id === changed.id ? changed : x)))} />
        </div>
      ))}
    </div>
  );
}
