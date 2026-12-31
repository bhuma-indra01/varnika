import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import { Image } from "@/components/ui/image";
import { useCart } from "@/lib/CartContext";
import { formatPrice } from "@/lib/format";
import StockBadge from "@/components/store/StockBadge";

const ProductCard = React.forwardRef(function ProductCard({ product }, ref) {
  const { add } = useCart();
  const soldOut = (product.stock ?? 0) <= 0;

  return (
    <motion.div ref={ref} layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} className="group">
      <Link to={`/product/${product.id}`} className="block relative min-h-[8rem] overflow-hidden bg-muted">
        <Image src={product.image_url} alt={product.name} className={`block w-full h-auto transition-transform duration-[1.2s] ease-out group-hover:scale-105 ${soldOut ? "opacity-50" : ""}`} />
        <div className="absolute top-3 left-3"><StockBadge stock={product.stock} /></div>
        {!soldOut && (
          <button
            onClick={(e) => { e.preventDefault(); add(product); }}
            className="absolute bottom-3 right-3 w-10 h-10 bg-background/90 backdrop-blur flex items-center justify-center opacity-100 md:opacity-0 md:translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 hover:bg-primary hover:text-primary-foreground"
            aria-label="Add to bag"
          >
            <Plus className="w-4 h-4" strokeWidth={1.5} />
          </button>
        )}
      </Link>
      <div className="pt-4">
        <div className="min-w-0">
          <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{product.category}</p>
          <Link to={`/product/${product.id}`} className="block mt-1 text-sm truncate hover:text-accent transition-colors">{product.name}</Link>
        </div>
        <div className="mt-1 text-sm">
          <p>{formatPrice(product.price)}{product.mrp > product.price && (
        <span className="ml-2 text-sm"><s className="text-muted-foreground">{formatPrice(product.mrp)}</s> <span className="text-accent">{Math.round((1 - product.price / product.mrp) * 100)}% off</span></span>
      )}</p>
          {product.compare_at_price > product.price && <p className="text-xs text-muted-foreground line-through">{formatPrice(product.compare_at_price)}</p>}
        </div>
      </div>
    </motion.div>
  );
});

export default ProductCard;