"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Stethoscope } from "lucide-react";

export default function DoctorLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/doctor/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials.");
        return;
      }
      router.push(data.redirectTo || "/doctor");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-beige px-6 py-10">
      <div className="mx-auto w-full max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-muted-ink transition-colors hover:text-charcoal"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.25} />
          Back to DERMELLE
        </Link>
      </div>

      <main className="mx-auto my-10 w-full max-w-md">
        <div className="rounded-3xl border border-border-warm bg-white p-8 sm:p-10 shadow-sm">
          <div className="mb-8 flex flex-col items-center text-center">
            <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-beige text-deep-brown">
              <Stethoscope className="h-5 w-5" strokeWidth={1.5} />
            </span>
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-taupe-dark">
              DERMELLE Medical Team
            </p>
            <h1 className="mt-1 font-serif text-3xl text-charcoal">
              Doctor Portal
            </h1>
            <p className="mt-1.5 text-xs text-muted-ink">
              Sign in with your doctor credentials to view assigned schedules
              and record clinical treatments.
            </p>
          </div>

          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                Doctor Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="doctor@dermelle.lk"
                className="w-full rounded-xl border border-border-warm bg-cream px-4 py-2.5 text-sm text-charcoal focus:border-taupe focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-border-warm bg-cream px-4 py-2.5 text-sm text-charcoal focus:border-taupe focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full cursor-pointer rounded-full bg-deep-brown py-3 text-[11px] font-medium uppercase tracking-[0.14em] text-cream transition-colors hover:bg-taupe-dark disabled:opacity-50"
            >
              {submitting ? "Signing in..." : "Sign In to Doctor Portal"}
            </button>
          </form>
        </div>
      </main>

      <p className="text-center text-[11px] uppercase tracking-[0.14em] text-muted-ink">
        DERMELLE · Clinical Practice
      </p>
    </div>
  );
}
