import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "@/lib/CartContext";
import AddressBook from "@/components/store/AddressBook";
import OrderSummary from "@/components/store/OrderSummary";
import { db } from "@/api/db";
import loadScript from "@/lib/loadScript";

export default function Checkout() {
  const { items, subtotal } = useCart();
  const [form, setForm] = useState({ customer_name: "", email: "", address: "", city: "", postal_code: "" });
  const [busy, setBusy] = useState(false);
  const saveAddress = React.useRef(() => {});
  const [error, setError] = useState("");

  const [online, setOnline] = useState(false);
  const [quote, setQuote] = useState(null);
  React.useEffect(() => { db.quote(items).then(setQuote).catch((e) => setError(e.message)); }, [items]);
  React.useEffect(() => { db.config().then((c) => setOnline(c.online)); }, []);
  const done = (id) => window.location.assign("/order/" + id);

  const submit = async (e) => {
    e.preventDefault();
    const payment = e.nativeEvent.submitter?.value || "cod";
    setBusy(true);
    setError("");
    try {
      if (payment !== "cod") await loadScript("https://checkout.razorpay.com/v1/checkout.js");
      const order = await db.order({ ...form, items, payment });
      await saveAddress.current();
      if (!order.razorpay) return done(order.id);
      const box = new window.Razorpay({
        ...order.razorpay,
        currency: "INR",
        timeout: 900,
        name: document.title,
        prefill: { name: form.customer_name, email: form.email, contact: form.phone },
        handler: async (response) => {
          try {
            await db.verify({ ...response, id: order.id });
            done(order.id);
          } catch (err) {
            setError(err.message);
            setBusy(false);
          }
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      box.open();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  if (!items.length) {
    return (
      <div className="py-32 text-center">
        <p>Your bag is empty.</p>
        <Link to="/" className="inline-block mt-4 underline">Continue shopping</Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="max-w-5xl mx-auto px-5 py-12 grid gap-10 md:grid-cols-2">
      <div>
        <h1 className="font-display text-3xl mb-8">Checkout</h1>
        <AddressBook form={form} setForm={setForm} saveRef={saveAddress} />
      </div>
      <div>
        <OrderSummary items={items} total={quote?.total ?? subtotal} shipping={quote?.shipping} />
        {error && <p role="alert" className="mt-4 text-destructive">{error}</p>}
        {online && (
          <button type="submit" value="online" disabled={busy} className="mt-4 w-full h-12 bg-primary text-primary-foreground disabled:opacity-60">
            {busy ? "Please wait…" : "Pay online"}
          </button>
        )}
        {quote?.advance > 0 && (
          <button type="submit" value="partial" disabled={busy} className="mt-3 w-full h-12 border border-primary text-primary disabled:opacity-60">
            Partial COD: pay ₹{quote.advance} now, ₹{quote.total - quote.advance} on delivery
          </button>
        )}
        {quote?.cod && (
          <button type="submit" value="cod" disabled={busy} className="mt-3 w-full h-12 border border-primary text-primary disabled:opacity-60">
            Cash on delivery
          </button>
        )}
        {quote && !quote.cod && <p className="mt-3 text-sm text-muted-foreground">Cash on delivery is not available for this order.</p>}
      </div>
    </form>
  );
}
