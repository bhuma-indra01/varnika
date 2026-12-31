import React from "react";
import { Link } from "react-router-dom";
import useBrand from "@/hooks/useBrand";

export default function Footer() {
  const brand = useBrand();
  return (
    <footer className="bg-primary text-primary-foreground mt-24">
      <div className="max-w-7xl mx-auto px-5 md:px-10 py-14 flex flex-col md:flex-row justify-between gap-8">
        <div>
          <p className="font-display text-2xl">{brand.name}</p>
          {brand.tagline && <p className="mt-2 text-sm opacity-75">{brand.tagline}</p>}
        </div>
        <nav className="flex gap-6 text-sm">
          <Link to="/">Home</Link>
          <Link to="/about">About</Link>
          <Link to="/journey">Journey</Link>
          <Link to="/orders">My orders</Link>
          <Link to="/login">Log in</Link>
        </nav>
      </div>
      <p className="max-w-7xl mx-auto px-5 md:px-10 pb-8 text-xs opacity-60">© {new Date().getFullYear()} {brand.name}</p>
    </footer>
  );
}
