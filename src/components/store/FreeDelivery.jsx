import React from "react";
import useBrand from "@/hooks/useBrand";
import { formatPrice } from "@/lib/format";

// Shown beside a product price.
export default function FreeDelivery({ price }) {
  const { shipping_charge, free_above } = useBrand();
  if (!(shipping_charge > 0 && free_above > 0)) return null;
  return (
    <span className="text-xs text-accent">
      {price >= free_above ? "Free delivery" : `Free delivery above ${formatPrice(free_above)}`}
    </span>
  );
}
