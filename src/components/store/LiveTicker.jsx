import { db } from '@/api/db';
import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

import { Image } from "@/components/ui/image";

export default function LiveTicker() {
  const [order, setOrder] = useState(null);

  useEffect(() => {
    let timer;
    const unsubscribe = db.entities.Order.subscribe((e) => {
      if (e.type !== "create") return;
      setOrder(e.data);
      clearTimeout(timer);
      timer = setTimeout(() => setOrder(null), 6000);
    });
    return () => { unsubscribe(); clearTimeout(timer); };
  }, []);

  const item = order?.items?.[0];

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-5 left-5 right-5 sm:right-auto z-50 flex items-center gap-3 bg-card/95 backdrop-blur border border-border shadow-2xl shadow-black/10 p-3 pr-5 sm:max-w-sm"
        >
          <Image src={item.image_url} alt={item.name} className="w-12 h-12 bg-muted flex-shrink-0" />
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-[0.2em] text-accent">Just purchased{order.city ? ` · ${order.city}` : ""}</p>
            <p className="text-sm truncate">{item.name}</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}