import React from "react";
import { Image } from "@/components/ui/image";
import { formatPrice } from "@/lib/format";

export default function OrderSummary({ items, total, shipping = 0 }) {
  return (
    <div className="bg-secondary/60 p-6 md:p-8">
      <p className="text-[11px] uppercase tracking-[0.3em] text-muted-foreground mb-6">Summary</p>
      <div className="space-y-5">
        {items.map((i) => (
          <div key={i.id || i.product_id} className="flex gap-4 items-center">
            <div className="relative">
              <Image src={i.image_url} alt={i.name} className="w-14 h-16 bg-muted" />
              <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-primary text-primary-foreground text-[10px] flex items-center justify-center">{i.qty}</span>
            </div>
            <p className="flex-1 text-sm">{i.name}</p>
            <p className="text-sm">{formatPrice(i.price * i.qty)}</p>
          </div>
        ))}
      </div>
      <div className="border-t border-border mt-6 pt-6 space-y-2 text-sm">
        <div className="flex justify-between text-muted-foreground"><span>Shipping</span><span>{shipping > 0 ? formatPrice(shipping) : "Free"}</span></div>
        <div className="flex justify-between text-base font-medium"><span>Total</span><span>{formatPrice(total)}</span></div>
      </div>
    </div>
  );
}