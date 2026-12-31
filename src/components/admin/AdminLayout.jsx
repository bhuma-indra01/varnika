import useBrand from "@/hooks/useBrand";
import React from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { ArrowLeft, LogOut } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";

const TABS = [
  { to: "/admin", label: "Dashboard", end: true },
  { to: "/admin/products", label: "Products" },
  { to: "/admin/cancellations", label: "Cancellations" },
  { to: "/admin/orders", label: "Orders" },
  { to: "/admin/customers", label: "Customers" },
];

export default function AdminLayout() {
  const brand = useBrand();
  const { user, logout } = useAuth();

  if (user && user.role !== "admin") {
    return (
      <div className="text-center py-32 px-5">
        <p className="font-display text-3xl font-light">Not authorized</p>
        <p className="text-muted-foreground mt-3">This area is for store administrators.</p>
        <Link to="/" className="text-xs uppercase tracking-[0.2em] border-b border-foreground pb-1 mt-6 inline-block">Back to store</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted">
      <header className="bg-primary text-primary-foreground">
        <div className="max-w-6xl mx-auto px-5 pt-5">
          <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em]">
            <Link to="/" className="inline-flex items-center gap-2"><ArrowLeft className="w-3.5 h-3.5" /> Store</Link>
            <button onClick={() => logout()} className="inline-flex items-center gap-2 uppercase"><LogOut className="w-3.5 h-3.5" /> Log out</button>
          </div>
          <h1 className="font-display text-3xl md:text-4xl mt-6">{brand.name}</h1>
          <p className="text-[11px] uppercase tracking-[0.35em] opacity-70 mt-1">Store management</p>
          <nav className="flex gap-6 mt-6 overflow-x-auto">
            {TABS.map((tab) => (
              <NavLink key={tab.to} to={tab.to} end={tab.end}
                className={({ isActive }) => `shrink-0 pb-3 text-xs uppercase tracking-[0.18em] border-b-2 ${isActive ? "border-[#c9a45c] text-[#e6cd93]" : "border-transparent opacity-75"}`}>
                {tab.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-3 py-5 md:py-8">
        <div className="bg-card border border-border shadow-sm p-4 md:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
