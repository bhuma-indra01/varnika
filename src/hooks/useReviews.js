import { db } from '@/api/db';
import { useEffect, useState } from "react";

export default function useReviews(productId) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!productId) return;
    setLoading(true);
    db.entities.Review.filter({ product_id: productId }, "-created_date", 100).then((r) => {
      setReviews(r);
      setLoading(false);
    });
    const unsubscribe = db.entities.Review.subscribe((event) => {
      if (event.data?.product_id !== productId) return;
      setReviews((prev) => {
        if (event.type === "delete") return prev.filter((r) => r.id !== event.id);
        if (event.type === "create") return prev.some((r) => r.id === event.id) ? prev : [event.data, ...prev];
        return prev.map((r) => (r.id === event.id ? { ...r, ...event.data } : r));
      });
    });
    return unsubscribe;
  }, [productId]);

  const count = reviews.length;
  const average = count ? reviews.reduce((s, r) => s + (r.rating || 0), 0) / count : 0;

  return { reviews, average, count, loading };
}