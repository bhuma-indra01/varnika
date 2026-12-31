import React from "react";
import { motion } from "framer-motion";

const STEPS = ["placed", "processing", "shipped", "delivered"];

export default function OrderStatusTrack({ status }) {
  const current = STEPS.indexOf(status);
  return (
    <div className="relative">
      <div className="absolute top-[5px] left-0 right-0 h-px bg-border" />
      <motion.div className="absolute top-[5px] left-0 h-px bg-accent" initial={false} animate={{ width: `${(current / (STEPS.length - 1)) * 100}%` }} transition={{ duration: 0.8 }} />
      <div className="relative flex justify-between">
        {STEPS.map((s, i) => (
          <div key={s} className="flex flex-col items-center gap-3">
            <span className={`w-[11px] h-[11px] rounded-full border transition-colors duration-500 ${i <= current ? "bg-accent border-accent" : "bg-background border-border"}`} />
            <span className={`text-[10px] uppercase tracking-[0.15em] ${i <= current ? "text-foreground" : "text-muted-foreground"}`}>{s}</span>
          </div>
        ))}
      </div>
    </div>
  );
}