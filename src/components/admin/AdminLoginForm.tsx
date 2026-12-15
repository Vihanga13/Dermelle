"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Lock } from "lucide-react";

interface AdminLoginFormProps {
  redirectTo?: string;
}

export function AdminLoginForm({ redirectTo = "/admin" }: AdminLoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Invalid email or password.");
        setLoading(false);
        return;
      }

      const safeTarget = redirectTo.startsWith("/admin")
        ? redirectTo
        : "/admin";
      router.push(safeTarget);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800"
        >
          {error}
        </div>
      )}

      <div>
        <label
          htmlFor="admin-email"
          className="mb-2 block text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink"
        >
          Admin Email
        </label>
        <input
          id="admin-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="admin@dermelle.lk"
          className="w-full rounded-xl border border-border-warm bg-cream px-4 py-3 text-sm text-charcoal placeholder:text-taupe-dark/60 focus:border-deep-brown focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="admin-password"
          className="mb-2 block text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink"
        >
          Password
        </label>
        <div className="relative">
          <input
            id="admin-password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            className="w-full rounded-xl border border-border-warm bg-cream px-4 py-3 pr-11 text-sm text-charcoal placeholder:text-taupe-dark/60 focus:border-deep-brown focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer p-1 text-muted-ink hover:text-charcoal"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" strokeWidth={1.25} />
            ) : (
              <Eye className="h-4 w-4" strokeWidth={1.25} />
            )}
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-deep-brown py-3.5 text-[11px] font-medium uppercase tracking-[0.14em] text-cream transition-colors duration-300 hover:bg-taupe-dark disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Lock className="h-3.5 w-3.5" strokeWidth={1.25} />
        {loading ? "Signing in..." : "Sign in to Admin"}
        {!loading && <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.25} />}
      </button>
    </form>
  );
}
