"use client";

import React, { useMemo, useState } from "react";
import { X } from "lucide-react";
import type { StockProductOption } from "./StockInModal";

interface ReturnBatchOption {
  id: string;
  productId: string;
  batchNumber: string;
  remainingQty: number;
  expiresAt: string | null;
}

interface StockReturnModalProps {
  products: StockProductOption[];
  batches: ReturnBatchOption[];
  onSaved: () => void;
  onClose: () => void;
}

const RETURN_REASONS = [
  { code: "CUSTOMER_RETURN", label: "Customer return" },
  { code: "SUPPLIER_RETURN", label: "Supplier return" },
  { code: "TREATMENT_CANCELLATION", label: "Treatment cancellation" },
  { code: "OTHER", label: "Other" },
];

export function StockReturnModal({
  products,
  batches,
  onSaved,
  onClose,
}: StockReturnModalProps) {
  const productsWithBatches = useMemo(
    () => products.filter((p) => batches.some((b) => b.productId === p.id)),
    [products, batches]
  );

  const firstProduct = productsWithBatches[0] ?? products[0];
  const [productId, setProductId] = useState(firstProduct?.id ?? "");

  const productBatches = useMemo(
    () => batches.filter((b) => b.productId === productId),
    [batches, productId]
  );

  const [batchId, setBatchId] = useState(
    () => batches.find((b) => b.productId === firstProduct?.id)?.id ?? ""
  );
  const [quantity, setQuantity] = useState("1");
  const [reasonCode, setReasonCode] = useState("CUSTOMER_RETURN");
  const [condition, setCondition] = useState<
    "QUARANTINED" | "DAMAGED" | "SELLABLE"
  >("QUARANTINED");
  const [reference, setReference] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleProductChange = (nextProductId: string) => {
    setProductId(nextProductId);
    const firstBatch = batches.find((b) => b.productId === nextProductId);
    setBatchId(firstBatch?.id ?? "");
  };

  const handleReasonChange = (nextReason: string) => {
    setReasonCode(nextReason);
    if (nextReason === "CUSTOMER_RETURN" && condition === "SELLABLE") {
      setCondition("QUARANTINED");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty <= 0) {
      setError("Returned quantity must be a positive whole number.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/stock/return", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          batchId,
          quantity: qty,
          reasonCode,
          condition,
          reference: reference.trim() || undefined,
          note: note.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Failed to record stock return.");
        setSaving(false);
        return;
      }
      onSaved();
    } catch {
      setError("Network error while recording stock return.");
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="stock-return-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-border-warm bg-white p-6 sm:p-8 shadow-2xl">
        <div className="mb-6 flex items-center justify-between border-b border-border-warm pb-4">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-taupe-dark">
              Batch-Traceable Return &amp; Quarantine
            </p>
            <h2
              id="stock-return-title"
              className="mt-1 font-serif text-2xl font-light text-charcoal"
            >
              Stock Return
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
                Product *
              </label>
              <select
                required
                value={productId}
                onChange={(e) => handleProductChange(e.target.value)}
                className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
              >
                {productsWithBatches.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.sku})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
                Original Stock Batch *
              </label>
              <select
                required
                value={batchId}
                onChange={(e) => setBatchId(e.target.value)}
                className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
              >
                {productBatches.length === 0 ? (
                  <option value="">No batches for this product</option>
                ) : (
                  productBatches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.batchNumber} (Rem: {b.remainingQty})
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
                Returned Quantity *
              </label>
              <input
                type="number"
                min={1}
                step={1}
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
                Return Reason *
              </label>
              <select
                required
                value={reasonCode}
                onChange={(e) => handleReasonChange(e.target.value)}
                className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
              >
                {RETURN_REASONS.map((r) => (
                  <option key={r.code} value={r.code}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
                Condition *
              </label>
              <select
                required
                value={condition}
                onChange={(e) =>
                  setCondition(
                    e.target.value as "QUARANTINED" | "DAMAGED" | "SELLABLE"
                  )
                }
                className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
              >
                <option value="QUARANTINED">Quarantined (Hold)</option>
                <option value="DAMAGED">Damaged</option>
                <option
                  value="SELLABLE"
                  disabled={reasonCode === "CUSTOMER_RETURN"}
                >
                  Sellable (Usable)
                </option>
              </select>
            </div>
          </div>

          {reasonCode === "CUSTOMER_RETURN" && (
            <p className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
              Customer returns are held in <strong>Quarantined</strong> or{" "}
              <strong>Damaged</strong> and are excluded from FEFO allocation.
            </p>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
                Reference (Order / Invoice #)
              </label>
              <input
                type="text"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="e.g. ORD-1045"
                className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
                Note {reasonCode === "OTHER" ? "*" : "(Optional)"}
              </label>
              <input
                type="text"
                required={reasonCode === "OTHER"}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Inspection or return notes..."
                className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
              />
            </div>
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
              disabled={saving || !batchId}
              className="cursor-pointer rounded-full bg-deep-brown px-7 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-cream hover:bg-taupe-dark disabled:opacity-60"
            >
              {saving ? "Recording..." : "Record Return"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
