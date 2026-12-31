import React, { useMemo, useState } from "react";
import { AnimatePresence } from "framer-motion";
import useProducts from "@/hooks/useProducts";
import Hero from "@/components/store/Hero";
import ProductCard from "@/components/store/ProductCard";
import CatalogToolbar from "@/components/store/CatalogToolbar";

export default function Home() {
  const { products, loading } = useProducts();
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");

  const categories = useMemo(() => [...new Set(products.map((p) => p.category).filter(Boolean))], [products]);
  const visible = products.filter(
    (p) => (category === "All" || p.category === category) && p.name.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <>
      <Hero />
      <section id="shop" className="max-w-7xl mx-auto px-5 md:px-10 pt-20 md:pt-28 scroll-mt-20">
        <div className="mb-10">
          <h2 className="font-display text-3xl md:text-5xl">All products</h2>
          <p className="mt-3 text-muted-foreground">Search by name or filter by category.</p>
        </div>
        <CatalogToolbar categories={categories} active={category} onChange={setCategory} query={query} onQuery={setQuery} />
        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-12">
            {Array.from({ length: 8 }).map((_, i) => <div key={i} className="aspect-[4/5] bg-muted animate-pulse" />)}
          </div>
        ) : visible.length === 0 ? (
          <p className="text-center text-muted-foreground py-24">{products.length ? "No products match your search. Try another word or category." : "New products are coming soon."}</p>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-12">
            <AnimatePresence mode="popLayout">
              {visible.map((p) => <ProductCard key={p.id} product={p} />)}
            </AnimatePresence>
          </div>
        )}
      </section>
      <section id="about" className="max-w-7xl mx-auto px-5 md:px-10 pt-24 grid md:grid-cols-2 gap-6 scroll-mt-20">
        <h2 className="font-display text-3xl md:text-4xl">About the creator</h2>
        <p className="text-lg text-muted-foreground max-w-xl">I am documenting my journey as a digital product creator, with a focus on real value. <a href="/about" className="text-accent underline">Read my story</a></p>
      </section>
    </>
  );
}