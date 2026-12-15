"use client";

import React, { useState } from "react";
import { X } from "lucide-react";

export interface AdjustBatchOption {
  id: string;
  batchNumber: string;
  remainingQty: number;
  expiresAt: string | null;
  product: { id: string; name: string; sku: string; unit: string };
}

interface StockAdjustModalProps {
  batches: AdjustBatchOption[];
  initialBatchId?: string | null;
  onSaved: () => void;
  onClose: () => void;
}

const PRESET_REASONS = [
  "Physical count discrepancy",
  "Missing or damaged stock",
  "Expired stock discovered during check",
  "Receiving quantity correction",
  "Inventory audit correction",
];

export function StockAdjustModal({
  batches,
  initialBatchId,
  onSaved,
  onClose,
}: StockAdjustModalProps) {
  const initialBatch =
    batches.find((b) => b.id === initialBatchId) ?? batches[0];

  const [batchId, setBatchId] = useState(initialBatch?.id ?? "");
  const [kind, setKind] = useState<"ADJUSTMENT" | "EXPIRED">("ADJUSTMENT");
  const [newQuantity, setNewQuantity] = useState(
    initialBatch ? String(initialBatch.remainingQty) : "0"
  );
  const [reason, setReason] = useState("");
  const [reference, setReference] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedBatch = batches.find((b) => b.id === batchId);
  const currentQty = selectedBatch?.remainingQty ?? 0;
  const parsedNew = Number(newQuantity);
  const delta =
    Number.isInteger(parsedNew) && parsedNew >= 0
      ? parsedNew - currentQty
      : null;

  const handleBatchChange = (nextId: string) => {
    setBatchId(nextId);
    const match = batches.find((b) => b.id === nextId);
    if (match) {
      setNewQuantity(kind === "EXPIRED" ? "0" : String(match.remainingQty));
    }
  };

  const handleKindChange = (nextKind: "ADJUSTMENT" | "EXPIRED") => {
    setKind(nextKind);
    if (nextKind === "EXPIRED") {
      setNewQuantity("0");
      if (!reason.trim()) {
        setReason("Expired stock discovered during check");
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!reason.trim()) {
      setError("A reason is required for every stock adjustment.");
      return;
    }

    if (!Number.isInteger(parsedNew) || parsedNew < 0) {
      setError("New quantity must be a whole number (0 or greater).");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/stock/adjust", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          batchId,
          kind,
          newQuantity: parsedNew,
          reason: reason.trim(),
          reference: reference.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Failed to save stock adjustment.");
        setSaving(false);
        return;
      }
      onSaved();
    } catch {
      setError("Network error while saving stock adjustment.");
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="stock-adjust-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-border-warm bg-white p-6 sm:p-8 shadow-2xl">
        <div className="mb-6 flex items-center justify-between border-b border-border-warm pb-4">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-taupe-dark">
              Audit-Safe Inventory Correction
            </p>
            <h2
              id="stock-adjust-title"
              className="mt-1 font-serif text-2xl font-light text-charcoal"
            >
              Adjust Stock Batch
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

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
                Batch *
              </label>
              {selectedBatch && (
                <span className="rounded-full bg-beige px-2.5 py-0.5 text-[11px] font-medium text-charcoal">
                  System Qty: {currentQty} {selectedBatch.product.unit}
                </span>
              )}
            </div>
            <select
              required
              value={batchId}
              onChange={(e) => handleBatchChange(e.target.value)}
              className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
            >
              {batches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.product.name} · {b.batchNumber} (Qty: {b.remainingQty})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
                Adjustment Type *
              </label>
              <select
                value={kind}
                onChange={(e) =>
                  handleKindChange(e.target.value as "ADJUSTMENT" | "EXPIRED")
                }
                className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
              >
                <option value="ADJUSTMENT">
                  Physical Count / Audit (ADJUSTMENT)
                </option>
                <option value="EXPIRED">
                  Expired Stock Write-off (EXPIRED)
                </option>
              </select>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
                  New Physical Quantity *
                </label>
                {delta !== null && delta !== 0 && (
                  <span
                    className={`text-[11px] font-medium ${
                      delta > 0 ? "text-emerald-700" : "text-rose-700"
                    }`}
                  >
                    Change: {delta > 0 ? `+${delta}` : delta}
                  </span>
                )}
              </div>
              <input
                type="number"
                min={0}
                step={1}
                required
                value={newQuantity}
                onChange={(e) => setNewQuantity(e.target.value)}
                className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
              Reason (Required) *
            </label>
            <div className="mb-2 flex flex-wrap gap-1.5">
              {PRESET_REASONS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setReason(preset)}
                  className={`cursor-pointer rounded-full border px-3 py-1 text-[10px] font-medium transition-colors ${
                    reason === preset
                      ? "border-deep-brown bg-deep-brown text-cream"
                      : "border-border-warm bg-beige/60 text-charcoal hover:bg-sand"
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
            <input
              type="text"
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Explain why this stock quantity is being adjusted..."
              className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
              Audit / Check Reference (Optional)
            </label>
            <input
              type="text"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="e.g. AUDIT-2026-12"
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
              disabled={saving || !batchId || delta === 0}
              className="cursor-pointer rounded-full bg-deep-brown px-7 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-cream hover:bg-taupe-dark disabled:opacity-60"
            >
              {saving ? "Saving..." : "Record Adjustment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
