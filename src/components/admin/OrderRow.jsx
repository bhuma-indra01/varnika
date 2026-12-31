import ShippingLabel from "@/components/admin/ShippingLabel";
import { db } from "@/api/db";
import React from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatPrice } from "@/lib/format";

const STATUSES = ["pending", "placed", "processing", "shipped", "delivered"];

export default function OrderRow({ order, onStatus }) {
  const count = (order.items || []).reduce((s, i) => s + (i.qty || 0), 0);
  const date = order.created_date ? new Date(order.created_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "";

  return (
    <div className="py-5 border-b border-border/60">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium truncate">{order.customer_name || "Guest"}</p>
          <p className="text-xs text-muted-foreground truncate">{order.email}</p>
          <p className="text-xs">{[order.phone, order.alt_phone].filter(Boolean).join(" / ")}</p>
          <p className="text-xs text-muted-foreground">{[order.address, order.city, order.postal_code].filter(Boolean).join(", ")}</p>
        </div>
        <div className="text-right">
          <p className="text-sm">{formatPrice(order.total)}</p>
          {order.status !== "pending" && order.payment === "partial" && <p className="text-[11px] text-muted-foreground">Collect {formatPrice(order.total - order.advance)}</p>}
          {order.status === "pending" && <p className="text-[10px] uppercase tracking-[0.15em] text-amber-600 mt-0.5">Awaiting payment</p>}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 mt-3">
        <p className="text-xs text-muted-foreground">
          #{order.id.slice(-8)} · {count} {count === 1 ? "item" : "items"} · {date}
        </p>
        {order.status !== "pending" && <ShippingLabel order={order} />}
        {!["cancelled", "delivered"].includes(order.status) && (
          <button type="button" className="h-8 px-3 text-xs border border-destructive text-destructive"
            onClick={async () => {
              if (!window.confirm("Cancel this order?")) return;
              try { await db.cancel(order.id); window.location.reload(); } catch (e) { window.alert(e.message); }
            }}>
            Cancel order
          </button>
        )}
        <Select value={order.status} onValueChange={(value) => onStatus(order, value)}>
          <SelectTrigger className="h-8 w-[150px] text-xs rounded-none">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUSES.map((s) => (
              <SelectItem key={s} value={s} className="text-xs capitalize">{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}