import React from "react";
import useBrand from "@/hooks/useBrand";

// An uploaded banner replaces the built-in headline.
export default function Hero() {
  const { banner, tagline } = useBrand();
  if (banner) return <img src={banner} alt="" className="block w-full h-auto" />;
  return (
    <section className="bg-primary text-primary-foreground">
      <div className="max-w-7xl mx-auto px-5 md:px-10 py-20 md:py-32">
        <h1 className="font-display text-4xl md:text-7xl leading-[1.05] max-w-3xl">Digital products that help you get work done</h1>
        <p className="mt-6 text-lg opacity-80 max-w-xl">{tagline || "Practical resources made by an independent creator. Browse the collection and pick what you need."}</p>
        <a href="#shop" className="inline-block mt-9 rounded-lg bg-white text-primary px-7 py-3.5 font-semibold">Browse products</a>
      </div>
    </section>
  );
}
