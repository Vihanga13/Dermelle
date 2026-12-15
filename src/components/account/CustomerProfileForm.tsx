"use client";

import React, { useState } from "react";

interface ProfileData {
  fullName: string;
  phone: string;
  email: string | null;
  address: string | null;
  dateOfBirth: string | null;
}

export function CustomerProfileForm({ initial }: { initial: ProfileData }) {
  const [fullName, setFullName] = useState(initial.fullName);
  const [phone, setPhone] = useState(initial.phone);
  const [address, setAddress] = useState(initial.address ?? "");
  const [dateOfBirth, setDateOfBirth] = useState(
    initial.dateOfBirth ? initial.dateOfBirth.slice(0, 10) : ""
  );
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, phone, address, dateOfBirth }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to update profile.");
        return;
      }
      setMessage("Profile updated successfully.");
    } catch {
      setError("Network error while saving profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-xl rounded-2xl border border-border-warm bg-white p-6 space-y-4"
    >
      {message && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800">
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800">
          {error}
        </div>
      )}

      <div>
        <label className="mb-1 block text-[11px] font-medium uppercase tracking-[0.12em] text-muted-ink">
          Full Name
        </label>
        <input
          type="text"
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-taupe focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-[11px] font-medium uppercase tracking-[0.12em] text-muted-ink">
            Phone Number
          </label>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-taupe focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-medium uppercase tracking-[0.12em] text-muted-ink">
            Date of Birth
          </label>
          <input
            type="date"
            value={dateOfBirth}
            onChange={(e) => setDateOfBirth(e.target.value)}
            className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-taupe focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-[11px] font-medium uppercase tracking-[0.12em] text-muted-ink">
          Address
        </label>
        <input
          type="text"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-taupe focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={saving}
        className="cursor-pointer rounded-full bg-deep-brown px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-cream hover:bg-taupe-dark disabled:opacity-50"
      >
        {saving ? "Saving..." : "Save Profile"}
      </button>
    </form>
  );
}
