"use client";

import React, { useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import type {
  AdminTreatmentItem,
  ConsumableProductOption,
} from "./TreatmentFormModal";

interface CompleteTreatmentModalProps {
  treatments: AdminTreatmentItem[];
  products: ConsumableProductOption[];
  initialTreatmentId?: string | null;
  onCompleted: () => void;
  onClose: () => void;
}

export function CompleteTreatmentModal({
  treatments,
  products,
  initialTreatmentId,
  onCompleted,
  onClose,
}: CompleteTreatmentModalProps) {
  const first =
    treatments.find((t) => t.id === initialTreatmentId) ?? treatments[0];

  const [treatmentId, setTreatmentId] = useState(first?.id ?? "");
  const [patientName, setPatientName] = useState("");
  const [patientPhone, setPatientPhone] = useState("");
  const [totalFee, setTotalFee] = useState(first ? String(first.price) : "0");
  const [notes, setNotes] = useState("");
  const [usages, setUsages] = useState<
    Array<{ productId: string; quantity: number }>
  >(
    first?.consumables.map((c) => ({
      productId: c.productId,
      quantity: c.defaultQty,
    })) ?? []
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleTreatmentChange = (nextId: string) => {
    setTreatmentId(nextId);
    const match = treatments.find((t) => t.id === nextId);
    if (match) {
      setTotalFee(String(match.price));
      setUsages(
        match.consumables.map((c) => ({
          productId: c.productId,
          quantity: c.defaultQty,
        }))
      );
    }
  };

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
      const res = await fetch("/api/admin/treatments/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          treatmentId,
          patientName,
          patientPhone: patientPhone || undefined,
          totalFee: Number(totalFee),
          notes: notes || undefined,
          usages,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Failed to complete treatment.");
        setSaving(false);
        return;
      }
      onCompleted();
    } catch {
      setError("Network error while completing treatment.");
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="complete-tx-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-border-warm bg-white p-6 sm:p-8 shadow-2xl">
        <div className="mb-6 flex items-center justify-between border-b border-border-warm pb-4">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-taupe-dark">
              FEFO Automatic Stock Deduction
            </p>
            <h2
              id="complete-tx-title"
              className="mt-1 font-serif text-2xl font-light text-charcoal"
            >
              Complete Treatment Session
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

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
                Treatment *
              </label>
              <select
                required
                value={treatmentId}
                onChange={(e) => handleTreatmentChange(e.target.value)}
                className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
              >
                {treatments.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.category})
                  </option>
                ))}
              </select>
            </div>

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
                className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
                Patient Name *
              </label>
              <input
                type="text"
                required
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="e.g. Nethmi Perera"
                className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
                Patient Phone (Optional)
              </label>
              <input
                type="text"
                value={patientPhone}
                onChange={(e) => setPatientPhone(e.target.value)}
                placeholder="+94 77 123 4567"
                className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
              />
            </div>
          </div>

          {/* Consumables Used */}
          <div className="rounded-2xl border border-border-warm bg-cream/70 p-4">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.13em] text-charcoal">
                  Consumables Used (Deducted via FEFO)
                </p>
                <p className="text-[11px] text-muted-ink">
                  Creates STOCK_OUT movements tagged with this treatment.
                </p>
              </div>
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
                {usages.map((row, idx) => {
                  const prod = products.find((p) => p.id === row.productId);
                  const insufficient =
                    prod !== undefined && row.quantity > prod.usableStock;
                  return (
                    <div
                      key={`${row.productId}-${idx}`}
                      className="flex items-center gap-2"
                    >
                      <select
                        value={row.productId}
                        onChange={(e) => {
                          const next = [...usages];
                          next[idx] = {
                            ...next[idx],
                            productId: e.target.value,
                          };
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
                        className={`w-20 rounded-xl border px-2.5 py-2 text-xs ${
                          insufficient
                            ? "border-red-400 bg-red-50 text-red-800"
                            : "border-border-warm bg-white text-charcoal"
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setUsages((prev) => prev.filter((_, i) => i !== idx))
                        }
                        aria-label="Remove product"
                        className="cursor-pointer rounded-full p-1.5 text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.25} />
                      </button>
                    </div>
                  );
                })}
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
              placeholder="Session notes or follow-up plan..."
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
              disabled={saving || !treatmentId}
              className="cursor-pointer rounded-full bg-deep-brown px-7 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-cream hover:bg-taupe-dark disabled:opacity-60"
            >
              {saving ? "Completing..." : "Complete & Deduct Stock"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
