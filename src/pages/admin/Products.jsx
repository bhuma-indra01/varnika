import React, { useEffect, useState } from "react";
import { db } from "@/api/db";
import LogoSettings from "@/components/admin/LogoSettings";
import DeliverySettings from "@/components/admin/DeliverySettings";
import ImageCropper from "@/components/admin/ImageCropper";

const EMPTY = { name: "", price: "", mrp: "", stock: "", category: "", description: "", specs: "", return_days: "", replace_days: "", cancellable: "no", cod: "yes", advance: "", features: "", how_to_use: "" };
const LABELS = { name: "Product name", price: "Your price ₹", mrp: "MRP ₹", stock: "Stock", category: "Category", advance: "Partial COD ₹", return_days: "Return days", replace_days: "Replace days", cod: "COD", cancellable: "Cancellation", description: "Description", specs: "Specifications (one per line)", features: "Key features (one per line)", how_to_use: "How to use (one step per line)" };

export default function Products() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [images, setImages] = useState([]);
  const [queue, setQueue] = useState([]);
  const [uploading, setUploading] = useState(false);
  const upload = async (blob) => {
    setQueue((q) => q.slice(1));
    setUploading(true);
    try {
      const { url } = await db.upload(blob);
      setImages((list) => [...list, url]);
    } catch (e) { setError(e.message); }
    setUploading(false);
  };
  const load = () => db.entities.Product.list().then(setItems);
  useEffect(() => { load(); }, []);

  const run = async (action) => {
    setError("");
    try { await action(); await load(); } catch (e) { setError(e.message); }
  };
  const submit = (e) => {
    e.preventDefault();
    run(async () => {
      const data = { ...form, images, image_url: images[0] || "" };
      await (form.id ? db.entities.Product.update(form.id, data) : db.entities.Product.create(data));
      setForm(EMPTY);
      setImages([]);
    });
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const box = "mt-1 w-full h-10 px-2 text-sm rounded border border-border bg-card";
  const small = (k, type = "text") => (
    <label className="block text-xs">{LABELS[k]}
      <input type={type} min="0" value={form[k] || (form[k] === 0 ? 0 : "")} onChange={set(k)} className={box} />
    </label>
  );
  const wide = (k) => <div className="col-span-2">{small(k)}</div>;
  const pick = (k, options) => (
    <label className="block text-xs">{LABELS[k]}
      <select value={form[k] || (k === "cod" ? "yes" : "no")} onChange={set(k)} className={box}>
        {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
      </select>
    </label>
  );

  return (
    <div>
    <LogoSettings />
    <DeliverySettings />
    <div className="grid gap-10 md:grid-cols-2">
      <form onSubmit={submit} className="space-y-3">
        <div className="grid grid-cols-2 gap-2">
          {wide("name")}
          {small("category")}
          {small("mrp", "number")}
          {small("price", "number")}
          {small("stock", "number")}
          <p className="col-span-2 text-xs text-muted-foreground">Razorpay fee is added to your price when you save.</p>
          <div className="col-span-2 grid grid-cols-3 gap-2 items-end">
            {small("return_days", "number")}
            {small("replace_days", "number")}
            {small("advance", "number")}
          </div>
          {pick("cod", [["yes", "Available"], ["no", "Unavailable"]])}
          {pick("cancellable", [["yes", "Available"], ["no", "Unavailable"]])}
          {["description", "specs", "features", "how_to_use"].map((k) => (
            <textarea key={k} aria-label={LABELS[k]} placeholder={LABELS[k]} rows={3} value={form[k] ?? ""} onChange={set(k)} className="col-span-2 p-2 text-sm rounded border border-border bg-card" />
          ))}
        </div>
        <label className="block">
          <span className="text-sm">Photos (first one is the main photo)</span>
          <input type="file" accept="image/*" multiple className="block mt-2 w-full text-sm" onChange={(e) => { setQueue([...e.target.files]); e.target.value = ""; }} />
        </label>
        <div className="flex flex-wrap gap-2">
          {images.map((url) => (
            <div key={url} className="w-20">
              <img src={url} alt="" className="w-20 h-24 object-cover" />
              <button type="button" className="text-xs underline" onClick={() => setImages(images.filter((u) => u !== url))}>Remove</button>
            </div>
          ))}
        </div>
        {queue[0] && <ImageCropper file={queue[0]} onDone={upload} onCancel={() => setQueue((q) => q.slice(1))} />}
        {error && <p role="alert" className="text-destructive">{error}</p>}
        <button disabled={uploading || queue.length > 0} className="w-full h-11 rounded bg-primary text-primary-foreground">{uploading ? "Uploading photo…" : form.id ? "Save changes" : "Add product"}</button>
      </form>
      <ul>
        {items.map((p) => (
          <li key={p.id} className="flex justify-between gap-3 py-3 border-b border-border">
            <span><span className="block text-xs text-muted-foreground">{p.code}</span>{p.name} (sells at ₹{p.price}, you get ₹{p.base_price ?? p.price}, stock {p.stock})</span>
            <span className="flex gap-3">
              <button onClick={() => { setForm({ ...p, price: p.base_price ?? p.price }); setImages(p.images?.length ? p.images : p.image_url ? [p.image_url] : []); }}>Edit</button>
              <button onClick={() => window.confirm("Delete this product?") && run(() => db.entities.Product.delete(p.id))}>Delete</button>
            </span>
          </li>
        ))}
      </ul>
    </div>
    </div>
  );
}
