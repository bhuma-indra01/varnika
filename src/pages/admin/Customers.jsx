import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import useOrders from "@/hooks/useOrders";
import { formatPrice } from "@/lib/format";

export default function Customers() {
  const { orders, loading } = useOrders();

  const customers = useMemo(() => {
    const map = {};
    orders.forEach((o) => {
      const key = (o.email || o.customer_name || "unknown").toLowerCase();
      if (!map[key]) {
        map[key] = { key, name: o.customer_name || "Guest", email: o.email || "", city: o.city || "", orders: 0, spend: 0, last: o.created_date };
      }
      map[key].orders += 1;
      map[key].spend += o.total || 0;
      if ((o.created_date || "") > (map[key].last || "")) map[key].last = o.created_date;
    });
    return Object.values(map).sort((a, b) => b.spend - a.spend);
  }, [orders]);

  if (loading) return <div className="h-64 bg-muted animate-pulse" />;
  if (customers.length === 0) return <p className="text-sm text-muted-foreground py-16 text-center">No customers yet.</p>;

  return (
    <div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        <div className="border border-border/60 p-5">
          <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Customers</p>
          <p className="font-display text-3xl font-light mt-2">{customers.length}</p>
        </div>
        <div className="border border-border/60 p-5">
          <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Repeat buyers</p>
          <p className="font-display text-3xl font-light mt-2">{customers.filter((c) => c.orders > 1).length}</p>
        </div>
        <div className="border border-border/60 p-5 col-span-2">
          <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Lifetime value</p>
          <p className="font-display text-3xl font-light mt-2">{formatPrice(customers.reduce((s, c) => s + c.spend, 0))}</p>
        </div>
      </div>

      {customers.map((c) => (
        <Link
          key={c.key}
          to={`/admin/customers/${encodeURIComponent(c.key)}`}
          className="py-5 flex items-center justify-between gap-4 border-b border-border/60 hover:bg-muted/40 transition-colors"
        >
          <div className="min-w-0">
            <p className="text-sm font-medium truncate">{c.name}</p>
            <p className="text-xs text-muted-foreground truncate">{c.email}{c.city ? ` · ${c.city}` : ""}</p>
          </div>
          <div className="flex items-center gap-4 whitespace-nowrap">
            <div className="text-right">
              <p className="text-sm">{formatPrice(c.spend)}</p>
              <p className="text-xs text-muted-foreground">{c.orders} {c.orders === 1 ? "order" : "orders"}</p>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </div>
        </Link>
      ))}
    </div>
  );
}