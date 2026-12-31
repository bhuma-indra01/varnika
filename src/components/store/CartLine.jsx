import React from "react";
import { Minus, Plus, X } from "lucide-react";
import { Image } from "@/components/ui/image";
import { useCart } from "@/lib/CartContext";
import { formatPrice } from "@/lib/format";

export default function CartLine({ item }) {
  const { setQty } = useCart();
  return (
    <div className="flex gap-4 py-5">
      <Image src={item.image_url} alt={item.name} className="w-20 h-24 bg-muted flex-shrink-0" />
      <div className="flex-1 flex flex-col">
        <div className="flex justify-between gap-2">
          <p className="text-sm font-medium leading-snug">{item.name}</p>
          <button onClick={() => setQty(item.id, 0)} className="text-muted-foreground hover:text-foreground" aria-label="Remove">
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
        <p className="text-sm text-muted-foreground mt-1">{formatPrice(item.price)}</p>
        <div className="mt-auto flex items-center border border-border w-fit">
          <button onClick={() => setQty(item.id, item.qty - 1)} className="p-2 hover:bg-muted"><Minus className="w-3 h-3" /></button>
          <span className="w-8 text-center text-sm">{item.qty}</span>
          <button onClick={() => setQty(item.id, item.qty + 1)} className="p-2 hover:bg-muted"><Plus className="w-3 h-3" /></button>
        </div>
      </div>
    </div>
  );
}