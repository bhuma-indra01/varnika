import React, { useEffect, useState } from "react";
import { db } from "@/api/db";

// Shrinks the picture to at most 400px and keeps transparency.
async function toPng(file) {
  const img = await createImageBitmap(file);
  const scale = Math.min(1, 400 / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
  return new Promise((done) => canvas.toBlob(done, "image/png"));
}

// Keeps the banner's shape, at most 1600px wide, small enough to store.
async function toBanner(file) {
  const img = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return new Promise((done) => canvas.toBlob(done, "image/jpeg", 0.82));
}

export default function LogoSettings() {
  const [logo, setLogo] = useState("");
  const [message, setMessage] = useState("");
  const [tagline, setTagline] = useState("");
  const [name, setName] = useState("");
  const [freeAbove, setFreeAbove] = useState("");
  const [charge, setCharge] = useState("");
  const [fee, setFee] = useState(2);
  const [banner, setBanner] = useState("");
  useEffect(() => { db.getBrand().then((b) => { setLogo(b.url); setTagline(b.tagline); setName(b.name); setBanner(b.banner); setFreeAbove(b.free_above || ""); setCharge(b.shipping_charge || ""); setFee(b.fee ?? 2); }); }, []);

  const save = async (getUrl) => {
    setMessage("Saving…");
    try {
      const url = await getUrl();
      await db.setBrand({ url });
      setLogo(url);
      setMessage("Saved");
    } catch (e) { setMessage(e.message); }
  };

  const saveBanner = async (file) => {
    setMessage("Saving…");
    try {
      const url = file ? (await db.upload(await toBanner(file))).url : "";
      await db.setBrand({ banner: url });
      setBanner(url);
      setMessage("Saved");
    } catch (e) { setMessage(e.message); }
  };

  return (
    <div className="mb-10 pb-6 border-b border-border space-y-3">
      <p className="font-display text-xl">Store name and logo</p>
      {logo && <img src={logo} alt="Current logo" className="h-16 w-auto" />}
      <input type="file" accept="image/*" className="block w-full text-sm" onChange={(e) => {
        const file = e.target.files[0];
        e.target.value = "";
        if (file) save(async () => (await db.upload(await toPng(file))).url);
      }} />
      {logo && <button type="button" className="underline text-sm" onClick={() => save(async () => "")}>Remove logo</button>}
      <p className="font-display text-xl pt-4">Home banner</p>
      {banner && <img src={banner} alt="Current banner" className="w-full h-auto" />}
      <input type="file" accept="image/*" aria-label="Home banner" className="block w-full text-sm" onChange={(e) => {
        const file = e.target.files[0];
        e.target.value = "";
        if (file) saveBanner(file);
      }} />
      {banner && <button type="button" className="underline text-sm" onClick={() => saveBanner(null)}>Remove banner</button>}
      <input aria-label="Store name" placeholder="Store name" maxLength={40} value={name} onChange={(e) => setName(e.target.value)} className="w-full h-11 px-3 rounded border border-border bg-card" />
      <input aria-label="Tagline" placeholder="Tagline" maxLength={80} value={tagline} onChange={(e) => setTagline(e.target.value)} className="w-full h-11 px-3 rounded border border-border bg-card" />
      <div className="grid grid-cols-2 gap-2 items-end">
        {[["Shipping charge ₹", charge, setCharge], ["Free shipping above ₹", freeAbove, setFreeAbove], ["Razorpay fee % (GST added)", fee, setFee]].map(([label, value, change]) => (
          <label key={label} className="block text-xs">{label}
            <input type="number" min="0" step="0.01" value={value} onChange={(e) => change(e.target.value)} className="mt-1 w-full h-10 px-2 rounded border border-border bg-card" />
          </label>
        ))}
      </div>
      <button type="button" className="h-11 px-5 rounded bg-primary text-primary-foreground" onClick={async () => {
        try { await db.setBrand({ name, tagline, free_above: freeAbove, shipping_charge: charge, fee }); window.location.reload(); } catch (e) { setMessage(e.message); }
      }}>Save settings</button>
      <p role="status" className="text-sm text-muted-foreground">{message}</p>
    </div>
  );
}
