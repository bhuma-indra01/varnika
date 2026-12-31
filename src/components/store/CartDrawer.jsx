import React from "react";
import { useNavigate } from "react-router-dom";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useCart } from "@/lib/CartContext";
import { formatPrice } from "@/lib/format";
import CartLine from "@/components/store/CartLine";

export default function CartDrawer() {
  const { items, open, setOpen, subtotal } = useCart();
  const navigate = useNavigate();

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent className="w-full sm:max-w-md flex flex-col bg-background p-0">
        <SheetHeader className="px-6 pt-6 pb-4 border-b border-border/60">
          <SheetTitle className="font-display font-light text-2xl">Your bag</SheetTitle>
        </SheetHeader>
        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-6">
            <p className="font-display text-xl font-light">Your bag is empty</p>
            <p className="text-sm text-muted-foreground mt-2">Discover something beautiful.</p>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6 divide-y divide-border/60">
              {items.map((i) => <CartLine key={i.id} item={i} />)}
            </div>
            <div className="border-t border-border/60 p-6 space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium">{formatPrice(subtotal)}</span>
              </div>
              <button
                onClick={() => { setOpen(false); navigate("/checkout"); }}
                className="w-full h-12 bg-primary text-primary-foreground text-xs uppercase tracking-[0.2em] hover:bg-primary/90 transition-colors"
              >
                Checkout
              </button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}