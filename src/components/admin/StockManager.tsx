"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Boxes,
  History,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import type { AdminSessionPayload } from "@/lib/admin/token";
import { formatLkr } from "@/lib/admin/product-utils";
import { AdminTopBar } from "./AdminTopBar";
import {
  StockInModal,
  StockProductOption,
  StockSupplierOption,
} from "./StockInModal";
import { StockOutModal } from "./StockOutModal";
import { StockAdjustModal } from "./StockAdjustModal";
import { StockReturnModal } from "./StockReturnModal";

interface BatchRow {
  id: string;
  productId: string;
  batchNumber: string;
  initialQty: number;
  remainingQty: number;
  quarantinedQty: number;
  damagedQty: number;
  unitCost: number;
  manufacturedAt: string | null;
  expiresAt: string | null;
  receivedAt: string;
  product: { id: string; name: string; sku: string; unit: string };
  supplier: { id: string; name: string } | null;
}

interface MovementRow {
  id: string;
  type: string;
  quantity: number;
  reason: string | null;
  reference: string | null;
  createdAt: string;
  product: { id: string; name: string; sku: string; unit: string };
  batch: { id: string; batchNumber: string } | null;
  performedBy: { id: string; name: string; email: string } | null;
}

interface StockManagerProps {
  user: AdminSessionPayload;
  products: StockProductOption[];
  suppliers: StockSupplierOption[];
}

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-LK", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function StockManager({
  user,
  products,
  suppliers,
}: StockManagerProps) {
  const [tab, setTab] = useState<"batches" | "movements">("batches");
  const [q, setQ] = useState("");
  const [batches, setBatches] = useState<BatchRow[]>([]);
  const [movements, setMovements] = useState<MovementRow[]>([]);
  const [productStocks, setProductStocks] = useState<Record<string, number>>(
    {}
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stockInOpen, setStockInOpen] = useState(false);
  const [stockOutOpen, setStockOutOpen] = useState(false);
  const [adjustBatchId, setAdjustBatchId] = useState<string | null>(null);
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [returnOpen, setReturnOpen] = useState(false);

  const loadStock = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set("q", q.trim());
      const res = await fetch(`/api/admin/stock?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Failed to load stock data.");
      } else {
        setBatches(data.batches ?? []);
        setMovements(data.movements ?? []);
        setProductStocks(data.productStocks ?? {});
      }
    } catch {
      setError("Network error loading stock data.");
    } finally {
      setLoading(false);
    }
  }, [q]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadStock();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadStock]);

  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <AdminTopBar user={user} />

      <main className="flex-1 py-10 lg:py-14">
        <div className="mx-auto max-w-[1520px] px-6 lg:px-10">
          {/* Header */}
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-taupe-dark">
                Inventory · Stock Operations
              </p>
              <h1 className="mt-1 font-serif text-3xl font-light text-charcoal sm:text-4xl">
                Stock Management
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
              <button
                type="button"
                disabled={batches.length === 0}
                onClick={() => setReturnOpen(true)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border-warm bg-white px-5 py-3 text-[11px] font-medium uppercase tracking-[0.14em] text-charcoal transition-colors hover:bg-beige disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RotateCcw className="h-4 w-4" strokeWidth={1.5} />
                Return
              </button>
              <button
                type="button"
                disabled={batches.length === 0}
                onClick={() => {
                  setAdjustBatchId(null);
                  setAdjustOpen(true);
                }}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border-warm bg-white px-5 py-3 text-[11px] font-medium uppercase tracking-[0.14em] text-charcoal transition-colors hover:bg-beige disabled:cursor-not-allowed disabled:opacity-50"
              >
                <SlidersHorizontal className="h-4 w-4" strokeWidth={1.5} />
                Adjust
              </button>
              <button
                type="button"
                disabled={products.length === 0}
                onClick={() => setStockOutOpen(true)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border-warm bg-white px-5 py-3 text-[11px] font-medium uppercase tracking-[0.14em] text-charcoal transition-colors hover:bg-beige disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ArrowUpFromLine className="h-4 w-4" strokeWidth={1.5} />
                Stock Out
              </button>
              <button
                type="button"
                disabled={products.length === 0}
                onClick={() => setStockInOpen(true)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-deep-brown px-6 py-3 text-[11px] font-medium uppercase tracking-[0.14em] text-cream transition-colors hover:bg-taupe-dark disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ArrowDownToLine className="h-4 w-4" strokeWidth={1.5} />
                Stock In
              </button>
            </div>
          </div>

          {products.length === 0 && (
            <div className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4 text-xs text-amber-900">
              Add at least one active product under <strong>Products</strong>{" "}
              before recording Stock In receipts.
            </div>
          )}

          {/* Controls: Tabs + Search */}
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="inline-flex rounded-full border border-border-warm bg-beige/70 p-1">
              <button
                type="button"
                onClick={() => setTab("batches")}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-[11px] font-medium uppercase tracking-[0.12em] transition-colors ${
                  tab === "batches"
                    ? "bg-deep-brown text-cream"
                    : "text-muted-ink hover:text-charcoal"
                }`}
              >
                <Boxes className="h-3.5 w-3.5" strokeWidth={1.25} />
                Batches (FEFO) · {batches.length}
              </button>
              <button
                type="button"
                onClick={() => setTab("movements")}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-[11px] font-medium uppercase tracking-[0.12em] transition-colors ${
                  tab === "movements"
                    ? "bg-deep-brown text-cream"
                    : "text-muted-ink hover:text-charcoal"
                }`}
              >
                <History className="h-3.5 w-3.5" strokeWidth={1.25} />
                Movement History · {movements.length}
              </button>
            </div>

            <div className="relative w-full sm:w-80">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-ink"
                strokeWidth={1.25}
              />
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search batch #, product, or SKU..."
                className="w-full rounded-xl border border-border-warm bg-white py-2.5 pl-10 pr-3.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <div className="mb-6 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800">
              {error}
            </div>
          )}

          {/* Table Card */}
          <div className="overflow-hidden rounded-2xl border border-border-warm bg-white">
            <div className="overflow-x-auto">
              {tab === "batches" ? (
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-border-warm bg-beige/60 text-[10px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                      <th className="px-5 py-3.5">Batch #</th>
                      <th className="px-5 py-3.5">Product</th>
                      <th className="px-5 py-3.5">Supplier</th>
                      <th className="px-5 py-3.5 text-right">Remaining / Init</th>
                      <th className="px-5 py-3.5 text-right">Unit Cost</th>
                      <th className="px-5 py-3.5">Expiry Date</th>
                      <th className="px-5 py-3.5">Received</th>
                      <th className="px-5 py-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-warm">
                    {loading ? (
                      <tr>
                        <td
                          colSpan={8}
                          className="px-5 py-12 text-center text-muted-ink"
                        >
                          Loading batches...
                        </td>
                      </tr>
                    ) : batches.length === 0 ? (
                      <tr>
                        <td
                          colSpan={8}
                          className="px-5 py-14 text-center text-muted-ink"
                        >
                          No stock batches recorded yet. Click{" "}
                          <strong className="text-charcoal">Stock In</strong> to
                          receive inventory.
                        </td>
                      </tr>
                    ) : (
                      batches.map((b) => {
                        const isExpired =
                          b.expiresAt && new Date(b.expiresAt) < new Date();
                        return (
                          <tr
                            key={b.id}
                            className="transition-colors hover:bg-cream/60"
                          >
                            <td className="whitespace-nowrap px-5 py-4 font-mono text-xs font-medium text-charcoal">
                              {b.batchNumber}
                            </td>
                            <td className="px-5 py-4">
                              <p className="font-medium text-charcoal">
                                {b.product.name}
                              </p>
                              <p className="font-mono text-[11px] text-muted-ink">
                                {b.product.sku} · {b.product.unit}
                              </p>
                            </td>
                            <td className="whitespace-nowrap px-5 py-4 text-xs text-muted-ink">
                              {b.supplier?.name ?? "—"}
                            </td>
                            <td className="whitespace-nowrap px-5 py-4 text-right text-xs font-medium text-charcoal">
                              <span>
                                {b.remainingQty} / {b.initialQty}
                              </span>
                              {(b.quarantinedQty > 0 || b.damagedQty > 0) && (
                                <div className="mt-1 flex justify-end gap-1">
                                  {b.quarantinedQty > 0 && (
                                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] text-amber-900">
                                      Q: {b.quarantinedQty}
                                    </span>
                                  )}
                                  {b.damagedQty > 0 && (
                                    <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] text-rose-800">
                                      D: {b.damagedQty}
                                    </span>
                                  )}
                                </div>
                              )}
                            </td>
                            <td className="whitespace-nowrap px-5 py-4 text-right text-xs text-charcoal">
                              {formatLkr(b.unitCost)}
                            </td>
                            <td className="whitespace-nowrap px-5 py-4 text-xs">
                              {b.expiresAt ? (
                                <span
                                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                                    isExpired
                                      ? "bg-red-100 text-red-800"
                                      : "bg-beige text-charcoal"
                                  }`}
                                >
                                  {formatDate(b.expiresAt)}
                                </span>
                              ) : (
                                <span className="text-muted-ink">—</span>
                              )}
                            </td>
                            <td className="whitespace-nowrap px-5 py-4 text-xs text-muted-ink">
                              {formatDate(b.receivedAt)}
                            </td>
                            <td className="whitespace-nowrap px-5 py-4 text-right">
                              <button
                                type="button"
                                onClick={() => {
                                  setAdjustBatchId(b.id);
                                  setAdjustOpen(true);
                                }}
                                className="cursor-pointer rounded-full border border-border-warm px-3 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-charcoal hover:bg-beige"
                              >
                                Adjust
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              ) : (
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-border-warm bg-beige/60 text-[10px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                      <th className="px-5 py-3.5">Date</th>
                      <th className="px-5 py-3.5">Type</th>
                      <th className="px-5 py-3.5">Product</th>
                      <th className="px-5 py-3.5">Batch #</th>
                      <th className="px-5 py-3.5 text-right">Qty</th>
                      <th className="px-5 py-3.5">Reference / Reason</th>
                      <th className="px-5 py-3.5">Performed By</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-warm">
                    {loading ? (
                      <tr>
                        <td
                          colSpan={7}
                          className="px-5 py-12 text-center text-muted-ink"
                        >
                          Loading movement history...
                        </td>
                      </tr>
                    ) : movements.length === 0 ? (
                      <tr>
                        <td
                          colSpan={7}
                          className="px-5 py-14 text-center text-muted-ink"
                        >
                          No stock movements recorded yet.
                        </td>
                      </tr>
                    ) : (
                      movements.map((m) => (
                        <tr
                          key={m.id}
                          className="transition-colors hover:bg-cream/60"
                        >
                          <td className="whitespace-nowrap px-5 py-4 text-xs text-muted-ink">
                            {formatDate(m.createdAt)}
                          </td>
                          <td className="whitespace-nowrap px-5 py-4">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] ${
                                m.type === "STOCK_OUT" || m.type === "EXPIRED"
                                  ? "bg-rose-50 text-rose-800"
                                  : m.type === "ADJUSTMENT"
                                  ? "bg-amber-50 text-amber-900"
                                  : m.type === "RETURN"
                                  ? "bg-sky-50 text-sky-900"
                                  : "bg-emerald-50 text-emerald-800"
                              }`}
                            >
                              {m.type}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <p className="font-medium text-charcoal">
                              {m.product.name}
                            </p>
                            <p className="font-mono text-[11px] text-muted-ink">
                              {m.product.sku}
                            </p>
                          </td>
                          <td className="whitespace-nowrap px-5 py-4 font-mono text-xs text-charcoal">
                            {m.batch?.batchNumber ?? "—"}
                          </td>
                          <td
                            className={`whitespace-nowrap px-5 py-4 text-right font-medium ${
                              m.type === "STOCK_OUT" || m.type === "EXPIRED"
                                ? "text-rose-800"
                                : m.type === "ADJUSTMENT"
                                ? "text-amber-900"
                                : "text-charcoal"
                            }`}
                          >
                            {m.type === "STOCK_OUT" || m.type === "EXPIRED"
                              ? `−${m.quantity}`
                              : m.type === "ADJUSTMENT"
                              ? `±${m.quantity}`
                              : `+${m.quantity}`}
                          </td>
                          <td className="px-5 py-4 text-xs text-muted-ink">
                            {m.reference ? (
                              <span className="font-medium text-charcoal">
                                {m.reference} ·{" "}
                              </span>
                            ) : null}
                            {m.reason || "—"}
                          </td>
                          <td className="whitespace-nowrap px-5 py-4 text-xs text-muted-ink">
                            {m.performedBy?.name ?? "System"}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </main>

      {stockInOpen && (
        <StockInModal
          products={products}
          suppliers={suppliers}
          onSaved={() => {
            setStockInOpen(false);
            loadStock();
          }}
          onClose={() => setStockInOpen(false)}
        />
      )}

      {stockOutOpen && (
        <StockOutModal
          products={products}
          productStocks={productStocks}
          batches={batches}
          onSaved={() => {
            setStockOutOpen(false);
            loadStock();
          }}
          onClose={() => setStockOutOpen(false)}
        />
      )}

      {adjustOpen && (
        <StockAdjustModal
          batches={batches}
          initialBatchId={adjustBatchId}
          onSaved={() => {
            setAdjustOpen(false);
            setAdjustBatchId(null);
            loadStock();
          }}
          onClose={() => {
            setAdjustOpen(false);
            setAdjustBatchId(null);
          }}
        />
      )}

      {returnOpen && (
        <StockReturnModal
          products={products}
          batches={batches}
          onSaved={() => {
            setReturnOpen(false);
            loadStock();
          }}
          onClose={() => setReturnOpen(false)}
        />
      )}
    </div>
  );
}
