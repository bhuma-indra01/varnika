import React, { useEffect, useState } from "react";
import { MapPin } from "lucide-react";
import { db } from "@/api/db";

export default function PincodeCheck({ onResult }) {
  const [pin, setPin] = useState(() => { try { return localStorage.getItem("mim_pin") || ""; } catch { return ""; } });
  const [result, setResult] = useState(null);
  const check = async (value = pin) => {
    if (!/^[1-9]\d{5}$/.test(value)) { setResult("bad"); onResult(true); return; }
    try {
      const { ok } = await db.delivery(value);
      try { localStorage.setItem("mim_pin", value); } catch {}
      setResult(ok ? "yes" : "no");
      onResult(ok);
    } catch { setResult("error"); onResult(true); }
  };
  useEffect(() => { if (pin) check(pin); }, []);
  const text = { yes: "Delivery available", no: "Delivery not available for this pincode", bad: "Enter a valid 6 digit pincode", error: "Could not check, try again" };

  return (
    <div className="mt-6">
      <div className="flex items-center gap-2">
        <MapPin className="w-4 h-4 shrink-0 text-accent" />
        <input inputMode="numeric" maxLength={6} aria-label="Delivery pincode" placeholder="Enter pincode" value={pin}
          onChange={(e) => { setPin(e.target.value.replace(/\D/g, "")); setResult(null); onResult(true); }}
          className="flex-1 min-w-0 h-11 px-3 border border-border bg-card" />
        <button type="button" onClick={() => check()} className="h-11 px-5 border border-primary text-primary text-sm">Check</button>
      </div>
      {result && <p role="status" className={`mt-2 text-sm ${result === "yes" ? "text-emerald-700" : "text-destructive"}`}>{text[result]}</p>}
    </div>
  );
}
