import React from "react";
import { Download } from "lucide-react";

const escapeCell = (value) => {
  const text = value == null ? "" : String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

const stockStatus = (stock) => {
  if (stock <= 0) return "Sold out";
  if (stock <= 5) return "Low stock";
  return "In stock";
};

export default function ExportInventoryButton({ products }) {
  const exportCsv = () => {
    const header = ["Product", "Category", "Stock", "Price", "Status"];
    const rows = [...products]
      .sort((a, b) => (a.stock ?? 0) - (b.stock ?? 0))
      .map((p) => [
        p.name,
        p.category || "",
        p.stock ?? 0,
        p.price ?? "",
        stockStatus(p.stock ?? 0),
      ]);
    const csv = [header, ...rows].map((row) => row.map(escapeCell).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `velaris-inventory-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <button
      type="button"
      onClick={exportCsv}
      disabled={products.length === 0}
      className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] border border-border px-3 py-2 hover:border-foreground hover:text-accent transition-colors disabled:opacity-40 whitespace-nowrap"
    >
      <Download className="w-3.5 h-3.5" /> Export inventory
    </button>
  );
}