"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ui } from "@/lib/ui";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const password = String(new FormData(e.currentTarget).get("password") || "");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Xatolik");
      router.replace("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Xatolik");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <div>
        <label htmlFor="password" className={ui.label}>Parol</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className={ui.input} autoFocus />
      </div>
      {error && <p role="alert" className="text-sm font-semibold text-brand-red-600">{error}</p>}
      <button type="submit" disabled={loading} className={ui.btnBlue}>
        {loading ? "Tekshirilmoqda…" : "Kirish"}
      </button>
    </form>
  );
}
