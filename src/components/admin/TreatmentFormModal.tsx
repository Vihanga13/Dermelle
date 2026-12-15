"use client";

import React, { useState } from "react";
import { Plus, Trash2, X } from "lucide-react";

export interface ConsumableProductOption {
  id: string;
  name: string;
  sku: string;
  unit: string;
  type: string;
  usableStock: number;
}

export interface AdminTreatmentItem {
  id: string;
  name: string;
  slug: string;
  category: string;
  durationMinutes: number;
  price: number;
  description: string | null;
  isActive: boolean;
  consumables: Array<{
    id: string;
    productId: string;
    defaultQty: number;
    product: { id: string; name: string; sku: string; unit: string };
  }>;
  _count: { sessions: number };
}

interface TreatmentFormModalProps {
  treatment: AdminTreatmentItem | null;
  products: ConsumableProductOption[];
  onSaved: () => void;
  onClose: () => void;
}

const TREATMENT_CATEGORIES = [
  "Facials & Peels",
  "Hair & Skin Rejuvenation",
  "Hair Reduction & Injectables",
];

export function TreatmentFormModal({
  treatment,
  products,
  onSaved,
  onClose,
}: TreatmentFormModalProps) {
  const isEdit = Boolean(treatment);

  const [name, setName] = useState(treatment?.name ?? "");
  const [category, setCategory] = useState(
    treatment?.category ?? TREATMENT_CATEGORIES[0]
  );
  const [durationMinutes, setDurationMinutes] = useState(
    treatment ? String(treatment.durationMinutes) : "45"
  );
  const [price, setPrice] = useState(
    treatment ? String(treatment.price) : "10000"
  );
  const [description, setDescription] = useState(treatment?.description ?? "");
  const [isActive, setIsActive] = useState(treatment?.isActive ?? true);
  const [consumables, setConsumables] = useState<
    Array<{ productId: string; defaultQty: number }>
  >(
    treatment?.consumables.map((c) => ({
      productId: c.productId,
      defaultQty: c.defaultQty,
    })) ?? []
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addConsumableRow = () => {
    const unused = products.find(
      (p) => !consumables.some((c) => c.productId === p.id)
    );
    if (!unused) return;
    setConsumables((prev) => [
      ...prev,
      { productId: unused.id, defaultQty: 1 },
    ]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const url = isEdit
        ? `/api/admin/treatments/${treatment!.id}`
        : "/api/admin/treatments";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          category,
          durationMinutes: Number(durationMinutes),
          price: Number(price),
          description,
          isActive,
          consumables,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Failed to save treatment.");
        setSaving(false);
        return;
      }
      onSaved();
    } catch {
      setError("Network error while saving treatment.");
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="treatment-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-border-warm bg-white p-6 sm:p-8 shadow-2xl">
        <div className="mb-6 flex items-center justify-between border-b border-border-warm pb-4">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-taupe-dark">
              Clinic Catalogue &amp; Consumables
            </p>
            <h2
              id="treatment-modal-title"
              className="mt-1 font-serif text-2xl font-light text-charcoal"
            >
              {isEdit ? `Edit ${treatment!.name}` : "Add Treatment"}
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
                Treatment Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. HydraFacial"
                className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
              >
                {TREATMENT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
                Duration (Minutes) *
              </label>
              <input
                type="number"
                min={5}
                step={5}
                required
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
                className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
              />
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
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Clinical protocol summary..."
              className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
            />
          </div>

          {/* Default Required Consumables */}
          <div className="rounded-2xl border border-border-warm bg-cream/70 p-4">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.13em] text-charcoal">
                  Required Clinic Consumables
                </p>
                <p className="text-[11px] text-muted-ink">
                  Auto-selected when completing this treatment.
                </p>
              </div>
              <button
                type="button"
                disabled={consumables.length >= products.length}
                onClick={addConsumableRow}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-border-warm bg-white px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-charcoal hover:bg-beige disabled:opacity-40"
              >
                <Plus className="h-3 w-3" /> Add Item
              </button>
            </div>

            {consumables.length === 0 ? (
              <p className="text-xs text-muted-ink">
                No default consumables linked yet.
              </p>
            ) : (
              <div className="space-y-2">
                {consumables.map((row, idx) => (
                  <div
                    key={`${row.productId}-${idx}`}
                    className="flex items-center gap-2"
                  >
                    <select
                      value={row.productId}
                      onChange={(e) => {
                        const next = [...consumables];
                        next[idx] = { ...next[idx], productId: e.target.value };
                        setConsumables(next);
                      }}
                      className="w-full rounded-xl border border-border-warm bg-white px-3 py-2 text-xs text-charcoal"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.sku})
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min={1}
                      step={1}
                      value={row.defaultQty}
                      onChange={(e) => {
                        const next = [...consumables];
                        next[idx] = {
                          ...next[idx],
                          defaultQty: Math.max(1, Number(e.target.value) || 1),
                        };
                        setConsumables(next);
                      }}
                      className="w-20 rounded-xl border border-border-warm bg-white px-2.5 py-2 text-xs text-charcoal"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setConsumables((prev) =>
                          prev.filter((_, i) => i !== idx)
                        )
                      }
                      aria-label="Remove consumable"
                      className="cursor-pointer rounded-full p-1.5 text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.25} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs text-charcoal">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 accent-deep-brown"
            />
            Treatment is active
          </label>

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
                : isEdit
                ? "Save Changes"
                : "Create Treatment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
