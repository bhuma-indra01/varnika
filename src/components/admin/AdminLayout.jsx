import useBrand from "@/hooks/useBrand";
import React from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { ArrowLeft, LogOut, LayoutDashboard, Package, XCircle, ShoppingCart, Users } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";

const TABS = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/cancellations", label: "Cancellations", icon: XCircle },
  { to: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { to: "/admin/customers", label: "Customers", icon: Users },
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
    <div className="min-h-screen bg-muted md:flex">
      <aside className="bg-primary text-primary-foreground md:w-60 md:shrink-0 md:h-screen md:sticky md:top-0 flex flex-col">
        <div className="px-5 py-5">
          <p className="font-display text-xl">{brand.name}</p>
          <p className="text-sm opacity-60">Admin</p>
        </div>
        <nav className="flex md:flex-col gap-1 px-3 pb-3 overflow-x-auto">
          {TABS.map(({ to, label, end, icon: Icon }) => (
            <NavLink key={to} to={to} end={end}
              className={({ isActive }) => `shrink-0 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${isActive ? "bg-white text-primary font-semibold" : "opacity-75 hover:bg-white/10"}`}>
              <Icon className="w-4 h-4" /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="flex md:flex-col gap-5 md:gap-3 px-6 pb-4 md:mt-auto md:pb-6 text-sm opacity-75">
          <Link to="/" className="inline-flex items-center gap-2"><ArrowLeft className="w-4 h-4" /> View store</Link>
          <button onClick={() => logout()} className="inline-flex items-center gap-2"><LogOut className="w-4 h-4" /> Log out</button>
        </div>
      </aside>
      <main className="flex-1 min-w-0 px-3 py-4 md:p-8">
        <div className="max-w-6xl mx-auto bg-card border border-border rounded-xl p-4 md:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
