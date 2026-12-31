import { useEffect, useState } from "react";
import { db } from "@/api/db";

const DEFAULTS = { name: "MIM COLLECTIVE SERVICES", url: "", tagline: "" };
let request; // one request shared by the header, footer and every product card

export default function useBrand() {
  const [brand, setBrand] = useState(DEFAULTS);
  useEffect(() => {
    request ||= db.getBrand().finally(() => setTimeout(() => (request = null), 2000));
    request.then((b) => {
      const name = b.name || DEFAULTS.name;
      setBrand({ ...b, name });
      document.title = name;
    });
  }, []);
  return brand;
}
