import React, { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Mail, MapPin, Phone } from "lucide-react";
import useOrders from "@/hooks/useOrders";
import { formatPrice } from "@/lib/format";

export default function CustomerDetail() {
  const { key } = useParams();
  const { orders, loading } = useOrders();
  const target = decodeURIComponent(key || "").toLowerCase();

  const history = useMemo(
    () =>
      orders
        .filter((o) => (o.email || o.customer_name || "unknown").toLowerCase() === target)
        .sort((a, b) => (b.created_date || "").localeCompare(a.created_date || "")),
    [orders, target]
  );

  if (loading) return <div className="h-64 bg-muted animate-pulse" />;
  if (history.length === 0) return <p className="text-sm text-muted-foreground py-16 text-center">Customer not found.</p>;

  const latest = history[0];
  const spend = history.reduce((s, o) => s + (o.total || 0), 0);
  const paidOrders = history.filter((o) => o.status !== "pending");
  const units = paidOrders.reduce((s, o) => s + (o.items || []).reduce((a, i) => a + (i.qty || 0), 0), 0);

  return (
    <div>
      <Link to="/admin/customers" className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground transition-colors mb-8">
        <ArrowLeft className="w-3.5 h-3.5" /> All customers
      </Link>

      <h2 className="font-display font-light text-4xl">{latest.customer_name || "Guest"}</h2>

      <div className="grid md:grid-cols-2 gap-10 mt-10">
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-4">Contact</p>
          <div className="space-y-3 text-sm">
            <p className="flex items-start gap-3"><Mail className="w-4 h-4 mt-0.5 text-muted-foreground" strokeWidth={1.5} /> {latest.email || "—"}</p>
            <p className="flex items-start gap-3"><MapPin className="w-4 h-4 mt-0.5 text-muted-foreground" strokeWidth={1.5} /> {[latest.address, latest.city, latest.postal_code].filter(Boolean).join(", ") || "—"}</p>
            <p className="flex items-start gap-3 text-muted-foreground"><Phone className="w-4 h-4 mt-0.5" strokeWidth={1.5} /> No phone on file</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="border border-border/60 p-5">
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Total spend</p>
            <p className="font-display text-3xl font-light mt-2">{formatPrice(spend)}</p>
          </div>
          <div className="border border-border/60 p-5">
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Orders</p>
            <p className="font-display text-3xl font-light mt-2">{history.length}</p>
          </div>
          <div className="border border-border/60 p-5">
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Avg. order</p>
            <p className="font-display text-3xl font-light mt-2">{formatPrice(Math.round(spend / history.length))}</p>
          </div>
          <div className="border border-border/60 p-5">
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Units bought</p>
            <p className="font-display text-3xl font-light mt-2">{units}</p>
          </div>
        </div>
      </div>

      <div className="mt-14">
        <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-6">Purchase history</p>
        {history.map((order) => (
          <div key={order.id} className="border-b border-border/60 py-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm">#{order.id.slice(-8)}</p>
                <p className="text-xs text-muted-foreground">
                  {new Date(order.created_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm">{formatPrice(order.total)}</p>
                <p className={`text-xs capitalize ${order.status === "pending" ? "text-amber-600" : "text-muted-foreground"}`}>{order.status}</p>
              </div>
            </div>
            <div className="mt-3 space-y-1">
              {(order.items || []).map((item, i) => (
                <p key={i} className="text-xs text-muted-foreground">
                  {item.qty} × {item.name} — {formatPrice(item.price * item.qty)}
                </p>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}