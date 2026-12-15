"use client";

import React, { useMemo, useState } from "react";
import { X } from "lucide-react";
import type { StockProductOption } from "./StockInModal";

interface AvailableBatchPreview {
  id: string;
  batchNumber: string;
  remainingQty: number;
  expiresAt: string | null;
  receivedAt: string;
  productId: string;
}

interface StockOutModalProps {
  products: StockProductOption[];
  productStocks: Record<string, number>;
  batches: AvailableBatchPreview[];
  onSaved: () => void;
  onClose: () => void;
}

const STOCK_OUT_REASONS = [
  { code: "RETAIL_SALE", label: "Retail sale" },
  { code: "CLINIC_USAGE", label: "Clinic treatment usage" },
  { code: "DAMAGED", label: "Damaged stock" },
  { code: "INTERNAL_USE", label: "Internal use" },
  { code: "OTHER", label: "Other" },
];

export function StockOutModal({
  products,
  productStocks,
  batches,
  onSaved,
  onClose,
}: StockOutModalProps) {
  const defaultProduct =
    products.find((p) => (productStocks[p.id] ?? 0) > 0) ?? products[0];

  const [productId, setProductId] = useState(defaultProduct?.id ?? "");
  const [quantity, setQuantity] = useState("1");
  const [reasonCode, setReasonCode] = useState("RETAIL_SALE");
  const [note, setNote] = useState("");
  const [reference, setReference] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedProduct = products.find((p) => p.id === productId);
  const availableStock = productStocks[productId] ?? 0;

  // Live FEFO preview (earliest expiry first, nulls last, then oldest received)
  const fefoPreview = useMemo(() => {
    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty <= 0) return [];

    const nowMs = Date.now();
    const candidates = batches
      .filter(
        (b) =>
          b.productId === productId &&
          b.remainingQty > 0 &&
          (!b.expiresAt || new Date(b.expiresAt).getTime() >= nowMs)
      )
      .sort((a, b) => {
        if (a.expiresAt && b.expiresAt) {
          return (
            new Date(a.expiresAt).getTime() - new Date(b.expiresAt).getTime()
          );
        }
        if (a.expiresAt) return -1;
        if (b.expiresAt) return 1;
        return (
          new Date(a.receivedAt).getTime() - new Date(b.receivedAt).getTime()
        );
      });

    let left = qty;
    const plan: Array<{
      batchNumber: string;
      take: number;
      expiresAt: string | null;
    }> = [];
    for (const b of candidates) {
      if (left <= 0) break;
      const take = Math.min(left, b.remainingQty);
      plan.push({
        batchNumber: b.batchNumber,
        take,
        expiresAt: b.expiresAt,
      });
      left -= take;
    }
    return plan;
  }, [batches, productId, quantity]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty <= 0) {
      setError("Enter a valid positive whole number quantity.");
      return;
    }
    if (qty > availableStock) {
      setError(`Only ${availableStock} ${selectedProduct?.unit ?? "units"} available.`);
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/stock/out", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          quantity: qty,
          reasonCode,
          note: note.trim() || undefined,
          reference: reference.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Failed to record Stock Out.");
        setSaving(false);
        return;
      }
      onSaved();
    } catch {
      setError("Network error while recording Stock Out.");
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="stock-out-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-border-warm bg-white p-6 sm:p-8 shadow-2xl">
        <div className="mb-6 flex items-center justify-between border-b border-border-warm pb-4">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-taupe-dark">
              FEFO Automatic Allocation
            </p>
            <h2
              id="stock-out-title"
              className="mt-1 font-serif text-2xl font-light text-charcoal"
            >
              Stock Out · Issue Inventory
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
                Product *
              </label>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                  availableStock > 0
                    ? "bg-emerald-50 text-emerald-800"
                    : "bg-red-50 text-red-700"
                }`}
              >
                Available: {availableStock} {selectedProduct?.unit ?? "units"}
              </span>
            </div>
            <select
              required
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.sku}) — Avail: {productStocks[p.id] ?? 0}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
                Quantity to Issue *
              </label>
              <input
                type="number"
                min={1}
                max={Math.max(1, availableStock)}
                step={1}
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
                Reason *
              </label>
              <select
                required
                value={reasonCode}
                onChange={(e) => setReasonCode(e.target.value)}
                className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
              >
                {STOCK_OUT_REASONS.map((r) => (
                  <option key={r.code} value={r.code}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
                Reference (Order / Treatment #)
              </label>
              <input
                type="text"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="e.g. ORD-1024 or TX-089"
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
                placeholder={
                  reasonCode === "OTHER"
                    ? "Specify reason..."
                    : "Additional context"
                }
                className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
              />
            </div>
          </div>

          {/* FEFO Allocation Preview */}
          {fefoPreview.length > 0 && (
            <div className="rounded-2xl border border-border-warm bg-cream/80 p-4">
              <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
                FEFO Batch Allocation Preview
              </p>
              <ul className="space-y-1.5 text-xs text-charcoal">
                {fefoPreview.map((item) => (
                  <li
                    key={item.batchNumber}
                    className="flex items-center justify-between"
                  >
                    <span className="font-mono">
                      {item.batchNumber}
                      {item.expiresAt
                        ? ` (Exp: ${new Date(
                            item.expiresAt
                          ).toLocaleDateString("en-LK", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })})`
                        : " (No expiry)"}
                    </span>
                    <span className="font-medium">−{item.take}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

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
              disabled={saving || availableStock <= 0}
              className="cursor-pointer rounded-full bg-deep-brown px-7 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-cream hover:bg-taupe-dark disabled:opacity-60"
            >
              {saving ? "Issuing..." : "Record Stock Out"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
