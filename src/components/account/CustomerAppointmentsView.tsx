"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Calendar, X } from "lucide-react";
import { formatLkr } from "@/lib/admin/product-utils";
import { useBooking } from "@/context/BookingContext";

interface CustomerAppointment {
  id: string;
  startAt: string;
  endAt: string;
  status: string;
  treatment: { id: string; name: string; durationMinutes: number; price: number };
  doctor: { user: { name: string } } | null;
}

export function CustomerAppointmentsView() {
  const { openBooking } = useBooking();
  const [appointments, setAppointments] = useState<CustomerAppointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [rescheduleTarget, setRescheduleTarget] =
    useState<CustomerAppointment | null>(null);
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("10:00");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/account/appointments");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load appointments");
      setAppointments(data.appointments ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error loading appointments");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCancel = async (id: string) => {
    setError(null);
    const res = await fetch("/api/account/appointments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action: "CANCEL" }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to cancel appointment.");
      return;
    }
    load();
  };

  const handleReschedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rescheduleTarget) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/account/appointments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: rescheduleTarget.id,
          action: "RESCHEDULE",
          date: newDate,
          time: newTime,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to reschedule.");
        return;
      }
      setRescheduleTarget(null);
      await load();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => openBooking()}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-deep-brown px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-cream hover:bg-taupe-dark"
        >
          <Calendar className="h-3.5 w-3.5" />
          Book New Appointment
        </button>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-xs text-red-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-border-warm bg-white p-8 text-center text-xs text-muted-ink">
          Loading appointments...
        </div>
      ) : appointments.length === 0 ? (
        <div className="rounded-2xl border border-border-warm bg-white p-8 text-center text-sm text-muted-ink">
          You have no appointments yet.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border-warm bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border-warm bg-cream/70 text-[11px] font-medium uppercase tracking-[0.12em] text-muted-ink">
              <tr>
                <th className="px-5 py-3.5">Date &amp; Time</th>
                <th className="px-5 py-3.5">Treatment</th>
                <th className="px-5 py-3.5">Doctor</th>
                <th className="px-5 py-3.5 text-right">Fee</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-warm">
              {appointments.map((a) => (
                <tr key={a.id} className="hover:bg-cream/50">
                  <td className="whitespace-nowrap px-5 py-4 text-xs">
                    <p className="font-medium text-charcoal">
                      {new Date(a.startAt).toLocaleDateString("en-LK", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                        timeZone: "Asia/Colombo",
                      })}
                    </p>
                    <p className="text-muted-ink">
                      {new Date(a.startAt).toLocaleTimeString("en-LK", {
                        hour: "2-digit",
                        minute: "2-digit",
                        timeZone: "Asia/Colombo",
                      })}
                    </p>
                  </td>
                  <td className="px-5 py-4 text-xs font-medium text-charcoal">
                    {a.treatment.name}
                  </td>
                  <td className="px-5 py-4 text-xs text-muted-ink">
                    {a.doctor?.user.name ?? "To be assigned"}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-right text-xs text-charcoal">
                    {formatLkr(a.treatment.price)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <span className="rounded-full bg-beige px-2.5 py-0.5 text-[10px] font-medium uppercase text-charcoal">
                      {a.status}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-right">
                    {(a.status === "PENDING" || a.status === "CONFIRMED") && (
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setRescheduleTarget(a);
                            setNewDate(
                              new Intl.DateTimeFormat("en-CA", {
                                timeZone: "Asia/Colombo",
                              }).format(new Date(a.startAt))
                            );
                          }}
                          className="cursor-pointer rounded-full border border-border-warm px-3 py-1 text-[10px] font-medium uppercase text-charcoal hover:bg-cream"
                        >
                          Reschedule
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCancel(a.id)}
                          className="cursor-pointer rounded-full border border-red-200 px-3 py-1 text-[10px] font-medium uppercase text-red-700 hover:bg-red-50"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {rescheduleTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-deep-brown/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl border border-border-warm bg-white overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between border-b border-border-warm bg-cream px-5 py-4">
              <h3 className="font-serif text-lg text-charcoal">
                Reschedule {rescheduleTarget.treatment.name}
              </h3>
              <button
                type="button"
                onClick={() => setRescheduleTarget(null)}
                className="cursor-pointer rounded-full p-1 text-muted-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleReschedule} className="space-y-4 p-5">
              <div>
                <label className="mb-1 block text-[11px] font-medium uppercase tracking-[0.12em] text-muted-ink">
                  New Date
                </label>
                <input
                  type="date"
                  required
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="w-full rounded-xl border border-border-warm bg-cream px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium uppercase tracking-[0.12em] text-muted-ink">
                  New Time
                </label>
                <input
                  type="time"
                  required
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                  className="w-full rounded-xl border border-border-warm bg-cream px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRescheduleTarget(null)}
                  className="cursor-pointer rounded-full border border-border-warm px-4 py-2 text-[11px] uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="cursor-pointer rounded-full bg-deep-brown px-5 py-2 text-[11px] font-medium uppercase text-cream disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Confirm"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
