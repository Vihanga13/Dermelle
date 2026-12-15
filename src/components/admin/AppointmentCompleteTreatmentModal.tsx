"use client";

import React, { useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import type { ConsumableProductOption } from "./TreatmentFormModal";

interface AppointmentCompleteTreatmentModalProps {
  appointment: {
    id: string;
    customerName: string;
    treatmentName: string;
    defaultFee: number;
    defaultConsumables: Array<{ productId: string; defaultQty: number }>;
  };
  products: ConsumableProductOption[];
  onCompleted: () => void;
  onClose: () => void;
}

export function AppointmentCompleteTreatmentModal({
  appointment,
  products,
  onCompleted,
  onClose,
}: AppointmentCompleteTreatmentModalProps) {
  const [totalFee, setTotalFee] = useState(String(appointment.defaultFee));
  const [notes, setNotes] = useState("");
  const [usages, setUsages] = useState<
    Array<{ productId: string; quantity: number }>
  >(
    appointment.defaultConsumables.map((c) => ({
      productId: c.productId,
      quantity: c.defaultQty,
    }))
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addUsageRow = () => {
    const unused = products.find(
      (p) => !usages.some((u) => u.productId === p.id)
    );
    if (!unused) return;
    setUsages((prev) => [...prev, { productId: unused.id, quantity: 1 }]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const res = await fetch(
        `/api/admin/appointments/${appointment.id}/complete-treatment`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            totalFee: Number(totalFee),
            notes: notes || undefined,
            usages,
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Failed to record treatment session.");
        setSaving(false);
        return;
      }
      onCompleted();
    } catch {
      setError("Network error while recording treatment.");
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="appt-complete-tx-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
    >
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-border-warm bg-white p-6 sm:p-8 shadow-2xl">
        <div className="mb-6 flex items-center justify-between border-b border-border-warm pb-4">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-taupe-dark">
              Linked Treatment Session &amp; FEFO Deduction
            </p>
            <h2
              id="appt-complete-tx-title"
              className="mt-1 font-serif text-2xl font-light text-charcoal"
            >
              {appointment.treatmentName} · {appointment.customerName}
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

          <div>
            <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
              Session Fee (Rs.) *
            </label>
            <input
              type="number"
              min={0}
              step="0.01"
              required
              value={totalFee}
              onChange={(e) => setTotalFee(e.target.value)}
              className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal"
            />
          </div>

          <div className="rounded-2xl border border-border-warm bg-cream/70 p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[11px] font-medium uppercase tracking-[0.13em] text-charcoal">
                Consumables Used (FEFO)
              </p>
              <button
                type="button"
                disabled={usages.length >= products.length}
                onClick={addUsageRow}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-border-warm bg-white px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-charcoal hover:bg-beige disabled:opacity-40"
              >
                <Plus className="h-3 w-3" /> Add Product
              </button>
            </div>

            {usages.length === 0 ? (
              <p className="text-xs text-muted-ink">
                No consumables selected for deduction.
              </p>
            ) : (
              <div className="space-y-2">
                {usages.map((row, idx) => (
                  <div
                    key={`${row.productId}-${idx}`}
                    className="flex items-center gap-2"
                  >
                    <select
                      value={row.productId}
                      onChange={(e) => {
                        const next = [...usages];
                        next[idx] = { ...next[idx], productId: e.target.value };
                        setUsages(next);
                      }}
                      className="w-full rounded-xl border border-border-warm bg-white px-3 py-2 text-xs text-charcoal"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.sku}) — Usable: {p.usableStock}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min={1}
                      step={1}
                      value={row.quantity}
                      onChange={(e) => {
                        const next = [...usages];
                        next[idx] = {
                          ...next[idx],
                          quantity: Math.max(1, Number(e.target.value) || 1),
                        };
                        setUsages(next);
                      }}
                      className="w-20 rounded-xl border border-border-warm bg-white px-2.5 py-2 text-xs text-charcoal"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setUsages((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="cursor-pointer rounded-full p-1.5 text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.25} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
              Clinical Notes (Optional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Treatment parameters and post-care notes..."
              className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal"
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
              {saving ? "Recording..." : "Record Treatment & Deduct"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
