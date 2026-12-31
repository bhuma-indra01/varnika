import React from "react";
import { Link } from "react-router-dom";
import useBrand from "@/hooks/useBrand";
import { TAGLINE } from "@/lib/content";

// An uploaded banner replaces the built-in headline.
export default function Hero() {
  const { banner, tagline } = useBrand();
  if (banner) return <img src={banner} alt="" className="block w-full h-auto" />;
  return (
    <section className="bg-primary text-primary-foreground">
      <div className="max-w-7xl mx-auto px-5 md:px-10 py-16 md:py-28 grid md:grid-cols-[1.6fr_1fr] gap-12 items-center">
        <div>
          <p className="text-lg opacity-75">{tagline || TAGLINE}</p>
          <h1 className="mt-4 font-display text-4xl md:text-6xl leading-[1.08]">Turning ideas into digital products that make a difference</h1>
          <p className="mt-6 text-lg opacity-80 max-w-xl">I create practical digital resources for students, beginners and creators, and share what I learn along the way.</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <a href="#shop" className="rounded-lg bg-white text-primary px-6 py-3.5 font-semibold">Explore my products</a>
            <Link to="/journey" className="rounded-lg border border-white/40 px-6 py-3.5 font-semibold">My journey</Link>
          </div>
        </div>
        <div role="img" aria-label="Profile photo placeholder" className="aspect-[4/5] w-full max-w-xs rounded-2xl border border-dashed border-white/40 flex items-center justify-center text-sm opacity-70">Your photo</div>
      </div>
    </section>
  );
}
