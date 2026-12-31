import { db } from '@/api/db';
import { useEffect, useState } from "react";

export default function useOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    db.entities.Order.list("-created_date", 300).then((o) => {
      setOrders(o);
      setLoading(false);
    });
    const unsubscribe = db.entities.Order.subscribe(({ type, id, data }) => {
      setOrders((prev) => {
        if (type === "delete") return prev.filter((o) => o.id !== id);
        if (type === "create") return [data, ...prev.filter((o) => o.id !== id)];
        return prev.map((o) => (o.id === id ? { ...o, ...data } : o));
      });
    });
    return unsubscribe;
  }, []);

  return { orders, loading };
}