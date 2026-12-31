import React, { useEffect, useRef } from "react";
import { db } from "@/api/db";
import loadScript from "@/lib/loadScript";

export default function GoogleButton({ onError }) {
  const box = useRef(null);
  useEffect(() => {
    db.config().then(async ({ googleClientId }) => {
      if (!googleClientId) return onError("Google login is not set up yet");
      await loadScript("https://accounts.google.com/gsi/client");
      if (!box.current) return;
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: async ({ credential }) => {
          try {
            await db.google(credential);
            window.location.assign("/");
          } catch (e) { onError(e.message); }
        },
      });
      window.google.accounts.id.renderButton(box.current, { theme: "outline", size: "large", width: 320 });
    }).catch((e) => onError(e.message));
  }, []);
  return <div ref={box} className="flex justify-center" />;
}
