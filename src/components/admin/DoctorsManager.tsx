"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Stethoscope } from "lucide-react";

interface DoctorRow {
  id: string;
  specialty: string | null;
  licenseNumber: string | null;
  bio: string | null;
  isAvailable: boolean;
  user: {
    id: string;
    name: string;
    email: string;
    isActive: boolean;
  };
  _count: { appointments: number };
}

export function DoctorsManager({ isAdmin }: { isAdmin: boolean }) {
  const [doctors, setDoctors] = useState<DoctorRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [licenseNumber, setLicenseNumber] = useState("");
  const [creating, setCreating] = useState(false);

  const loadDoctors = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/doctors");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load doctors");
      setDoctors(data.doctors ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error loading doctors");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDoctors();
  }, [loadDoctors]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/doctors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          password,
          specialty,
          licenseNumber,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create doctor");
      setName("");
      setEmail("");
      setPassword("");
      setSpecialty("");
      setLicenseNumber("");
      await loadDoctors();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create doctor");
    } finally {
      setCreating(false);
    }
  };

  const toggleAvailability = async (d: DoctorRow) => {
    const res = await fetch("/api/admin/doctors", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: d.id, isAvailable: !d.isAvailable }),
    });
    if (res.ok) loadDoctors();
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-border-warm pb-6">
        <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-taupe-dark">
          Clinical Staff
        </p>
        <h1 className="mt-1 font-serif text-3xl text-charcoal lg:text-4xl">
          Doctors &amp; Availability
        </h1>
        <p className="mt-1.5 text-sm text-muted-ink">
          Manage doctor profiles, specialties, and availability for
          appointment assignments.
        </p>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-xs text-red-800">
          {error}
        </div>
      )}

      {isAdmin && (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-border-warm bg-white p-6 space-y-4"
        >
          <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
            <Stethoscope className="h-3.5 w-3.5" strokeWidth={1.5} />
            Register New Doctor
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Dr. Full Name"
              className="rounded-xl border border-border-warm bg-cream px-3.5 py-2 text-sm text-charcoal focus:border-taupe focus:outline-none"
            />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email Address"
              className="rounded-xl border border-border-warm bg-cream px-3.5 py-2 text-sm text-charcoal focus:border-taupe focus:outline-none"
            />
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (min. 8 chars)"
              className="rounded-xl border border-border-warm bg-cream px-3.5 py-2 text-sm text-charcoal focus:border-taupe focus:outline-none"
            />
            <input
              type="text"
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
              placeholder="Specialty (e.g., Aesthetic Medicine)"
              className="rounded-xl border border-border-warm bg-cream px-3.5 py-2 text-sm text-charcoal focus:border-taupe focus:outline-none"
            />
            <input
              type="text"
              value={licenseNumber}
              onChange={(e) => setLicenseNumber(e.target.value)}
              placeholder="SLMC / License Number"
              className="rounded-xl border border-border-warm bg-cream px-3.5 py-2 text-sm text-charcoal focus:border-taupe focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={creating}
            className="cursor-pointer rounded-full bg-deep-brown px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-cream hover:bg-taupe-dark disabled:opacity-50"
          >
            {creating ? "Saving..." : "Add Doctor"}
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <div className="col-span-full rounded-2xl border border-border-warm bg-white p-8 text-center text-xs text-muted-ink">
            Loading doctors...
          </div>
        ) : doctors.length === 0 ? (
          <div className="col-span-full rounded-2xl border border-border-warm bg-white p-8 text-center text-sm text-muted-ink">
            No doctor profiles registered yet.
          </div>
        ) : (
          doctors.map((d) => (
            <div
              key={d.id}
              className="rounded-2xl border border-border-warm bg-white p-6 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-serif text-xl text-charcoal">
                    {d.user.name}
                  </h2>
                  <p className="text-xs text-muted-ink">{d.user.email}</p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium uppercase ${
                    d.isAvailable
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-beige text-muted-ink"
                  }`}
                >
                  {d.isAvailable ? "Available" : "Unavailable"}
                </span>
              </div>

              <div className="space-y-1 text-xs text-muted-ink">
                <p>Specialty: {d.specialty ?? "General Aesthetics"}</p>
                {d.licenseNumber && <p>License: {d.licenseNumber}</p>}
                <p>Assigned Appointments: {d._count.appointments}</p>
              </div>

              {isAdmin && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => toggleAvailability(d)}
                    className="cursor-pointer rounded-full border border-border-warm px-4 py-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-charcoal hover:bg-cream"
                  >
                    {d.isAvailable ? "Mark Unavailable" : "Mark Available"}
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
