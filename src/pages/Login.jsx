import React, { useState } from "react";
import { db } from "@/api/db";
import GoogleButton from "@/components/GoogleButton";

// Customers sign in with Google only. The password form is for the admin page.
export default function Login({ admin = false }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const field = "w-full h-12 px-3 rounded border border-border bg-card";

  if (!admin) {
    return (
      <div className="max-w-sm mx-auto px-5 py-20 space-y-5 text-center">
        <h1 className="font-display text-3xl">Log in</h1>
        <p className="text-muted-foreground">Continue with your Google account</p>
        {error && <p role="alert" className="text-destructive">{error}</p>}
        <GoogleButton onError={setError} />
      </div>
    );
  }

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await db.auth.loginViaEmailPassword(email, password);
      window.location.assign("/admin");
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="max-w-sm mx-auto px-5 py-20 space-y-4">
      <h1 className="font-display text-3xl">Admin log in</h1>
      {error && <p role="alert" className="text-destructive">{error}</p>}
      <input className={field} type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input className={field} type="password" required placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
      <button disabled={busy} className="w-full h-12 rounded bg-primary text-primary-foreground disabled:opacity-60">
        {busy ? "Please wait…" : "Log in"}
      </button>
    </form>
  );
}
