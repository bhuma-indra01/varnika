import { db } from '@/api/db';
import React, { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Check } from "lucide-react";

import { confirmCheckout } from "@/functions/confirmCheckout";
import { useCart } from "@/lib/CartContext";
import OrderStatusTrack from "@/components/store/OrderStatusTrack";
import CancelButton from "@/components/store/CancelButton";
import OrderSummary from "@/components/store/OrderSummary";

export default function OrderConfirmation() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [order, setOrder] = useState(null);
  const { clear } = useCart();

  useEffect(() => {
    confirmCheckout({ order_id: id, session_id: sessionId || undefined })
      .then((res) => setOrder(res?.data?.order ?? res?.order ?? null))
      .catch(() => setOrder(null));
    const unsubscribe = db.entities.Order.subscribe((e) => {
      if (e.id === id && e.type === "update") setOrder((o) => ({ ...o, ...e.data }));
    });
    return unsubscribe;
  }, [id, sessionId]);

  useEffect(() => {
    if (order && order.status !== "pending") clear();
  }, [order?.status]);

  if (!order) {
    return (
      <div className="py-32 flex justify-center">
        <div className="w-6 h-6 border-2 border-border border-t-foreground rounded-full animate-spin" />
      </div>
    );
  }

  if (order.status === "cancelled") {
    return (
      <div className="max-w-xl mx-auto px-5 py-24 text-center">
        <h1 className="font-display text-3xl">Order cancelled</h1>
        <p className="text-muted-foreground mt-4">{order.payment_id ? "Your payment will be refunded by the store." : "You have not been charged."}</p>
        <Link to="/" className="underline inline-block mt-8">Continue shopping</Link>
      </div>
    );
  }

  if (order.status === "pending") {
    return (
      <div className="max-w-xl mx-auto px-5 md:px-10 py-24 text-center">
        <div className="w-10 h-10 mx-auto border-2 border-border border-t-accent rounded-full animate-spin" />
        <h1 className="font-display font-light text-3xl md:text-4xl mt-8">Confirming your payment…</h1>
        <p className="text-muted-foreground mt-4">
          This page updates on its own the moment your payment is confirmed.
        </p>
        <Link to="/checkout" className="text-xs uppercase tracking-[0.2em] border-b border-foreground pb-1 mt-8 inline-block hover:text-accent hover:border-accent transition-colors">
          Back to checkout
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-5 md:px-10 py-16 md:py-24">
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200, damping: 15 }} className="w-14 h-14 rounded-full bg-accent text-accent-foreground flex items-center justify-center mx-auto">
        <Check className="w-6 h-6" strokeWidth={1.5} />
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-center mt-8">
        <h1 className="font-display font-light text-4xl md:text-5xl">Thank you, {order.customer_name?.split(" ")[0] || "friend"}.</h1>
        <p className="text-muted-foreground mt-4">{order.payment === "partial" ? `Advance ₹${order.advance} received. Pay ₹${order.total - order.advance} when it is delivered.` : order.payment_id ? "Payment received. Your order is placed." : "Your order is placed. Pay cash when it is delivered."}</p>
        <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground mt-2">Order #{order.id.slice(-8)}</p>
      </motion.div>
      <div className="my-16"><OrderStatusTrack status={order.status || "placed"} /></div>
      <OrderSummary items={order.items || []} total={order.total} shipping={order.shipping} />
      <div className="text-center mt-12 space-y-6">
        <CancelButton order={order} onDone={setOrder} />
        <Link to="/" className="text-xs uppercase tracking-[0.2em] border-b border-foreground pb-1 hover:text-accent hover:border-accent transition-colors">Continue shopping</Link>
      </div>
    </div>
  );
}