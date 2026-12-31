import React from "react";

export default function StatCard({ label, value, hint }) {
  return (
    <div className="border border-border/60 p-5">
      <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{label}</p>
      <p className="font-display text-3xl font-light mt-2">{value}</p>
      {hint && <p className="text-xs text-muted-foreground mt-1">{hint}</p>}
    </div>
  );
}