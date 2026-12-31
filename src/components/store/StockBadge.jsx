import React from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function StockBadge({ stock = 0 }) {
  let label = null;
  if (stock <= 0) label = "Sold out";
  else if (stock <= 5) label = `Only ${stock} left`;
  return (
    <AnimatePresence mode="wait">
      {label && (
        <motion.span
          key={label}
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className={`inline-block px-2.5 py-1 text-[10px] uppercase tracking-[0.15em] ${stock <= 0 ? "bg-primary text-primary-foreground" : "bg-background/90 backdrop-blur text-foreground"}`}
        >
          {label}
        </motion.span>
      )}
    </AnimatePresence>
  );
}