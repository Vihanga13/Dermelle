"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Clock,
  PackageX,
  ShieldAlert,
  ArrowRight,
} from "lucide-react";
import type { AdminSessionPayload } from "@/lib/admin/token";
import type {
  AlertBatchItem,
  InventoryAlertsData,
} from "@/lib/admin/inventory-alerts";
import { AdminTopBar } from "./AdminTopBar";

interface AlertsManagerProps {
  user: AdminSessionPayload;
  data: InventoryAlertsData;
}

type ExpiryTab = "expired" | "7d" | "30d" | "60d" | "hold";

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-LK", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function AlertsManager({ user, data }: AlertsManagerProps) {
  const [expiryTab, setExpiryTab] = useState<ExpiryTab>("expired");
  const { summary, expiry, lowStock } = data;

  const activeBatches: AlertBatchItem[] =
    expiryTab === "expired"
      ? expiry.expired
      : expiryTab === "7d"
      ? expiry.within7Days
      : expiryTab === "30d"
      ? [...expiry.within7Days, ...expiry.within30Days]
      : expiryTab === "60d"
      ? [...expiry.within7Days, ...expiry.within30Days, ...expiry.within60Days]
      : expiry.quarantinedOrDamaged;

  const tabs: Array<{ id: ExpiryTab; label: string; count: number }> = [
    { id: "expired", label: "Expired", count: summary.expiredBatchesCount },
    { id: "7d", label: "≤ 7 Days", count: summary.expiring7Count },
    { id: "30d", label: "≤ 30 Days", count: summary.expiring30Count },
    { id: "60d", label: "≤ 60 Days", count: summary.expiring60Count },
    {
      id: "hold",
      label: "Quarantined / Damaged",
      count: expiry.quarantinedOrDamaged.length,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <AdminTopBar user={user} />

      <main className="flex-1 py-10 lg:py-14">
        <div className="mx-auto max-w-[1520px] px-6 lg:px-10">
          {/* Header */}
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-taupe-dark">
                Inventory · Monitoring &amp; Reorder
              </p>
              <h1 className="mt-1 font-serif text-3xl font-light text-charcoal sm:text-4xl">
                Expiry &amp; Low-Stock Alerts
              </h1>
            </div>
            <Link
              href="/admin/stock"
              className="inline-flex items-center gap-2 self-start rounded-full bg-deep-brown px-6 py-3 text-[11px] font-medium uppercase tracking-[0.14em] text-cream transition-colors hover:bg-taupe-dark sm:self-auto"
            >
              Open Stock Operations
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.25} />
            </Link>
          </div>

          {/* Summary KPI Cards */}
          <div className="mb-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-border-warm bg-white p-6">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                  Expired Batches
                </span>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-red-50 text-red-700">
                  <PackageX className="h-4 w-4" strokeWidth={1.25} />
                </span>
              </div>
              <p className="mt-3 font-serif text-4xl font-light text-charcoal">
                {summary.expiredBatchesCount}
              </p>
            </div>

            <div className="rounded-2xl border border-border-warm bg-white p-6">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                  Near-Expiry (≤ 30d)
                </span>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-50 text-amber-800">
                  <Clock className="h-4 w-4" strokeWidth={1.25} />
                </span>
              </div>
              <p className="mt-3 font-serif text-4xl font-light text-charcoal">
                {summary.nearExpiryCount}
              </p>
            </div>

            <div className="rounded-2xl border border-border-warm bg-white p-6">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                  Low-Stock Products
                </span>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-50 text-amber-900">
                  <AlertTriangle className="h-4 w-4" strokeWidth={1.25} />
                </span>
              </div>
              <p className="mt-3 font-serif text-4xl font-light text-charcoal">
                {summary.lowStockCount}
              </p>
            </div>

            <div className="rounded-2xl border border-border-warm bg-white p-6">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                  Quarantined Stock
                </span>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-beige text-taupe-dark">
                  <ShieldAlert className="h-4 w-4" strokeWidth={1.25} />
                </span>
              </div>
              <p className="mt-3 font-serif text-4xl font-light text-charcoal">
                {summary.totalQuarantinedQty}
              </p>
              <p className="mt-1 text-xs text-muted-ink">
                Damaged: {summary.totalDamagedQty}
              </p>
            </div>
          </div>

          {/* Section 1: Expiry & Quarantine Monitoring */}
          <section className="mb-12">
            <div className="mb-4 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <h2 className="font-serif text-2xl font-light text-charcoal">
                Expiry &amp; Hold Monitoring
              </h2>

              <div className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-border-warm bg-beige/70 p-1 sm:rounded-full">
                {tabs.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setExpiryTab(t.id)}
                    className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] transition-colors ${
                      expiryTab === t.id
                        ? "bg-deep-brown text-cream"
                        : "text-muted-ink hover:text-charcoal"
                    }`}
                  >
                    {t.label} · {t.count}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-border-warm bg-white">
              <div className="overflow-x-auto">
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
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-warm">
                    {activeBatches.length === 0 ? (
                      <tr>
                        <td
                          colSpan={7}
                          className="px-5 py-12 text-center text-muted-ink"
                        >
                          No batches in this alert window.
                        </td>
                      </tr>
                    ) : (
                      activeBatches.map((b) => {
                        const isExpired =
                          b.daysUntilExpiry !== null && b.daysUntilExpiry < 0;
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
                              {b.remainingQty}
                            </td>
                            <td className="whitespace-nowrap px-5 py-4 text-right text-xs">
                              {b.quarantinedQty > 0 ? (
                                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-medium text-amber-900">
                                  {b.quarantinedQty}
                                </span>
                              ) : (
                                <span className="text-muted-ink">0</span>
                              )}
                            </td>
                            <td className="whitespace-nowrap px-5 py-4 text-right text-xs">
                              {b.damagedQty > 0 ? (
                                <span className="rounded-full bg-rose-100 px-2.5 py-0.5 font-medium text-rose-800">
                                  {b.damagedQty}
                                </span>
                              ) : (
                                <span className="text-muted-ink">0</span>
                              )}
                            </td>
                            <td className="whitespace-nowrap px-5 py-4 text-xs">
                              {b.expiresAt ? (
                                <span
                                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                                    isExpired
                                      ? "bg-red-100 text-red-800"
                                      : "bg-amber-50 text-amber-900"
                                  }`}
                                >
                                  {formatDate(b.expiresAt)}
                                  {b.daysUntilExpiry !== null
                                    ? isExpired
                                      ? ` (${Math.abs(b.daysUntilExpiry)}d ago)`
                                      : ` (${b.daysUntilExpiry}d left)`
                                    : ""}
                                </span>
                              ) : (
                                <span className="text-muted-ink">—</span>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* Section 2: Low-Stock Monitoring */}
          <section>
            <div className="mb-4">
              <h2 className="font-serif text-2xl font-light text-charcoal">
                Low-Stock &amp; Reorder Suggestions
              </h2>
              <p className="mt-1 text-xs text-muted-ink">
                Compares usable stock only against each product&apos;s reorder
                level (excludes expired, quarantined, and damaged quantities).
              </p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-border-warm bg-white">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-border-warm bg-beige/60 text-[10px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                      <th className="px-5 py-3.5">Product</th>
                      <th className="px-5 py-3.5">Category</th>
                      <th className="px-5 py-3.5 text-right">Usable Stock</th>
                      <th className="px-5 py-3.5 text-right">Reorder Level</th>
                      <th className="px-5 py-3.5 text-right">Shortfall</th>
                      <th className="px-5 py-3.5">Excluded (Exp / Q / D)</th>
                      <th className="px-5 py-3.5">Supplier Contact</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-warm">
                    {lowStock.length === 0 ? (
                      <tr>
                        <td
                          colSpan={7}
                          className="px-5 py-12 text-center text-muted-ink"
                        >
                          All active products are above their reorder levels.
                        </td>
                      </tr>
                    ) : (
                      lowStock.map((p) => (
                        <tr
                          key={p.id}
                          className="transition-colors hover:bg-cream/60"
                        >
                          <td className="px-5 py-4">
                            <p className="font-medium text-charcoal">
                              {p.name}
                            </p>
                            <p className="font-mono text-[11px] text-muted-ink">
                              {p.sku} · {p.unit}
                            </p>
                          </td>
                          <td className="whitespace-nowrap px-5 py-4 text-xs text-charcoal">
                            {p.category.name}
                          </td>
                          <td className="whitespace-nowrap px-5 py-4 text-right font-medium text-red-700">
                            {p.usableQty}
                          </td>
                          <td className="whitespace-nowrap px-5 py-4 text-right text-xs text-charcoal">
                            {p.reorderLevel}
                          </td>
                          <td className="whitespace-nowrap px-5 py-4 text-right text-xs font-medium text-amber-900">
                            {p.shortfall > 0 ? `+${p.shortfall}` : "At limit"}
                          </td>
                          <td className="whitespace-nowrap px-5 py-4 text-xs text-muted-ink">
                            {p.expiredQty} / {p.quarantinedQty} / {p.damagedQty}
                          </td>
                          <td className="px-5 py-4 text-xs">
                            {p.supplier ? (
                              <div>
                                <p className="font-medium text-charcoal">
                                  {p.supplier.name}
                                </p>
                                <p className="text-muted-ink">
                                  {[
                                    p.supplier.contactName,
                                    p.supplier.phone,
                                    p.supplier.email,
                                  ]
                                    .filter(Boolean)
                                    .join(" · ") || "No contact info"}
                                </p>
                              </div>
                            ) : (
                              <span className="text-muted-ink">
                                No supplier assigned
                              </span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
