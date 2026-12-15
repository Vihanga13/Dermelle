"use client";

import React, { useState } from "react";
import { Plus, Sparkles, X } from "lucide-react";
import type { ProductType } from "@/generated/prisma/client";
import { buildSkuCandidate } from "@/lib/admin/product-utils";

export interface CategoryOption {
  id: string;
  name: string;
}

export interface SupplierOption {
  id: string;
  name: string;
}

export interface AdminProductItem {
  id: string;
  sku: string;
  name: string;
  slug: string;
  description: string | null;
  type: ProductType;
  unit: string;
  costPrice: number;
  sellingPrice: number;
  reorderLevel: number;
  isActive: boolean;
  categoryId: string;
  supplierId: string | null;
  category: CategoryOption;
  supplier: SupplierOption | null;
  stockQty: number;
}

interface ProductFormModalProps {
  product: AdminProductItem | null;
  categories: CategoryOption[];
  suppliers: SupplierOption[];
  onCategoryCreated: (cat: CategoryOption) => void;
  onSupplierCreated: (sup: SupplierOption) => void;
  onSaved: () => void;
  onClose: () => void;
}

export function ProductFormModal({
  product,
  categories,
  suppliers,
  onCategoryCreated,
  onSupplierCreated,
  onSaved,
  onClose,
}: ProductFormModalProps) {
  const isEdit = Boolean(product);

  const [name, setName] = useState(product?.name ?? "");
  const [sku, setSku] = useState(product?.sku ?? "");
  const [type, setType] = useState<ProductType>(product?.type ?? "RETAIL");
  const [unit, setUnit] = useState(product?.unit ?? "unit");
  const [categoryId, setCategoryId] = useState(
    product?.categoryId ?? categories[0]?.id ?? ""
  );
  const [supplierId, setSupplierId] = useState(product?.supplierId ?? "");
  const [costPrice, setCostPrice] = useState(
    product ? String(product.costPrice) : ""
  );
  const [sellingPrice, setSellingPrice] = useState(
    product ? String(product.sellingPrice) : ""
  );
  const [reorderLevel, setReorderLevel] = useState(
    product ? String(product.reorderLevel) : "5"
  );
  const [isActive, setIsActive] = useState(product?.isActive ?? true);
  const [description, setDescription] = useState(product?.description ?? "");

  // Quick-add Category / Supplier inline state
  const [addingCat, setAddingCat] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [addingSup, setAddingSup] = useState(false);
  const [newSupName, setNewSupName] = useState("");
  const [newSupPhone, setNewSupPhone] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateSku = () => {
    const rand = Math.floor(1000 + Math.random() * 9000);
    setSku(buildSkuCandidate(type, rand));
  };

  const handleQuickCreateCategory = async () => {
    if (!newCatName.trim()) return;
    setError(null);
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newCatName.trim() }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data?.error || "Could not create category.");
      return;
    }
    onCategoryCreated(data.category);
    setCategoryId(data.category.id);
    setNewCatName("");
    setAddingCat(false);
  };

  const handleQuickCreateSupplier = async () => {
    if (!newSupName.trim()) return;
    setError(null);
    const res = await fetch("/api/admin/suppliers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newSupName.trim(),
        phone: newSupPhone.trim() || null,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data?.error || "Could not create supplier.");
      return;
    }
    onSupplierCreated(data.supplier);
    setSupplierId(data.supplier.id);
    setNewSupName("");
    setNewSupPhone("");
    setAddingSup(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const payload = {
        name,
        sku: sku.trim(),
        type,
        unit,
        categoryId,
        supplierId: supplierId || null,
        costPrice: Number(costPrice),
        sellingPrice: Number(sellingPrice),
        reorderLevel: Number(reorderLevel),
        isActive,
        description,
      };

      const url = isEdit
        ? `/api/admin/products/${product!.id}`
        : "/api/admin/products";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data?.error || "Failed to save product.");
        setSaving(false);
        return;
      }

      onSaved();
    } catch {
      setError("Network error while saving product.");
      setSaving(false);
    }
  };

  const costNum = Number(costPrice);
  const sellNum = Number(sellingPrice);
  const marginPct =
    Number.isFinite(costNum) &&
    Number.isFinite(sellNum) &&
    sellNum > 0
      ? (((sellNum - costNum) / sellNum) * 100).toFixed(1)
      : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-border-warm bg-white p-6 sm:p-8 shadow-2xl">
        <div className="mb-6 flex items-center justify-between border-b border-border-warm pb-4">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-taupe-dark">
              {isEdit ? "Update Inventory Item" : "New Inventory Item"}
            </p>
            <h2
              id="product-modal-title"
              className="mt-1 font-serif text-2xl font-light text-charcoal"
            >
              {isEdit ? `Edit ${product!.name}` : "Add Product"}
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
                Product Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Cellular Peptide Serum"
                className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
                SKU (Auto if blank)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={sku}
                  onChange={(e) => setSku(e.target.value.toUpperCase())}
                  placeholder="DRM-RET-0001"
                  className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 font-mono text-xs text-charcoal focus:border-deep-brown focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleGenerateSku}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-border-warm bg-beige px-3 py-2 text-[11px] font-medium uppercase tracking-[0.1em] text-charcoal hover:bg-sand"
                >
                  <Sparkles className="h-3.5 w-3.5" strokeWidth={1.25} />
                  Generate
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
                Product Type *
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as ProductType)}
                className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
              >
                <option value="RETAIL">Retail</option>
                <option value="CLINIC">Clinic</option>
                <option value="BOTH">Shared (Retail &amp; Clinic)</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
                Unit
              </label>
              <input
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="30 ml / bottle / box"
                className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
                Reorder Level
              </label>
              <input
                type="number"
                min={0}
                required
                value={reorderLevel}
                onChange={(e) => setReorderLevel(e.target.value)}
                className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
              />
            </div>
          </div>

          {/* Category + Quick Add */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
                  Category *
                </label>
                <button
                  type="button"
                  onClick={() => setAddingCat((v) => !v)}
                  className="inline-flex cursor-pointer items-center gap-1 text-[10px] font-medium uppercase tracking-[0.12em] text-taupe-dark hover:text-charcoal"
                >
                  <Plus className="h-3 w-3" /> New Category
                </button>
              </div>
              <select
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
              >
                <option value="" disabled>
                  Select a category
                </option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              {addingCat && (
                <div className="mt-2 flex gap-2">
                  <input
                    type="text"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    placeholder="Category name"
                    className="w-full rounded-lg border border-border-warm bg-cream px-3 py-1.5 text-xs text-charcoal"
                  />
                  <button
                    type="button"
                    onClick={handleQuickCreateCategory}
                    className="cursor-pointer rounded-lg bg-deep-brown px-3 py-1.5 text-[11px] font-medium text-cream"
                  >
                    Add
                  </button>
                </div>
              )}
            </div>

            {/* Supplier + Quick Add */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
                  Supplier
                </label>
                <button
                  type="button"
                  onClick={() => setAddingSup((v) => !v)}
                  className="inline-flex cursor-pointer items-center gap-1 text-[10px] font-medium uppercase tracking-[0.12em] text-taupe-dark hover:text-charcoal"
                >
                  <Plus className="h-3 w-3" /> New Supplier
                </button>
              </div>
              <select
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
                className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
              >
                <option value="">No supplier assigned</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              {addingSup && (
                <div className="mt-2 flex flex-col gap-2 rounded-xl border border-border-warm bg-beige/40 p-2.5">
                  <input
                    type="text"
                    value={newSupName}
                    onChange={(e) => setNewSupName(e.target.value)}
                    placeholder="Supplier name"
                    className="w-full rounded-lg border border-border-warm bg-white px-3 py-1.5 text-xs text-charcoal"
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newSupPhone}
                      onChange={(e) => setNewSupPhone(e.target.value)}
                      placeholder="Phone (optional)"
                      className="w-full rounded-lg border border-border-warm bg-white px-3 py-1.5 text-xs text-charcoal"
                    />
                    <button
                      type="button"
                      onClick={handleQuickCreateSupplier}
                      className="cursor-pointer rounded-lg bg-deep-brown px-3 py-1.5 text-[11px] font-medium text-cream"
                    >
                      Add
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Pricing */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
                Cost Price (Rs.) *
              </label>
              <input
                type="number"
                step="0.01"
                min={0}
                required
                value={costPrice}
                onChange={(e) => setCostPrice(e.target.value)}
                placeholder="0.00"
                className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-[11px] font-medium uppercase tracking-[0.13em] text-muted-ink">
                  Selling Price (Rs.) *
                </label>
                {marginPct !== null && (
                  <span className="text-[10px] font-medium text-taupe-dark">
                    Margin: {marginPct}%
                  </span>
                )}
              </div>
              <input
                type="number"
                step="0.01"
                min={0}
                required
                value={sellingPrice}
                onChange={(e) => setSellingPrice(e.target.value)}
                placeholder="0.00"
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
              placeholder="Optional clinical or retail notes..."
              className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
            />
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs text-charcoal">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 accent-deep-brown"
            />
            Product is active in catalog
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
              disabled={saving || !categoryId}
              className="cursor-pointer rounded-full bg-deep-brown px-7 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-cream hover:bg-taupe-dark disabled:opacity-60"
            >
              {saving ? "Saving..." : isEdit ? "Save Changes" : "Create Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
