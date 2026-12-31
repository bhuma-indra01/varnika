import React from "react";

export default function StatCard({ label, value, hint }) {
  return (
    <div className="rounded-xl border border-border bg-background p-4 md:p-5 min-w-0">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="font-display text-2xl md:text-3xl mt-2 break-words">{value}</p>
      {hint && <p className="text-xs text-muted-foreground mt-1">{hint}</p>}
    </div>
  );
}
