import { db } from '@/api/db';
import React, { useMemo } from "react";

import useOrders from "@/hooks/useOrders";
import useProducts from "@/hooks/useProducts";
import StatCard from "@/components/admin/StatCard";
import RevenueChart from "@/components/admin/RevenueChart";
import VolumeChart from "@/components/admin/VolumeChart";
import ExportInventoryButton from "@/components/admin/ExportInventoryButton";
import OrderRow from "@/components/admin/OrderRow";
import { formatPrice } from "@/lib/format";

export default function Dashboard() {
  const { orders, loading } = useOrders();
  const { products } = useProducts();

  const paid = useMemo(() => orders.filter((o) => o.status !== "pending"), [orders]);
  const revenue = paid.reduce((s, o) => s + (o.total || 0), 0);
  const units = paid.reduce((s, o) => s + (o.items || []).reduce((a, i) => a + (i.qty || 0), 0), 0);
  const aov = paid.length ? revenue / paid.length : 0;

  const charts = useMemo(() => {
    const days = [...Array(14)].map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (13 - i));
      return d;
    });
    return days.map((d) => {
      const key = d.toISOString().slice(0, 10);
      const dayOrders = paid.filter((o) => (o.created_date || "").slice(0, 10) === key);
      return {
        label: d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
        value: dayOrders.reduce((s, o) => s + (o.total || 0), 0),
        orders: dayOrders.length,
      };
    });
  }, [paid]);

  const topProducts = useMemo(() => {
    const map = {};
    paid.forEach((o) =>
      (o.items || []).forEach((i) => {
        if (!map[i.name]) map[i.name] = { name: i.name, qty: 0, revenue: 0 };
        map[i.name].qty += i.qty || 0;
        map[i.name].revenue += (i.price || 0) * (i.qty || 0);
      })
    );
    return Object.values(map).sort((a, b) => b.revenue - a.revenue).slice(0, 5);
  }, [paid]);

  const setStatus = (order, status) => db.entities.Order.update(order.id, { status });
  const recentOrders = orders.slice(0, 6);

  const lowStock = products
    .filter((p) => (p.stock ?? 0) <= 5)
    .sort((a, b) => (a.stock ?? 0) - (b.stock ?? 0))
    .slice(0, 6);

  if (loading) return <div className="h-64 bg-muted animate-pulse" />;

  return (
    <div className="space-y-12">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Revenue" value={formatPrice(revenue)} hint="Paid orders" />
        <StatCard label="Orders" value={paid.length} hint={`${orders.length - paid.length} awaiting payment`} />
        <StatCard label="Avg. order" value={formatPrice(Math.round(aov))} />
        <StatCard label="Units sold" value={units} />
      </div>

      <div>
        <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-5">Revenue · last 14 days</p>
        <RevenueChart data={charts} />
      </div>

      <div>
        <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-5">Order volume · last 14 days</p>
        <VolumeChart data={charts} />
      </div>

      <div>
        <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-2">Recent orders</p>
        {recentOrders.length === 0 ? (
          <p className="text-sm text-muted-foreground py-6">No orders yet.</p>
        ) : (
          <div>
            {recentOrders.map((order) => (
              <OrderRow key={order.id} order={order} onStatus={setStatus} />
            ))}
          </div>
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-10">
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-4">Top sellers</p>
          {topProducts.length === 0 ? (
            <p className="text-sm text-muted-foreground">No sales yet.</p>
          ) : (
            <div className="space-y-4">
              {topProducts.map((p) => (
                <div key={p.name} className="flex items-center justify-between gap-4 text-sm border-b border-border/60 pb-3">
                  <span className="truncate">{p.name}</span>
                  <span className="text-muted-foreground whitespace-nowrap">{p.qty} sold · {formatPrice(p.revenue)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between gap-4 mb-4">
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Low stock</p>
            <ExportInventoryButton products={products} />
          </div>
          {lowStock.length === 0 ? (
            <p className="text-sm text-muted-foreground">Every piece is well stocked.</p>
          ) : (
            <div className="space-y-4">
              {lowStock.map((p) => (
                <div key={p.id} className="flex items-center justify-between gap-4 text-sm border-b border-border/60 pb-3">
                  <span className="truncate">{p.name}</span>
                  <span className={`whitespace-nowrap ${(p.stock ?? 0) <= 0 ? "text-destructive" : "text-amber-600"}`}>
                    {(p.stock ?? 0) <= 0 ? "Sold out" : `${p.stock} left`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}