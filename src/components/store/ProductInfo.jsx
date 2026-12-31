import PincodeCheck from "@/components/store/PincodeCheck";
import useBrand from "@/hooks/useBrand";
import React, { useState } from "react";
import { motion } from "framer-motion";
import { Banknote, Minus, Plus, RefreshCw, RotateCcw, Star, Truck, Wallet, XCircle } from "lucide-react";
import FreeDelivery from "@/components/store/FreeDelivery";
import { useCart } from "@/lib/CartContext";
import { formatPrice } from "@/lib/format";

export default function ProductInfo({ product, average = 0, reviewCount = 0 }) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const stock = product.stock ?? 0;
  const soldOut = stock <= 0;
  const [canDeliver, setCanDeliver] = useState(true);
  const brand = useBrand();
  const [tab, setTab] = useState("");

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.8 }} className="md:py-6 flex flex-col">
      <p className="text-[11px] uppercase tracking-[0.3em] text-accent">{product.category}</p>
      <h1 className="font-display font-light text-4xl md:text-5xl mt-3 leading-tight">{product.name}</h1>
      <a href="#reviews" className="flex items-center gap-1.5 mt-4 text-sm text-muted-foreground hover:text-foreground transition-colors w-fit">
        <Star className="w-3.5 h-3.5 fill-accent text-accent" />
        {reviewCount > 0 ? `${average.toFixed(1)} · ${reviewCount} review${reviewCount === 1 ? "" : "s"}` : "Be the first to review"}
      </a>
      <div className="flex flex-wrap items-baseline gap-3 mt-6">
        <span className="text-2xl">{formatPrice(product.price)}{product.mrp > product.price && (
        <span className="ml-2 text-sm"><s className="text-muted-foreground">{formatPrice(product.mrp)}</s> <span className="text-accent">{Math.round((1 - product.price / product.mrp) * 100)}% off</span></span>
      )}</span>
        <FreeDelivery price={product.price} />
        {product.compare_at_price > product.price && <span className="text-muted-foreground line-through">{formatPrice(product.compare_at_price)}</span>}
      </div>
      <div className="grid grid-cols-2 gap-3 mt-8">
        {[["description", "Description"], ["specs", "Specifications"], ["features", "Key features"], ["how_to_use", "How to use"]].map(([key, label]) => (
          <button key={key} type="button" aria-expanded={tab === key} onClick={() => setTab(tab === key ? "" : key)} className={`h-11 border text-sm ${tab === key ? "bg-primary text-primary-foreground border-primary" : "border-border"}`}>{label}</button>
        ))}
      </div>
      {tab && (
        <p className="mt-4 text-muted-foreground leading-relaxed whitespace-pre-line">
          {product[tab] || "Not available"}
        </p>
      )}

      <div className="flex items-center gap-2 mt-8 text-sm">
        <span className={`h-2 w-2 rounded-full ${soldOut ? "bg-destructive" : stock <= 5 ? "bg-amber-500" : "bg-emerald-500"}`} />
        <motion.span key={stock} initial={{ opacity: 0.3 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
          {soldOut ? "Sold out" : `${stock} in stock`}
        </motion.span>
      </div>

      <div className="flex gap-3 mt-6">
        <div className="flex items-center border border-border">
          <button onClick={() => setQty(Math.max(1, qty - 1))} className="p-3.5 hover:bg-muted" disabled={soldOut}><Minus className="w-3.5 h-3.5" /></button>
          <span className="w-8 text-center text-sm">{qty}</span>
          <button onClick={() => setQty(Math.min(stock, qty + 1))} className="p-3.5 hover:bg-muted" disabled={soldOut}><Plus className="w-3.5 h-3.5" /></button>
        </div>
        <button
          onClick={() => add(product, qty)}
          disabled={soldOut || !canDeliver}
          className="flex-1 h-12 bg-primary text-primary-foreground text-xs uppercase tracking-[0.2em] hover:bg-primary/90 transition-colors disabled:opacity-40"
        >
          {soldOut ? "Sold out" : "Add to bag"}
        </button>
      </div>
      <PincodeCheck onResult={setCanDeliver} />

      <ul className="mt-8 pt-8 border-t border-border/60 space-y-3 text-sm text-muted-foreground">
        {[
          [Banknote, product.cod === "no" ? "Cash on delivery not available" : "Cash on delivery available"],
          product.advance > 0 && [Wallet, `Partial COD: pay ${formatPrice(product.advance)} now, rest on delivery`],
          [Truck, brand.shipping_charge > 0 ? `Shipping charge ${formatPrice(brand.shipping_charge)}` : "Free shipping"],
          [RotateCcw, product.return_days > 0 ? `${product.return_days} days return` : "Return not available"],
          [RefreshCw, product.replace_days > 0 ? `${product.replace_days} days replacement` : "Replacement not available"],
          [XCircle, product.cancellable === "yes" ? "Cancellation available" : "Cancellation not available"],
        ].filter(Boolean).map(([Icon, label]) => (
          <li key={label} className="flex items-center gap-3">
            <Icon className="w-4 h-4 shrink-0 text-accent" strokeWidth={1.5} />
            {label}
          </li>
        ))}
      </ul>
    </motion.div>
  );
}