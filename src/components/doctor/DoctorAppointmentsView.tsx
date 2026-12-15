"use client";

import React, { useState, useEffect, useCallback } from "react";
import { CheckCircle2, ClipboardList, X } from "lucide-react";

interface DoctorAppointment {
  id: string;
  startAt: string;
  endAt: string;
  status: string;
  customerNotes: string | null;
  customer: { id: string; fullName: string; phone: string; email: string | null };
  treatment: {
    id: string;
    name: string;
    category: string;
    durationMinutes: number;
    price: number;
  };
  treatmentSession: {
    id: string;
    completedAt: string;
    notes: string | null;
  } | null;
}

export function DoctorAppointmentsView() {
  const [appointments, setAppointments] = useState<DoctorAppointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [completingAppt, setCompletingAppt] =
    useState<DoctorAppointment | null>(null);
  const [clinicalNotes, setClinicalNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/doctor/appointments");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load schedule");
      setAppointments(data.appointments ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error loading schedule");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleStatusUpdate = async (id: string, status: string) => {
    setError(null);
    const res = await fetch("/api/doctor/appointments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to update status");
      return;
    }
    load();
  };

  const handleCompleteTreatment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!completingAppt) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/doctor/appointments/${completingAppt.id}/complete`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ notes: clinicalNotes }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to record treatment");
        return;
      }
      setCompletingAppt(null);
      setClinicalNotes("");
      await load();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-xs text-red-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-border-warm bg-white p-8 text-center text-xs text-muted-ink">
          Loading assigned appointments...
        </div>
      ) : appointments.length === 0 ? (
        <div className="rounded-2xl border border-border-warm bg-white p-8 text-center text-sm text-muted-ink">
          No appointments are currently assigned to you.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border-warm bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border-warm bg-cream/70 text-[11px] font-medium uppercase tracking-[0.12em] text-muted-ink">
              <tr>
                <th className="px-5 py-3.5">Date &amp; Time</th>
                <th className="px-5 py-3.5">Patient</th>
                <th className="px-5 py-3.5">Treatment</th>
                <th className="px-5 py-3.5">Patient Notes</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-warm">
              {appointments.map((a) => (
                <tr key={a.id} className="hover:bg-cream/50">
                  <td className="whitespace-nowrap px-5 py-4 text-xs text-charcoal">
                    <p className="font-medium">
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
                  <td className="px-5 py-4">
                    <p className="font-medium text-charcoal">
                      {a.customer.fullName}
                    </p>
                    <p className="text-xs text-muted-ink">{a.customer.phone}</p>
                  </td>
                  <td className="px-5 py-4 text-xs text-charcoal">
                    {a.treatment.name} ({a.treatment.durationMinutes} min)
                  </td>
                  <td className="px-5 py-4 text-xs text-muted-ink">
                    {a.customerNotes ?? "—"}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <span className="rounded-full bg-beige px-2.5 py-0.5 text-[10px] font-medium uppercase text-charcoal">
                      {a.status}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      {a.status === "PENDING" && (
                        <button
                          type="button"
                          onClick={() => handleStatusUpdate(a.id, "CONFIRMED")}
                          className="cursor-pointer rounded-full border border-border-warm px-3 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-charcoal hover:bg-cream"
                        >
                          Confirm
                        </button>
                      )}
                      {!a.treatmentSession &&
                        a.status !== "CANCELLED" &&
                        a.status !== "NO_SHOW" && (
                          <button
                            type="button"
                            onClick={() => {
                              setCompletingAppt(a);
                              setClinicalNotes("");
                            }}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-deep-brown px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-cream hover:bg-taupe-dark"
                          >
                            <ClipboardList className="h-3 w-3" />
                            Record Treatment
                          </button>
                        )}
                      {a.treatmentSession && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-medium uppercase text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Session Recorded
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {completingAppt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-deep-brown/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-border-warm bg-white overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between border-b border-border-warm bg-cream px-6 py-4">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
                  Clinical Session
                </p>
                <h3 className="font-serif text-xl text-charcoal">
                  {completingAppt.treatment.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCompletingAppt(null)}
                className="cursor-pointer rounded-full p-1 text-muted-ink hover:bg-beige"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCompleteTreatment} className="space-y-4 p-6">
              <p className="text-xs text-muted-ink">
                Patient:{" "}
                <strong className="text-charcoal">
                  {completingAppt.customer.fullName}
                </strong>
                . Recording this treatment will automatically deduct required
                clinic consumables via FEFO.
              </p>
              <div>
                <label className="mb-1 block text-[11px] font-medium uppercase tracking-[0.12em] text-muted-ink">
                  Clinical Notes &amp; Observations
                </label>
                <textarea
                  rows={3}
                  value={clinicalNotes}
                  onChange={(e) => setClinicalNotes(e.target.value)}
                  placeholder="Parameters used, skin response, aftercare advice..."
                  className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-taupe focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setCompletingAppt(null)}
                  className="cursor-pointer rounded-full border border-border-warm px-4 py-2 text-[11px] font-medium uppercase text-muted-ink"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="cursor-pointer rounded-full bg-deep-brown px-5 py-2 text-[11px] font-medium uppercase tracking-[0.12em] text-cream hover:bg-taupe-dark disabled:opacity-50"
                >
                  {submitting ? "Recording..." : "Complete & Deduct Stock"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
