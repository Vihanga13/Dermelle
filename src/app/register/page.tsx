"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { getBookingResumeUrl } from "@/lib/booking-draft";

function PatientRegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fromBooking = searchParams.get("from") === "booking";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed.");
        return;
      }
      const nextUrl = fromBooking ? getBookingResumeUrl() : data.redirectTo || "/account";
      router.push(nextUrl);
      router.refresh();
    } catch {
      setError("Network error during registration.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md rounded-2xl border border-border-warm bg-white p-8 shadow-xs">
      <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-taupe-dark">
        Patient Registration
      </p>
      <h1 className="mt-1 font-serif text-3xl text-charcoal">
        Create Account
      </h1>
      <p className="mt-1.5 text-xs text-muted-ink">
        {fromBooking
          ? "Register your patient account to confirm your selected appointment."
          : "Register to book appointments, view your treatment history, and access invoices."}
      </p>

      {error && (
        <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink">
            Full Name
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Amaya Perera"
            className="w-full rounded-xl border border-border-warm bg-cream px-4 py-2.5 text-sm text-charcoal focus:border-taupe focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink">
            Phone Number
          </label>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+94 77 123 4567"
            className="w-full rounded-xl border border-border-warm bg-cream px-4 py-2.5 text-sm text-charcoal focus:border-taupe focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink">
            Email Address
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="amaya@example.com"
            className="w-full rounded-xl border border-border-warm bg-cream px-4 py-2.5 text-sm text-charcoal focus:border-taupe focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink">
            Password (min. 8 characters)
          </label>
          <input
            type="password"
            required
            minLength={8}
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
          {submitting ? "Creating Account..." : "Create Account"}
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-muted-ink">
        Already have an account?{" "}
        <Link
          href={fromBooking ? "/login?from=booking" : "/login"}
          className="font-medium text-deep-brown underline underline-offset-4 hover:text-taupe-dark"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}

export default function CustomerRegisterPage() {
  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <Header />
      <main className="flex-1 flex items-center justify-center px-6 py-20">
        <Suspense
          fallback={
            <div className="w-full max-w-md rounded-2xl border border-border-warm bg-white p-8 text-center text-xs text-muted-ink">
              Loading...
            </div>
          }
        >
          <PatientRegisterForm />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
