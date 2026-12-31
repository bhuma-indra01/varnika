import { db } from '@/api/db';
import React, { useState } from "react";

import useOrders from "@/hooks/useOrders";
import OrderRow from "@/components/admin/OrderRow";

const FILTERS = ["All", "Pending", "Placed", "Processing", "Shipped", "Delivered"];

export default function Orders() {
  const { orders, loading } = useOrders();
  const [filter, setFilter] = useState("All");

  const visible = filter === "All" ? orders : orders.filter((o) => o.status === filter.toLowerCase());

  const setStatus = (order, status) => db.entities.Order.update(order.id, { status });

  if (loading) return <div className="h-64 bg-muted animate-pulse" />;

  return (
    <div>
      <div className="flex gap-5 mb-8 overflow-x-auto -mx-5 px-5 md:mx-0 md:px-0">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`pb-1.5 text-xs uppercase tracking-[0.2em] whitespace-nowrap border-b transition-colors ${
              filter === f ? "border-accent text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="text-sm text-muted-foreground py-16 text-center">No orders here yet.</p>
      ) : (
        <div>
          {visible.map((order) => (
            <OrderRow key={order.id} order={order} onStatus={setStatus} />
          ))}
        </div>
      )}
    </div>
  );
}