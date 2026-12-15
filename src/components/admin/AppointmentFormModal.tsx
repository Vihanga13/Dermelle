"use client";

import React, { useEffect, useState } from "react";
import { X } from "lucide-react";

export interface AppointmentCustomerOption {
  id: string;
  fullName: string;
  phone: string;
}

export interface AppointmentTreatmentOption {
  id: string;
  name: string;
  category: string;
  durationMinutes: number;
  price: number;
  consumables: Array<{ productId: string; defaultQty: number }>;
}

interface SlotOption {
  time: string;
  label: string;
  available: boolean;
}

interface AppointmentFormModalProps {
  customers: AppointmentCustomerOption[];
  treatments: AppointmentTreatmentOption[];
  rescheduleTarget?: {
    id: string;
    customerName: string;
    treatmentId: string;
    treatmentName: string;
    startAt: string;
    adminNotes: string | null;
  } | null;
  onSaved: () => void;
  onClose: () => void;
}

export function AppointmentFormModal({
  customers,
  treatments,
  rescheduleTarget,
  onSaved,
  onClose,
}: AppointmentFormModalProps) {
  const isReschedule = Boolean(rescheduleTarget);
  const todayStr = new Date().toISOString().slice(0, 10);

  const [customerId, setCustomerId] = useState(customers[0]?.id ?? "");
  const [treatmentId, setTreatmentId] = useState(
    rescheduleTarget?.treatmentId ?? treatments[0]?.id ?? ""
  );
  const [date, setDate] = useState(
    rescheduleTarget ? rescheduleTarget.startAt.slice(0, 10) : todayStr
  );
  const [time, setTime] = useState("10:00");
  const [slots, setSlots] = useState<SlotOption[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [customerNotes, setCustomerNotes] = useState("");
  const [adminNotes, setAdminNotes] = useState(
    rescheduleTarget?.adminNotes ?? ""
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!date || !treatmentId) return;
    let active = true;
    setLoadingSlots(true);
    fetch(
      `/api/bookings/slots?date=${encodeURIComponent(
        date
      )}&treatmentId=${encodeURIComponent(treatmentId)}`
    )
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        const nextSlots: SlotOption[] = data.slots ?? [];
        setSlots(nextSlots);
        const firstAvail = nextSlots.find((s) => s.available);
        if (firstAvail && !nextSlots.some((s) => s.time === time && s.available)) {
          setTime(firstAvail.time);
        }
      })
      .catch(() => {
        if (active) setSlots([]);
      })
      .finally(() => {
        if (active) setLoadingSlots(false);
      });
    return () => {
      active = false;
    };
  }, [date, treatmentId, time]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const url = isReschedule
        ? `/api/admin/appointments/${rescheduleTarget!.id}`
        : "/api/admin/appointments";
      const method = isReschedule ? "PATCH" : "POST";

      const body = isReschedule
        ? { date, time, adminNotes }
        : {
            customerId,
            treatmentId,
            date,
            time,
            customerNotes,
            adminNotes,
            status: "CONFIRMED",
          };

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Failed to save appointment.");
        setSaving(false);
        return;
      }
      onSaved();
    } catch {
      setError("Network error while saving appointment.");
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="appt-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
    >
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-border-warm bg-white p-6 sm:p-8 shadow-2xl">
        <div className="mb-6 flex items-center justify-between border-b border-border-warm pb-4">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-taupe-dark">
              {isReschedule ? "Reschedule Slot" : "Schedule Appointment"}
            </p>
            <h2
              id="appt-modal-title"
              className="mt-1 font-serif text-2xl font-light text-charcoal"
            >
              {isReschedule
                ? `${rescheduleTarget!.customerName} · ${rescheduleTarget!.treatmentName}`
                : "New Appointment"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="cursor-pointer rounded-full p-2 text-muted-ink hover:bg-beige hover:text-charcoal"
          >
            <X className="h-5 w-5" strokeWidth={1.25} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800">
              {error}
            </div>
          )}

          {!isReschedule && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
                  Customer *
                </label>
                <select
                  required
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.fullName} ({c.phone})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
                  Treatment *
                </label>
                <select
                  required
                  value={treatmentId}
                  onChange={(e) => setTreatmentId(e.target.value)}
                  className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
                >
                  {treatments.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.durationMinutes} min)
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
                Date *
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
                Available Time Slot *
              </label>
              <select
                required
                disabled={loadingSlots}
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
              >
                {slots.length === 0 ? (
                  <option value={time}>{time}</option>
                ) : (
                  slots.map((s) => (
                    <option
                      key={s.time}
                      value={s.time}
                      disabled={!s.available}
                    >
                      {s.label} {!s.available ? "(Booked)" : ""}
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          {!isReschedule && (
            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
                Customer Notes
              </label>
              <input
                type="text"
                value={customerNotes}
                onChange={(e) => setCustomerNotes(e.target.value)}
                placeholder="Customer preferences or skin concerns..."
                className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
              Admin Notes (Internal)
            </label>
            <input
              type="text"
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              placeholder="Internal scheduling or preparation notes..."
              className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-border-warm pt-5">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-full border border-border-warm px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-charcoal hover:bg-beige"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="cursor-pointer rounded-full bg-deep-brown px-7 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-cream hover:bg-taupe-dark disabled:opacity-60"
            >
              {saving
                ? "Saving..."
                : isReschedule
                ? "Confirm Reschedule"
                : "Book Appointment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
