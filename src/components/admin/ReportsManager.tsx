"use client";

import React, { useCallback, useState } from "react";
import { Download, Printer, RotateCcw } from "lucide-react";
import type { AdminSessionPayload } from "@/lib/admin/token";
import type { InventoryReportsData } from "@/lib/admin/inventory-reports";
import type { BusinessReportsData } from "@/lib/admin/business-reports";
import { formatLkr } from "@/lib/admin/product-utils";
import { AdminTopBar } from "./AdminTopBar";
import { BusinessReportsPanel } from "./BusinessReportsPanel";

interface FilterOption {
  id: string;
  name: string;
}

interface ReportsManagerProps {
  user: AdminSessionPayload;
  initialData: InventoryReportsData;
  initialBusinessData: BusinessReportsData;
  categories: FilterOption[];
  products: Array<{ id: string; name: string; sku: string }>;
}

type ReportTab =
  | "summary"
  | "movements"
  | "expiry"
  | "low-stock"
  | "valuation"
  | "suppliers";

const REPORT_TABS: Array<{ id: ReportTab; label: string }> = [
  { id: "summary", label: "Stock Summary" },
  { id: "movements", label: "Stock Movements" },
  { id: "expiry", label: "Expiry Report" },
  { id: "low-stock", label: "Low-Stock Report" },
  { id: "valuation", label: "Inventory Valuation" },
  { id: "suppliers", label: "Supplier Report" },
];

function csvEscape(val: unknown): string {
  const s = val === null || val === undefined ? "" : String(val);
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function downloadCsv(filename: string, headers: string[], rows: unknown[][]) {
  const lines = [
    headers.map(csvEscape).join(","),
    ...rows.map((r) => r.map(csvEscape).join(",")),
  ];
  const blob = new Blob([lines.join("\r\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-LK", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function ReportsManager({
  user,
  initialData,
  initialBusinessData,
  categories,
  products,
}: ReportsManagerProps) {
  const [section, setSection] = useState<"business" | "inventory">("business");
  const [data, setData] = useState<InventoryReportsData>(initialData);
  const [tab, setTab] = useState<ReportTab>("summary");

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [productId, setProductId] = useState("");
  const [movementType, setMovementType] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchReports = useCallback(
    async (overrides?: {
      from?: string;
      to?: string;
      categoryId?: string;
      productId?: string;
      movementType?: string;
    }) => {
      setLoading(true);
      setError(null);
      try {
        const f = overrides?.from ?? from;
        const t = overrides?.to ?? to;
        const c = overrides?.categoryId ?? categoryId;
        const p = overrides?.productId ?? productId;
        const m = overrides?.movementType ?? movementType;

        const params = new URLSearchParams();
        if (f) params.set("from", f);
        if (t) params.set("to", t);
        if (c) params.set("categoryId", c);
        if (p) params.set("productId", p);
        if (m) params.set("movementType", m);

        const res = await fetch(`/api/admin/reports?${params.toString()}`);
        const json = await res.json();
        if (!res.ok) {
          setError(json?.error || "Failed to load reports.");
        } else {
          setData(json);
        }
      } catch {
        setError("Network error while loading reports.");
      } finally {
        setLoading(false);
      }
    },
    [from, to, categoryId, productId, movementType]
  );

  const handleReset = () => {
    setFrom("");
    setTo("");
    setCategoryId("");
    setProductId("");
    setMovementType("");
    fetchReports({
      from: "",
      to: "",
      categoryId: "",
      productId: "",
      movementType: "",
    });
  };

  const handleExportCsv = () => {
    const dateStamp = new Date().toISOString().slice(0, 10);
    if (tab === "summary") {
      downloadCsv(
        `dermelle-stock-summary-${dateStamp}.csv`,
        [
          "SKU",
          "Product",
          "Type",
          "Unit",
          "Category",
          "Supplier",
          "Usable Qty",
          "Expired Qty",
          "Quarantined Qty",
          "Damaged Qty",
          "Reorder Level",
        ],
        data.stockSummary.map((r) => [
          r.sku,
          r.name,
          r.type,
          r.unit,
          r.categoryName,
          r.supplierName,
          r.usableQty,
          r.expiredQty,
          r.quarantinedQty,
          r.damagedQty,
          r.reorderLevel,
        ])
      );
    } else if (tab === "movements") {
      downloadCsv(
        `dermelle-stock-movements-${dateStamp}.csv`,
        [
          "Date",
          "Type",
          "SKU",
          "Product",
          "Category",
          "Batch #",
          "Quantity",
          "Reason",
          "Reference",
          "Performed By",
        ],
        data.movements.map((r) => [
          r.createdAt,
          r.type,
          r.productSku,
          r.productName,
          r.categoryName,
          r.batchNumber ?? "",
          r.quantity,
          r.reason ?? "",
          r.reference ?? "",
          r.performedBy,
        ])
      );
    } else if (tab === "expiry") {
      downloadCsv(
        `dermelle-expiry-report-${dateStamp}.csv`,
        [
          "Batch #",
          "SKU",
          "Product",
          "Category",
          "Supplier",
          "Usable Qty",
          "Quarantined Qty",
          "Damaged Qty",
          "Expiry Date",
          "Days Until Expiry",
          "Status",
        ],
        data.expiryBatches.map((r) => [
          r.batchNumber,
          r.productSku,
          r.productName,
          r.categoryName,
          r.supplierName,
          r.usableQty,
          r.quarantinedQty,
          r.damagedQty,
          r.expiresAt ?? "",
          r.daysUntilExpiry ?? "",
          r.status,
        ])
      );
    } else if (tab === "low-stock") {
      downloadCsv(
        `dermelle-low-stock-${dateStamp}.csv`,
        [
          "SKU",
          "Product",
          "Category",
          "Usable Qty",
          "Reorder Level",
          "Shortfall",
          "Supplier",
          "Supplier Contact",
        ],
        data.lowStockProducts.map((r) => [
          r.sku,
          r.name,
          r.categoryName,
          r.usableQty,
          r.reorderLevel,
          r.shortfall,
          r.supplierName,
          r.supplierContact,
        ])
      );
    } else if (tab === "valuation") {
      downloadCsv(
        `dermelle-inventory-valuation-${dateStamp}.csv`,
        [
          "Batch #",
          "SKU",
          "Product",
          "Category",
          "Unit Cost (Rs.)",
          "Usable Qty",
          "Usable Value (Rs.)",
          "Expired Qty",
          "Expired Value (Rs.)",
          "Quarantined Qty",
          "Quarantined Value (Rs.)",
          "Damaged Qty",
          "Damaged Value (Rs.)",
        ],
        data.valuationRows.map((r) => [
          r.batchNumber,
          r.productSku,
          r.productName,
          r.categoryName,
          r.unitCost,
          r.usableQty,
          r.usableValue,
          r.expiredQty,
          r.expiredValue,
          r.quarantinedQty,
          r.quarantinedValue,
          r.damagedQty,
          r.damagedValue,
        ])
      );
    } else {
      downloadCsv(
        `dermelle-supplier-report-${dateStamp}.csv`,
        [
          "Supplier",
          "Contact Name",
          "Phone",
          "Email",
          "Products",
          "Batches",
          "Usable Qty",
          "Quarantined Qty",
          "Damaged Qty",
          "Usable Value (Rs.)",
        ],
        data.suppliers.map((r) => [
          r.name,
          r.contactName ?? "",
          r.phone ?? "",
          r.email ?? "",
          r.productCount,
          r.batchCount,
          r.usableQty,
          r.quarantinedQty,
          r.damagedQty,
          r.usableValue,
        ])
      );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <div className="print:hidden">
        <AdminTopBar user={user} />
      </div>

      <main className="flex-1 py-10 lg:py-14">
        <div className="mx-auto max-w-[1520px] px-6 lg:px-10">
          {/* Top-Level Report Mode Switcher */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-border-warm pb-5 print:hidden">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSection("business")}
                className={`cursor-pointer rounded-full px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors ${
                  section === "business"
                    ? "bg-deep-brown text-cream"
                    : "border border-border-warm bg-white text-charcoal hover:bg-beige"
                }`}
              >
                Clinic Business Reports
              </button>
              <button
                type="button"
                onClick={() => setSection("inventory")}
                className={`cursor-pointer rounded-full px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors ${
                  section === "inventory"
                    ? "bg-deep-brown text-cream"
                    : "border border-border-warm bg-white text-charcoal hover:bg-beige"
                }`}
              >
                Inventory Reports
              </button>
            </div>
          </div>

          {section === "business" ? (
            <div className="space-y-6">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-taupe-dark">
                  Clinic Operations · Financial &amp; Performance Analytics
                </p>
                <h1 className="mt-1 font-serif text-3xl font-light text-charcoal sm:text-4xl">
                  Business Reports
                </h1>
              </div>
              <BusinessReportsPanel initialData={initialBusinessData} />
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-taupe-dark">
                Inventory · Analytics &amp; Exports
              </p>
              <h1 className="mt-1 font-serif text-3xl font-light text-charcoal sm:text-4xl">
                Inventory Reports
              </h1>
              <p className="mt-1 text-xs text-muted-ink">
                Generated {formatDate(data.generatedAt)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 print:hidden">
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border-warm bg-white px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-charcoal hover:bg-beige"
              >
                <Download className="h-3.5 w-3.5" strokeWidth={1.25} />
                Export CSV
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-deep-brown px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-cream hover:bg-taupe-dark"
              >
                <Printer className="h-3.5 w-3.5" strokeWidth={1.25} />
                Print Report
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="mb-6 grid grid-cols-1 gap-3 rounded-2xl border border-border-warm bg-white p-4 sm:grid-cols-2 lg:grid-cols-6 print:hidden">
            <div>
              <label className="mb-1 block text-[10px] font-medium uppercase tracking-[0.12em] text-muted-ink">
                From Date
              </label>
              <input
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="w-full rounded-xl border border-border-warm bg-cream px-3 py-2 text-xs text-charcoal"
              />
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-medium uppercase tracking-[0.12em] text-muted-ink">
                To Date
              </label>
              <input
                type="date"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="w-full rounded-xl border border-border-warm bg-cream px-3 py-2 text-xs text-charcoal"
              />
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-medium uppercase tracking-[0.12em] text-muted-ink">
                Category
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-xl border border-border-warm bg-cream px-3 py-2 text-xs text-charcoal"
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-medium uppercase tracking-[0.12em] text-muted-ink">
                Product
              </label>
              <select
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                className="w-full rounded-xl border border-border-warm bg-cream px-3 py-2 text-xs text-charcoal"
              >
                <option value="">All Products</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.sku})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-medium uppercase tracking-[0.12em] text-muted-ink">
                Movement Type
              </label>
              <select
                value={movementType}
                onChange={(e) => setMovementType(e.target.value)}
                className="w-full rounded-xl border border-border-warm bg-cream px-3 py-2 text-xs text-charcoal"
              >
                <option value="">All Movements</option>
                <option value="STOCK_IN">Stock In</option>
                <option value="STOCK_OUT">Stock Out</option>
                <option value="ADJUSTMENT">Adjustment</option>
                <option value="RETURN">Return</option>
                <option value="EXPIRED">Expired Write-off</option>
              </select>
            </div>

            <div className="flex items-end gap-2">
              <button
                type="button"
                disabled={loading}
                onClick={() => fetchReports()}
                className="w-full cursor-pointer rounded-xl bg-deep-brown px-4 py-2 text-[11px] font-medium uppercase tracking-[0.12em] text-cream hover:bg-taupe-dark disabled:opacity-50"
              >
                {loading ? "Loading..." : "Apply"}
              </button>
              <button
                type="button"
                onClick={handleReset}
                title="Reset filters"
                className="cursor-pointer rounded-xl border border-border-warm bg-beige/60 p-2 text-charcoal hover:bg-sand"
              >
                <RotateCcw className="h-4 w-4" strokeWidth={1.25} />
              </button>
            </div>
          </div>

          {/* Report Tabs */}
          <div className="mb-6 inline-flex flex-wrap gap-1.5 rounded-2xl border border-border-warm bg-beige/70 p-1.5 sm:rounded-full print:hidden">
            {REPORT_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`cursor-pointer rounded-full px-4 py-2 text-[11px] font-medium uppercase tracking-[0.12em] transition-colors ${
                  tab === t.id
                    ? "bg-deep-brown text-cream"
                    : "text-muted-ink hover:text-charcoal"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {error && (
            <div className="mb-6 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800">
              {error}
            </div>
          )}

          {/* Tab Summary Strip */}
          {tab === "summary" && (
            <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-2xl border border-border-warm bg-white p-4">
                <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                  Usable Stock
                </p>
                <p className="mt-1 font-serif text-3xl text-charcoal">
                  {data.stockTotals.usableQty}
                </p>
              </div>
              <div className="rounded-2xl border border-border-warm bg-white p-4">
                <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                  Expired Stock
                </p>
                <p className="mt-1 font-serif text-3xl text-red-700">
                  {data.stockTotals.expiredQty}
                </p>
              </div>
              <div className="rounded-2xl border border-border-warm bg-white p-4">
                <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                  Quarantined Stock
                </p>
                <p className="mt-1 font-serif text-3xl text-amber-800">
                  {data.stockTotals.quarantinedQty}
                </p>
              </div>
              <div className="rounded-2xl border border-border-warm bg-white p-4">
                <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                  Damaged Stock
                </p>
                <p className="mt-1 font-serif text-3xl text-rose-800">
                  {data.stockTotals.damagedQty}
                </p>
              </div>
            </div>
          )}

          {tab === "movements" && (
            <div className="mb-6 space-y-3">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
                {(
                  [
                    ["Stock In", data.movementBreakdown.STOCK_IN],
                    ["Stock Out", data.movementBreakdown.STOCK_OUT],
                    ["Adjustments", data.movementBreakdown.ADJUSTMENT],
                    ["Returns", data.movementBreakdown.RETURN],
                    ["Expired Write-Off", data.movementBreakdown.EXPIRED],
                  ] as const
                ).map(([label, qty]) => (
                  <div
                    key={label}
                    className="rounded-2xl border border-border-warm bg-white p-4"
                  >
                    <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                      {label}
                    </p>
                    <p className="mt-1 font-serif text-3xl text-charcoal">
                      {qty}
                    </p>
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted-ink">
                Note: Stock Out units reflect physical inventory issued (not
                actual sales revenue). Breakdown by reason:{" "}
                {Object.entries(data.movementBreakdown.stockOutByReason).length >
                0
                  ? Object.entries(data.movementBreakdown.stockOutByReason)
                      .map(([k, v]) => `${k}: ${v}`)
                      .join(" · ")
                  : "No stock-out movements in range"}
                .
              </p>
            </div>
          )}

          {tab === "valuation" && (
            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-border-warm bg-white p-4">
                <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                  Usable Inventory Value
                </p>
                <p className="mt-1 font-serif text-2xl text-charcoal">
                  {formatLkr(data.valuationTotals.usableValue)}
                </p>
              </div>
              <div className="rounded-2xl border border-border-warm bg-white p-4">
                <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                  Expired Cost Value
                </p>
                <p className="mt-1 font-serif text-2xl text-red-700">
                  {formatLkr(data.valuationTotals.expiredValue)}
                </p>
              </div>
              <div className="rounded-2xl border border-border-warm bg-white p-4">
                <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                  Quarantined Cost Value
                </p>
                <p className="mt-1 font-serif text-2xl text-amber-800">
                  {formatLkr(data.valuationTotals.quarantinedValue)}
                </p>
              </div>
              <div className="rounded-2xl border border-border-warm bg-white p-4">
                <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                  Damaged Cost Value
                </p>
                <p className="mt-1 font-serif text-2xl text-rose-800">
                  {formatLkr(data.valuationTotals.damagedValue)}
                </p>
              </div>
            </div>
          )}

          {/* Active Report Table */}
          <div className="overflow-hidden rounded-2xl border border-border-warm bg-white">
            <div className="overflow-x-auto">
              {tab === "summary" && (
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-border-warm bg-beige/60 text-[10px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                      <th className="px-5 py-3.5">SKU</th>
                      <th className="px-5 py-3.5">Product</th>
                      <th className="px-5 py-3.5">Category</th>
                      <th className="px-5 py-3.5">Supplier</th>
                      <th className="px-5 py-3.5 text-right">Usable</th>
                      <th className="px-5 py-3.5 text-right">Expired</th>
                      <th className="px-5 py-3.5 text-right">Quarantined</th>
                      <th className="px-5 py-3.5 text-right">Damaged</th>
                      <th className="px-5 py-3.5 text-right">Reorder</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-warm">
                    {data.stockSummary.length === 0 ? (
                      <tr>
                        <td
                          colSpan={9}
                          className="px-5 py-12 text-center text-muted-ink"
                        >
                          No products found for these filters.
                        </td>
                      </tr>
                    ) : (
                      data.stockSummary.map((r) => (
                        <tr key={r.productId} className="hover:bg-cream/60">
                          <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs">
                            {r.sku}
                          </td>
                          <td className="px-5 py-3.5 font-medium text-charcoal">
                            {r.name}{" "}
                            <span className="text-xs font-normal text-muted-ink">
                              ({r.unit})
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-xs">
                            {r.categoryName}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-xs text-muted-ink">
                            {r.supplierName}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-right font-medium text-charcoal">
                            {r.usableQty}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-right text-xs text-red-700">
                            {r.expiredQty}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-right text-xs text-amber-800">
                            {r.quarantinedQty}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-right text-xs text-rose-800">
                            {r.damagedQty}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-right text-xs text-muted-ink">
                            {r.reorderLevel}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              )}

              {tab === "movements" && (
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-border-warm bg-beige/60 text-[10px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                      <th className="px-5 py-3.5">Date</th>
                      <th className="px-5 py-3.5">Type</th>
                      <th className="px-5 py-3.5">Product</th>
                      <th className="px-5 py-3.5">Batch #</th>
                      <th className="px-5 py-3.5 text-right">Qty</th>
                      <th className="px-5 py-3.5">Reason &amp; Reference</th>
                      <th className="px-5 py-3.5">User</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-warm">
                    {data.movements.length === 0 ? (
                      <tr>
                        <td
                          colSpan={7}
                          className="px-5 py-12 text-center text-muted-ink"
                        >
                          No stock movements found for these filters.
                        </td>
                      </tr>
                    ) : (
                      data.movements.map((m) => (
                        <tr key={m.id} className="hover:bg-cream/60">
                          <td className="whitespace-nowrap px-5 py-3.5 text-xs text-muted-ink">
                            {formatDate(m.createdAt)}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-xs font-medium text-charcoal">
                            {m.type}
                          </td>
                          <td className="px-5 py-3.5">
                            <span className="font-medium text-charcoal">
                              {m.productName}
                            </span>{" "}
                            <span className="font-mono text-[11px] text-muted-ink">
                              ({m.productSku})
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs">
                            {m.batchNumber ?? "—"}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-right font-medium">
                            {m.quantity}
                          </td>
                          <td className="px-5 py-3.5 text-xs text-muted-ink">
                            {m.reference ? (
                              <span className="font-medium text-charcoal">
                                {m.reference} ·{" "}
                              </span>
                            ) : null}
                            {m.reason || "—"}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-xs text-muted-ink">
                            {m.performedBy}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              )}

              {tab === "expiry" && (
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-border-warm bg-beige/60 text-[10px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                      <th className="px-5 py-3.5">Batch #</th>
                      <th className="px-5 py-3.5">Product</th>
                      <th className="px-5 py-3.5">Supplier</th>
                      <th className="px-5 py-3.5 text-right">Usable</th>
                      <th className="px-5 py-3.5 text-right">Quarantined</th>
                      <th className="px-5 py-3.5 text-right">Damaged</th>
                      <th className="px-5 py-3.5">Expiry Date</th>
                      <th className="px-5 py-3.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-warm">
                    {data.expiryBatches.length === 0 ? (
                      <tr>
                        <td
                          colSpan={8}
                          className="px-5 py-12 text-center text-muted-ink"
                        >
                          No batches with remaining, quarantined, or damaged
                          stock.
                        </td>
                      </tr>
                    ) : (
                      data.expiryBatches.map((b) => (
                        <tr key={b.batchId} className="hover:bg-cream/60">
                          <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs">
                            {b.batchNumber}
                          </td>
                          <td className="px-5 py-3.5">
                            <span className="font-medium text-charcoal">
                              {b.productName}
                            </span>{" "}
                            <span className="font-mono text-[11px] text-muted-ink">
                              ({b.productSku})
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-xs text-muted-ink">
                            {b.supplierName}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-right font-medium">
                            {b.usableQty}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-right text-xs text-amber-800">
                            {b.quarantinedQty}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-right text-xs text-rose-800">
                            {b.damagedQty}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-xs">
                            {formatDate(b.expiresAt)}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-xs font-medium">
                            {b.status}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              )}

              {tab === "low-stock" && (
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-border-warm bg-beige/60 text-[10px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                      <th className="px-5 py-3.5">SKU</th>
                      <th className="px-5 py-3.5">Product</th>
                      <th className="px-5 py-3.5">Category</th>
                      <th className="px-5 py-3.5 text-right">Usable</th>
                      <th className="px-5 py-3.5 text-right">Reorder</th>
                      <th className="px-5 py-3.5 text-right">Shortfall</th>
                      <th className="px-5 py-3.5">Supplier</th>
                      <th className="px-5 py-3.5">Contact</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-warm">
                    {data.lowStockProducts.length === 0 ? (
                      <tr>
                        <td
                          colSpan={8}
                          className="px-5 py-12 text-center text-muted-ink"
                        >
                          No low-stock products for these filters.
                        </td>
                      </tr>
                    ) : (
                      data.lowStockProducts.map((p) => (
                        <tr key={p.productId} className="hover:bg-cream/60">
                          <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs">
                            {p.sku}
                          </td>
                          <td className="px-5 py-3.5 font-medium text-charcoal">
                            {p.name}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-xs">
                            {p.categoryName}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-right font-medium text-red-700">
                            {p.usableQty}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-right text-xs">
                            {p.reorderLevel}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-right text-xs font-medium text-amber-900">
                            {p.shortfall}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-xs">
                            {p.supplierName}
                          </td>
                          <td className="px-5 py-3.5 text-xs text-muted-ink">
                            {p.supplierContact}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              )}

              {tab === "valuation" && (
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-border-warm bg-beige/60 text-[10px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                      <th className="px-5 py-3.5">Batch #</th>
                      <th className="px-5 py-3.5">Product</th>
                      <th className="px-5 py-3.5 text-right">Unit Cost</th>
                      <th className="px-5 py-3.5 text-right">Usable Qty</th>
                      <th className="px-5 py-3.5 text-right">Usable Value</th>
                      <th className="px-5 py-3.5 text-right">Expired Value</th>
                      <th className="px-5 py-3.5 text-right">
                        Quarantined Value
                      </th>
                      <th className="px-5 py-3.5 text-right">Damaged Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-warm">
                    {data.valuationRows.length === 0 ? (
                      <tr>
                        <td
                          colSpan={8}
                          className="px-5 py-12 text-center text-muted-ink"
                        >
                          No batch stock available to value.
                        </td>
                      </tr>
                    ) : (
                      data.valuationRows.map((v) => (
                        <tr key={v.batchId} className="hover:bg-cream/60">
                          <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs">
                            {v.batchNumber}
                          </td>
                          <td className="px-5 py-3.5">
                            <span className="font-medium text-charcoal">
                              {v.productName}
                            </span>{" "}
                            <span className="font-mono text-[11px] text-muted-ink">
                              ({v.productSku})
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-right text-xs">
                            {formatLkr(v.unitCost)}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-right text-xs">
                            {v.usableQty}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-right font-medium text-charcoal">
                            {formatLkr(v.usableValue)}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-right text-xs text-red-700">
                            {formatLkr(v.expiredValue)}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-right text-xs text-amber-800">
                            {formatLkr(v.quarantinedValue)}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-right text-xs text-rose-800">
                            {formatLkr(v.damagedValue)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              )}

              {tab === "suppliers" && (
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-border-warm bg-beige/60 text-[10px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                      <th className="px-5 py-3.5">Supplier</th>
                      <th className="px-5 py-3.5">Contact</th>
                      <th className="px-5 py-3.5 text-right">Products</th>
                      <th className="px-5 py-3.5 text-right">Batches</th>
                      <th className="px-5 py-3.5 text-right">Usable Qty</th>
                      <th className="px-5 py-3.5 text-right">Quarantined</th>
                      <th className="px-5 py-3.5 text-right">Damaged</th>
                      <th className="px-5 py-3.5 text-right">Usable Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-warm">
                    {data.suppliers.length === 0 ? (
                      <tr>
                        <td
                          colSpan={8}
                          className="px-5 py-12 text-center text-muted-ink"
                        >
                          No suppliers found.
                        </td>
                      </tr>
                    ) : (
                      data.suppliers.map((s) => (
                        <tr key={s.supplierId} className="hover:bg-cream/60">
                          <td className="px-5 py-3.5 font-medium text-charcoal">
                            {s.name}
                          </td>
                          <td className="px-5 py-3.5 text-xs text-muted-ink">
                            {[s.contactName, s.phone, s.email]
                              .filter(Boolean)
                              .join(" · ") || "—"}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-right text-xs">
                            {s.productCount}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-right text-xs">
                            {s.batchCount}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-right font-medium text-charcoal">
                            {s.usableQty}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-right text-xs text-amber-800">
                            {s.quarantinedQty}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-right text-xs text-rose-800">
                            {s.damagedQty}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-right font-medium text-charcoal">
                            {formatLkr(s.usableValue)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              )}
            </div>
          </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
