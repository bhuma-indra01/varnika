import React from "react";
import { Search } from "lucide-react";

export default function CatalogToolbar({ categories, active, onChange, query, onQuery }) {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 mb-10">
      <div className="flex gap-6 overflow-x-auto -mx-5 px-5 md:mx-0 md:px-0 scrollbar-none">
        {["All", ...categories].map((c) => (
          <button
            key={c}
            onClick={() => onChange(c)}
            className={`relative pb-1.5 text-xs uppercase tracking-[0.2em] whitespace-nowrap transition-colors ${active === c ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}
          >
            {c}
            <span className={`absolute left-0 bottom-0 h-px bg-accent transition-all duration-500 ${active === c ? "w-full" : "w-0"}`} />
          </button>
        ))}
      </div>
      <div className="relative md:w-64">
        <Search className="absolute left-0 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" strokeWidth={1.5} />
        <input
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder="Search"
          className="w-full bg-transparent border-b border-border focus:border-foreground outline-none pl-7 py-2 text-sm transition-colors placeholder:text-muted-foreground"
        />
      </div>
    </div>
  );
}