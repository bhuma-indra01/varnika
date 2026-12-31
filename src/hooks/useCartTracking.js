import { db } from '@/api/db';
import { useEffect, useRef } from "react";

// Saves the bag to the database once the shopper shares an email, so an
// unfinished purchase can be followed up on later.
export default function useCartTracking(form, items, subtotal) {
  const cartIdRef = useRef(null);

  useEffect(() => {
    const email = (form.email || "").trim();
    if (!email.includes("@") || items.length === 0) return;

    const timer = setTimeout(async () => {
      const payload = {
        email,
        customer_name: form.customer_name || "",
        items: items.map((i) => ({ product_id: i.id, name: i.name, price: i.price, qty: i.qty, image_url: i.image_url })),
        total: subtotal,
        recovered: false,
        reminded: false,
        last_activity: new Date().toISOString(),
      };

      try {
        if (cartIdRef.current) {
          await db.entities.AbandonedCart.update(cartIdRef.current, payload);
          return;
        }
        const existing = await db.entities.AbandonedCart.filter({ email, recovered: false }, "-created_date", 1);
        if (existing.length) {
          cartIdRef.current = existing[0].id;
          await db.entities.AbandonedCart.update(existing[0].id, payload);
        } else {
          const created = await db.entities.AbandonedCart.create(payload);
          cartIdRef.current = created.id;
        }
      } catch {
        // tracking is best-effort; never block checkout
      }
    }, 1200);

    return () => clearTimeout(timer);
  }, [form.email, form.customer_name, items, subtotal]);
}