import React from "react";
import { ABOUT } from "@/lib/content";

export default function About() {
  return (
    <section className="max-w-3xl mx-auto px-5 pt-16">
      <h1 className="font-display text-4xl md:text-6xl">About me</h1>
      {ABOUT.map(([title, text]) => (
        <div key={title} className="mt-10">
          <h2 className="font-display text-2xl">{title}</h2>
          <p className="mt-2 text-lg text-muted-foreground">{text}</p>
        </div>
      ))}
    </section>
  );
}
