import React, { useState } from "react";
import { JOURNEY } from "@/lib/content";

export default function Journey() {
  const [open, setOpen] = useState(0);
  return (
    <section className="max-w-3xl mx-auto px-5 pt-16">
      <h1 className="font-display text-4xl md:text-6xl">My journey</h1>
      <ol className="mt-10 border-l-2 border-border">
        {JOURNEY.map((m, i) => (
          <li key={m.title} className="pl-6 pb-8">
            <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i} className="text-left">
              <span className="block font-display text-xl">{m.title}</span>
              <span className="text-sm text-accent">{m.status}{m.date ? `, ${m.date}` : ""}</span>
            </button>
            {open === i && <p className="mt-2 text-muted-foreground">{m.text}</p>}
          </li>
        ))}
      </ol>
    </section>
  );
}
