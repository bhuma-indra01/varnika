import useBrand from "@/hooks/useBrand";
import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { Menu, ShoppingBag, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useCart } from "@/lib/CartContext";

export default function Header() {
  const { count, setOpen } = useCart();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const brand = useBrand();
  const [menu, setMenu] = React.useState(false);
  const item = "block w-full text-left px-5 py-3 hover:bg-muted";
  const pick = (action) => () => { setMenu(false); action(); };
  const shop = () => {
    navigate("/");
    setTimeout(() => document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" }), 100);
  };
  return (
    <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-xl border-b border-border/60">
      <div className="max-w-7xl mx-auto px-5 md:px-10 h-16 md:h-20 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 min-w-0">
          {brand.url && <img src={brand.url} alt="" className="h-10 w-10 shrink-0 object-contain" />}
          <span className="flex flex-col min-w-0">
            <span className="font-display text-lg md:text-3xl whitespace-nowrap">{brand.name}</span>
            {brand.tagline && <span className="text-[11px] md:text-xs text-muted-foreground truncate">{brand.tagline}</span>}
          </span>
        </Link>
        <div className="flex items-center gap-2 shrink-0">
        <button onClick={() => setOpen(true)} className="relative p-2 hover:opacity-70 transition-opacity" aria-label="Open bag">
          <ShoppingBag className="w-5 h-5" strokeWidth={1.4} />
          <AnimatePresence>
            {count > 0 && (
              <motion.span
                key={count}
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-accent text-accent-foreground text-[10px] font-medium flex items-center justify-center"
              >
                {count}
              </motion.span>
            )}
          </AnimatePresence>
        </button>
        <button onClick={() => setMenu(!menu)} className="p-2 -mr-2" aria-label="Menu" aria-expanded={menu}>
          {menu ? <X className="w-6 h-6" strokeWidth={1.4} /> : <Menu className="w-6 h-6" strokeWidth={1.4} />}
        </button>
        </div>
      </div>
      {menu && (
        <>
          <div className="fixed inset-0 top-16 md:top-20 h-screen" onClick={() => setMenu(false)} />
          <nav className="absolute right-3 top-full mt-1 w-48 py-1 rounded border border-border bg-card shadow-lg text-sm">
            <button className={item} onClick={pick(() => navigate("/"))}>Home</button>
            <button className={item} onClick={pick(shop)}>Shop</button>
            <button className={item} onClick={pick(() => navigate("/about"))}>About me</button>
            <button className={item} onClick={pick(() => navigate("/journey"))}>My journey</button>
            <button className={item} onClick={pick(() => navigate("/orders"))}>My orders</button>
            <button className={item} onClick={pick(() => setOpen(true))}>Cart{count > 0 ? ` (${count})` : ""}</button>
            <button className={item} onClick={pick(user ? logout : () => navigate("/login"))}>{user ? "Log out" : "Log in"}</button>
          </nav>
        </>
      )}
    </header>
  );
}
