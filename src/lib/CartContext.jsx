import React, { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => JSON.parse(localStorage.getItem("mim_cart") || "[]"));
  const [open, setOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem("mim_cart", JSON.stringify(items));
  }, [items]);

  const add = (p, qty = 1) => {
    const max = p.stock ?? 99;
    setItems((prev) => {
      const ex = prev.find((i) => i.id === p.id);
      if (ex) return prev.map((i) => (i.id === p.id ? { ...i, qty: Math.min(max, i.qty + qty) } : i));
      return [...prev, { id: p.id, name: p.name, price: p.price, image_url: p.image_url, qty: Math.min(max, qty) }];
    });
    setOpen(true);
  };

  const setQty = (id, qty) =>
    setItems((prev) => (qty <= 0 ? prev.filter((i) => i.id !== id) : prev.map((i) => (i.id === id ? { ...i, qty } : i))));

  const clear = () => setItems([]);
  const count = items.reduce((s, i) => s + i.qty, 0);
  const subtotal = items.reduce((s, i) => s + i.qty * i.price, 0);

  return (
    <CartContext.Provider value={{ items, add, setQty, clear, count, subtotal, open, setOpen }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);