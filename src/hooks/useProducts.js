import { db } from '@/api/db';
import { useEffect, useState } from "react";

export default function useProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    db.entities.Product.list("-created_date", 200).then((p) => {
      setProducts(p);
      setLoading(false);
    });
    const unsubscribe = db.entities.Product.subscribe(({ type, id, data }) => {
      setProducts((prev) => {
        if (type === "delete") return prev.filter((p) => p.id !== id);
        if (type === "create") return [data, ...prev.filter((p) => p.id !== id)];
        return prev.map((p) => (p.id === id ? { ...p, ...data } : p));
      });
    });
    return unsubscribe;
  }, []);

  return { products, loading };
}