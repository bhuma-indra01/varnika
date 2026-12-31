import React from "react";
import { Star } from "lucide-react";

export default function StarRating({ value = 0, onChange, size = "sm" }) {
  const cls = size === "lg" ? "w-5 h-5" : "w-3.5 h-3.5";
  const interactive = typeof onChange === "function";

  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={!interactive}
          onClick={() => onChange?.(n)}
          className={interactive ? "p-0.5 transition-transform hover:scale-110" : "cursor-default"}
          aria-label={`${n} star${n === 1 ? "" : "s"}`}
        >
          <Star
            className={`${cls} ${n <= Math.round(value) ? "fill-accent text-accent" : "text-muted-foreground/40"}`}
            strokeWidth={1.5}
          />
        </button>
      ))}
    </div>
  );
}