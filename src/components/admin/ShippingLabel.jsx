import React, { useState } from "react";
import JsBarcode from "jsbarcode";
import { db } from "@/api/db";

// Draws a 4 x 6 inch label as a picture, so printing and downloading give the same result.
function draw(order, store) {
  const canvas = document.createElement("canvas");
  canvas.width = 800;
  canvas.height = 1200;
  const ctx = canvas.getContext("2d");
  const id = order.id.slice(-8).toUpperCase();
  const collect = order.payment === "cod" ? order.total : order.payment === "partial" ? order.total - order.advance : 0;

  const box = (x, y, w, h, color = "#000") => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };
  const rule = (y) => box(24, y, 752, 3);
  const text = (value, x, y, { size = 26, bold = false, color = "#000", align = "left", width = 720 } = {}) => {
    ctx.font = `${bold ? "bold " : ""}${size}px Arial, Helvetica, sans-serif`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.fillText(String(value), x, y, width);
  };
  // Word wrap; anything past the last line is squeezed into it rather than lost.
  const wrap = (value, size, maxLines) => {
    ctx.font = `${size}px Arial, Helvetica, sans-serif`;
    const lines = [];
    for (const word of String(value).split(/\s+/)) {
      const last = lines[lines.length - 1];
      if (last !== undefined && (ctx.measureText(`${last} ${word}`).width <= 720 || lines.length === maxLines)) lines[lines.length - 1] = `${last} ${word}`;
      else lines.push(word);
    }
    return lines;
  };

  box(0, 0, 800, 1200, "#fff");
  ctx.lineWidth = 4;
  ctx.strokeRect(22, 22, 756, 1156);

  box(24, 24, 752, 104);
  text(store.name.toUpperCase(), 48, 90, { size: 42, bold: true, color: "#fff", width: 500 });
  text("SHIPPING LABEL", 752, 86, { size: 20, color: "#fff", align: "right" });

  if (collect > 0) {
    box(48, 148, 190, 100);
    text("COD", 143, 220, { size: 60, bold: true, color: "#fff", align: "center" });
    text("COLLECT CASH", 752, 180, { size: 24, align: "right" });
    text(`₹${collect.toLocaleString("en-IN")}`, 752, 242, { size: 62, bold: true, align: "right", width: 480 });
  } else {
    text("PREPAID", 400, 212, { size: 64, bold: true, align: "center" });
    text("Do not collect cash", 400, 250, { size: 24, align: "center" });
  }
  rule(268);

  text("DELIVER TO", 48, 308, { size: 20, bold: true });
  text(order.customer_name, 48, 356, { size: 40, bold: true });
  let y = 398;
  for (const line of wrap(order.address, 28, 3)) { text(line, 48, y, { size: 28 }); y += 36; }
  text([order.city, order.state].filter(Boolean).join(", "), 48, y, { size: 28 });
  box(48, 540, 330, 76);
  text(`PIN ${order.postal_code}`, 213, 594, { size: 44, bold: true, color: "#fff", align: "center", width: 310 });
  text("Mobile", 752, 564, { size: 20, align: "right" });
  text(order.phone || "-", 752, 598, { size: 34, bold: true, align: "right" });
  if (order.alt_phone) text(`Alt: ${order.alt_phone}`, 752, 630, { size: 22, align: "right" });
  rule(646);

  const bars = document.createElement("canvas");
  JsBarcode(bars, id, { format: "CODE128", width: 4, height: 100, displayValue: false, margin: 0 });
  ctx.drawImage(bars, (800 - bars.width) / 2, 668);
  text(`ORDER #${id}`, 48, 808, { size: 28, bold: true });
  text(new Date(order.created_date).toLocaleDateString("en-IN"), 752, 808, { size: 26, align: "right" });
  rule(828);

  text("ITEM", 48, 862, { size: 20, bold: true });
  text("QTY", 752, 862, { size: 20, bold: true, align: "right" });
  order.items.slice(0, 3).forEach((item, n) => {
    const top = 898 + n * 52;
    text(item.name, 48, top, { size: 22, width: 620 });
    text(item.code || "", 48, top + 22, { size: 17, color: "#444" });
    text(item.qty, 752, top, { size: 26, bold: true, align: "right" });
  });
  if (order.items.length > 3) text(`+ ${order.items.length - 3} more items`, 752, 1040, { size: 20, align: "right" });
  rule(1052);

  text("FROM (return address)", 48, 1086, { size: 18, bold: true });
  text(store.name, 48, 1114, { size: 24, bold: true });
  (store.from_address || "").split("\n").filter(Boolean).slice(0, 2).forEach((line, n) => text(line, 48, 1140 + n * 26, { size: 20 }));
  return canvas.toDataURL("image/png");
}

export default function ShippingLabel({ order }) {
  const [image, setImage] = useState("");
  const open = async () => {
    try {
      const [brand, settings] = await Promise.all([db.getBrand(), db.getDeliverySettings()]);
      setImage(draw(order, { name: brand.name || "MIM COLLECTIVE SERVICES", from_address: settings.from_address }));
    } catch (e) { window.alert(e.message); }
  };
  const print = () => {
    const frame = document.createElement("iframe");
    frame.style.cssText = "position:fixed;width:0;height:0;border:0";
    document.body.appendChild(frame);
    const doc = frame.contentDocument;
    const img = doc.createElement("img");
    img.style.width = "100%";
    img.onload = () => { frame.contentWindow.focus(); frame.contentWindow.print(); setTimeout(() => frame.remove(), 60000); };
    img.src = image;
    doc.body.appendChild(img);
  };

  return (
    <>
      <button type="button" onClick={open} className="h-8 px-3 text-xs border border-primary text-primary">Label</button>
      {image && (
        <div className="fixed inset-0 z-50 bg-black/80 flex flex-col items-center justify-center gap-4 p-4">
          <img src={image} alt="Shipping label" className="max-h-[75vh] max-w-full bg-white" />
          <div className="flex gap-3">
            <button type="button" onClick={print} className="h-11 px-5 bg-white text-black">Print</button>
            <a href={image} download={`label-${order.id.slice(-8)}.png`} className="h-11 px-5 bg-white text-black inline-flex items-center">Download</a>
            <button type="button" onClick={() => setImage("")} className="h-11 px-5 border border-white text-white">Close</button>
          </div>
        </div>
      )}
    </>
  );
}
