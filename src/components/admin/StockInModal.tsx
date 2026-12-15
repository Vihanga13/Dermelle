"use client";

import React, { useState } from "react";
import { Sparkles, X } from "lucide-react";
import { formatLkr } from "@/lib/admin/product-utils";

export interface StockProductOption {
  id: string;
  name: string;
  sku: string;
  unit: string;
  costPrice: number;
  supplierId: string | null;
}

export interface StockSupplierOption {
  id: string;
  name: string;
}

interface StockInModalProps {
  products: StockProductOption[];
  suppliers: StockSupplierOption[];
  onSaved: () => void;
  onClose: () => void;
}

export function StockInModal({
  products,
  suppliers,
  onSaved,
  onClose,
}: StockInModalProps) {
  const firstProduct = products[0];
  const [productId, setProductId] = useState(firstProduct?.id ?? "");
  const [supplierId, setSupplierId] = useState(
    firstProduct?.supplierId ?? ""
  );
  const [batchNumber, setBatchNumber] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [unitCost, setUnitCost] = useState(
    firstProduct ? String(firstProduct.costPrice) : ""
  );
  const [manufacturedAt, setManufacturedAt] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [reference, setReference] = useState("");
  const [reason, setReason] = useState("Supplier stock receipt");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleProductChange = (nextId: string) => {
    setProductId(nextId);
    const matched = products.find((p) => p.id === nextId);
    if (matched) {
      setSupplierId(matched.supplierId ?? "");
      setUnitCost(String(matched.costPrice));
    }
  };

  const handleGenerateBatch = () => {
    const now = new Date();
    const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(
      2,
      "0"
    )}${String(now.getDate()).padStart(2, "0")}`;
    const rand = Math.floor(100 + Math.random() * 900);
    setBatchNumber(`BCH-${ymd}-${rand}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const res = await fetch("/api/admin/stock/in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          supplierId: supplierId || null,
          batchNumber,
          quantity: Number(quantity),
          unitCost: Number(unitCost),
          manufacturedAt: manufacturedAt || null,
          expiresAt: expiresAt || null,
          reference: reference || null,
          reason,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Failed to record stock receipt.");
        setSaving(false);
        return;
      }
      onSaved();
    } catch {
      setError("Network error while recording stock receipt.");
      setSaving(false);
    }
  };

  const qtyNum = Number(quantity);
  const costNum = Number(unitCost);
  const totalCost =
    Number.isFinite(qtyNum) &&
    qtyNum > 0 &&
    Number.isFinite(costNum) &&
    costNum >= 0
      ? qtyNum * costNum
      : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="stock-in-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-border-warm bg-white p-6 sm:p-8 shadow-2xl">
        <div className="mb-6 flex items-center justify-between border-b border-border-warm pb-4">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-taupe-dark">
              Transaction-Safe Stock Receipt
            </p>
            <h2
              id="stock-in-title"
              className="mt-1 font-serif text-2xl font-light text-charcoal"
            >
              Stock In · Receive Batch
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
                <option value="" disabled>
                  Select a product
                </option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.sku})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
                Supplier
              </label>
              <select
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
                className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
              >
                <option value="">No supplier selected</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-1">
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
                Batch Number *
              </label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  required
                  value={batchNumber}
                  onChange={(e) => setBatchNumber(e.target.value.toUpperCase())}
                  placeholder="BCH-20261215-101"
                  className="w-full rounded-xl border border-border-warm bg-cream px-3 py-2.5 font-mono text-xs text-charcoal focus:border-deep-brown focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleGenerateBatch}
                  title="Generate batch number"
                  className="inline-flex shrink-0 cursor-pointer items-center rounded-xl border border-border-warm bg-beige px-2.5 py-2 text-charcoal hover:bg-sand"
                >
                  <Sparkles className="h-3.5 w-3.5" strokeWidth={1.25} />
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
                Quantity *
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
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
                  Unit Cost (Rs.) *
                </label>
                {totalCost !== null && (
                  <span className="text-[10px] font-medium text-taupe-dark">
                    Total: {formatLkr(totalCost)}
                  </span>
                )}
              </div>
              <input
                type="number"
                step="0.01"
                min={0}
                required
                value={unitCost}
                onChange={(e) => setUnitCost(e.target.value)}
                placeholder="0.00"
                className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
                Manufacturing Date
              </label>
              <input
                type="date"
                value={manufacturedAt}
                onChange={(e) => setManufacturedAt(e.target.value)}
                className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
                Expiry Date
              </label>
              <input
                type="date"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
                Invoice / PO Reference
              </label>
              <input
                type="text"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="e.g. INV-2026-0412"
                className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
                Notes / Reason
              </label>
              <input
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Supplier stock receipt"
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
              disabled={saving || !productId}
              className="cursor-pointer rounded-full bg-deep-brown px-7 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-cream hover:bg-taupe-dark disabled:opacity-60"
            >
              {saving ? "Recording..." : "Record Stock In"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
