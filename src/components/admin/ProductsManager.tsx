"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import type { AdminSessionPayload } from "@/lib/admin/token";
import { formatLkr } from "@/lib/admin/product-utils";
import { AdminTopBar } from "./AdminTopBar";
import {
  AdminProductItem,
  CategoryOption,
  ProductFormModal,
  SupplierOption,
} from "./ProductFormModal";

interface ProductsManagerProps {
  user: AdminSessionPayload;
  initialCategories: CategoryOption[];
  initialSuppliers: SupplierOption[];
}

const TYPE_LABELS: Record<string, string> = {
  RETAIL: "Retail",
  CLINIC: "Clinic",
  BOTH: "Shared",
};

export function ProductsManager({
  user,
  initialCategories,
  initialSuppliers,
}: ProductsManagerProps) {
  const [products, setProducts] = useState<AdminProductItem[]>([]);
  const [categories, setCategories] =
    useState<CategoryOption[]>(initialCategories);
  const [suppliers, setSuppliers] =
    useState<SupplierOption[]>(initialSuppliers);

  const [q, setQ] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [supplierFilter, setSupplierFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminProductItem | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set("q", q.trim());
      if (typeFilter) params.set("type", typeFilter);
      if (categoryFilter) params.set("categoryId", categoryFilter);
      if (supplierFilter) params.set("supplierId", supplierFilter);
      if (statusFilter) params.set("status", statusFilter);
      params.set("page", String(page));
      params.set("pageSize", "10");

      const res = await fetch(`/api/admin/products?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Failed to load products.");
      } else {
        setProducts(data.products ?? []);
        setTotal(data.pagination?.total ?? 0);
        setTotalPages(data.pagination?.totalPages ?? 1);
      }
    } catch {
      setError("Network error loading products.");
    } finally {
      setLoading(false);
    }
  }, [q, typeFilter, categoryFilter, supplierFilter, statusFilter, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadProducts();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadProducts]);

  const handleDelete = async (product: AdminProductItem) => {
    const hasStock = product.stockQty > 0;
    const prompt = hasStock
      ? `"${product.name}" (${product.sku}) has stock history and will be deactivated instead of deleted. Continue?`
      : `Delete "${product.name}" (${product.sku})? Products with existing stock history will be deactivated automatically.`;

    if (!window.confirm(prompt)) {
      return;
    }

    setDeletingId(product.id);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Failed to delete product.");
      } else {
        if (data?.archived && data?.message) {
          setNotice(data.message);
        }
        await loadProducts();
      }
    } catch {
      setError("Network error while deleting product.");
    } finally {
      setDeletingId(null);
    }
  };

  const resetToFirstPage = () => setPage(1);

  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <AdminTopBar user={user} />

      <main className="flex-1 py-10 lg:py-14">
        <div className="mx-auto max-w-[1520px] px-6 lg:px-10">
          {/* Header */}
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-taupe-dark">
                Inventory · Product Catalog
              </p>
              <h1 className="mt-1 font-serif text-3xl font-light text-charcoal sm:text-4xl">
                Product Management
              </h1>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setModalOpen(true);
              }}
              className="inline-flex cursor-pointer items-center gap-2 self-start rounded-full bg-deep-brown px-6 py-3 text-[11px] font-medium uppercase tracking-[0.14em] text-cream transition-colors hover:bg-taupe-dark sm:self-auto"
            >
              <Plus className="h-4 w-4" strokeWidth={1.5} />
              Add Product
            </button>
          </div>

          {/* Search & Filters */}
          <div className="mb-6 grid grid-cols-1 gap-3 rounded-2xl border border-border-warm bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="relative lg:col-span-2">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-ink"
                strokeWidth={1.25}
              />
              <input
                type="search"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  resetToFirstPage();
                }}
                placeholder="Search by product name or SKU..."
                className="w-full rounded-xl border border-border-warm bg-cream py-2.5 pl-10 pr-3.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter by product type"
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                resetToFirstPage();
              }}
              className="rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
            >
              <option value="">All Types</option>
              <option value="RETAIL">Retail</option>
              <option value="CLINIC">Clinic</option>
              <option value="BOTH">Shared (Both)</option>
            </select>

            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                resetToFirstPage();
              }}
              className="rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <div className="flex gap-2">
              <select
                aria-label="Filter by supplier"
                value={supplierFilter}
                onChange={(e) => {
                  setSupplierFilter(e.target.value);
                  resetToFirstPage();
                }}
                className="w-full rounded-xl border border-border-warm bg-cream px-3 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
              >
                <option value="">All Suppliers</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  resetToFirstPage();
                }}
                className="w-full rounded-xl border border-border-warm bg-cream px-3 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
              >
                <option value="">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          {notice && (
            <div className="mb-6 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900">
              {notice}
            </div>
          )}

          {error && (
            <div className="mb-6 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800">
              {error}
            </div>
          )}

          {/* Product Table */}
          <div className="overflow-hidden rounded-2xl border border-border-warm bg-white">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border-warm bg-beige/60 text-[10px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                    <th className="px-5 py-3.5">SKU</th>
                    <th className="px-5 py-3.5">Product</th>
                    <th className="px-5 py-3.5">Type</th>
                    <th className="px-5 py-3.5">Category</th>
                    <th className="px-5 py-3.5">Supplier</th>
                    <th className="px-5 py-3.5 text-right">Cost</th>
                    <th className="px-5 py-3.5 text-right">Selling</th>
                    <th className="px-5 py-3.5 text-right">Stock / Reorder</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-warm">
                  {loading ? (
                    <tr>
                      <td
                        colSpan={10}
                        className="px-5 py-12 text-center text-sm text-muted-ink"
                      >
                        Loading products...
                      </td>
                    </tr>
                  ) : products.length === 0 ? (
                    <tr>
                      <td
                        colSpan={10}
                        className="px-5 py-14 text-center text-sm text-muted-ink"
                      >
                        No products match your current filters. Click{" "}
                        <strong className="text-charcoal">Add Product</strong>{" "}
                        to create your first item.
                      </td>
                    </tr>
                  ) : (
                    products.map((p) => {
                      const lowStock = p.stockQty <= p.reorderLevel;
                      return (
                        <tr
                          key={p.id}
                          className="transition-colors hover:bg-cream/60"
                        >
                          <td className="whitespace-nowrap px-5 py-4 font-mono text-xs text-charcoal">
                            {p.sku}
                          </td>
                          <td className="px-5 py-4">
                            <p className="font-medium text-charcoal">
                              {p.name}
                            </p>
                            <p className="text-xs text-muted-ink">{p.unit}</p>
                          </td>
                          <td className="whitespace-nowrap px-5 py-4">
                            <span className="rounded-full border border-border-warm bg-beige/70 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-charcoal">
                              {TYPE_LABELS[p.type] ?? p.type}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-5 py-4 text-xs text-charcoal">
                            {p.category.name}
                          </td>
                          <td className="whitespace-nowrap px-5 py-4 text-xs text-muted-ink">
                            {p.supplier?.name ?? "—"}
                          </td>
                          <td className="whitespace-nowrap px-5 py-4 text-right text-xs text-muted-ink">
                            {formatLkr(p.costPrice)}
                          </td>
                          <td className="whitespace-nowrap px-5 py-4 text-right font-medium text-charcoal">
                            {formatLkr(p.sellingPrice)}
                          </td>
                          <td className="whitespace-nowrap px-5 py-4 text-right text-xs">
                            <span
                              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                                lowStock
                                  ? "bg-amber-100 text-amber-900"
                                  : "bg-emerald-50 text-emerald-800"
                              }`}
                            >
                              {p.stockQty} / {p.reorderLevel}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-5 py-4">
                            <span
                              className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em] ${
                                p.isActive
                                  ? "bg-deep-brown text-cream"
                                  : "bg-beige text-muted-ink"
                              }`}
                            >
                              {p.isActive ? "Active" : "Inactive"}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-5 py-4 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditing(p);
                                  setModalOpen(true);
                                }}
                                aria-label={`Edit ${p.name}`}
                                className="cursor-pointer rounded-full p-2 text-charcoal hover:bg-beige"
                              >
                                <Pencil className="h-3.5 w-3.5" strokeWidth={1.25} />
                              </button>
                              <button
                                type="button"
                                disabled={deletingId === p.id}
                                onClick={() => handleDelete(p)}
                                aria-label={`Delete ${p.name}`}
                                className="cursor-pointer rounded-full p-2 text-red-700 hover:bg-red-50 disabled:opacity-50"
                              >
                                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.25} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="flex flex-col items-center justify-between gap-3 border-t border-border-warm bg-cream/60 px-5 py-3.5 text-xs text-muted-ink sm:flex-row">
              <span>
                Showing {products.length} of {total} product
                {total === 1 ? "" : "s"}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-border-warm bg-white px-3 py-1.5 text-charcoal hover:bg-beige disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </button>
                <span className="px-2 font-medium text-charcoal">
                  Page {page} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-border-warm bg-white px-3 py-1.5 text-charcoal hover:bg-beige disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {modalOpen && (
        <ProductFormModal
          product={editing}
          categories={categories}
          suppliers={suppliers}
          onCategoryCreated={(cat) =>
            setCategories((prev) =>
              [...prev, cat].sort((a, b) => a.name.localeCompare(b.name))
            )
          }
          onSupplierCreated={(sup) =>
            setSuppliers((prev) =>
              [...prev, sup].sort((a, b) => a.name.localeCompare(b.name))
            )
          }
          onSaved={() => {
            setModalOpen(false);
            setEditing(null);
            loadProducts();
          }}
          onClose={() => {
            setModalOpen(false);
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}
