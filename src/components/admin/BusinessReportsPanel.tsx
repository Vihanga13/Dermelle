"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Printer } from "lucide-react";
import type {
  BusinessReportPeriod,
  BusinessReportsData,
} from "@/lib/admin/business-reports";
import { formatLkr } from "@/lib/admin/product-utils";
import { PAYMENT_METHOD_LABELS, formatInvoiceNumber } from "@/lib/admin/payments";

interface BusinessReportsPanelProps {
  initialData: BusinessReportsData;
}

export function BusinessReportsPanel({
  initialData,
}: BusinessReportsPanelProps) {
  const [data, setData] = useState<BusinessReportsData>(initialData);
  const [period, setPeriod] = useState<BusinessReportPeriod>(initialData.period);
  const [anchorDate, setAnchorDate] = useState(initialData.anchorDate);
  const [loading, setLoading] = useState(false);

  const fetchReport = async (
    nextPeriod: BusinessReportPeriod,
    nextDate: string
  ) => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/admin/business-reports?period=${nextPeriod}&date=${encodeURIComponent(nextDate)}`
      );
      if (res.ok) {
        const next: BusinessReportsData = await res.json();
        setData(next);
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePeriodChange = (nextPeriod: BusinessReportPeriod) => {
    setPeriod(nextPeriod);
    fetchReport(nextPeriod, anchorDate);
  };

  const handleDateChange = (nextDate: string) => {
    setAnchorDate(nextDate);
    fetchReport(period, nextDate);
  };

  const totalAppointmentsInPeriod = data.appointmentBreakdown.reduce(
    (s, a) => s + a.count,
    0
  );

  return (
    <div className="space-y-8">
      {/* Controls */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border-warm bg-white p-4 sm:flex-row sm:items-center print:hidden">
        <div className="flex flex-wrap items-center gap-2">
          {(["day", "week", "month"] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => handlePeriodChange(p)}
              className={`cursor-pointer rounded-full px-4 py-2 text-[11px] font-medium uppercase tracking-[0.13em] transition-colors ${
                period === p
                  ? "bg-deep-brown text-cream"
                  : "bg-cream text-muted-ink hover:text-charcoal"
              }`}
            >
              {p === "day" ? "Daily" : p === "week" ? "Weekly (7d)" : "Monthly"}
            </button>
          ))}
          <span className="ml-2 text-xs text-muted-ink">
            Range: <strong className="text-charcoal">{data.rangeLabel}</strong>
          </span>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="date"
            value={anchorDate}
            onChange={(e) => handleDateChange(e.target.value)}
            className="rounded-full border border-border-warm bg-cream px-3.5 py-1.5 text-xs text-charcoal focus:border-taupe focus:outline-none"
          />
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border-warm bg-cream px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-charcoal hover:border-taupe"
          >
            <Printer className="h-3.5 w-3.5" strokeWidth={1.5} />
            Print
          </button>
        </div>
      </div>

      {/* Separated Accounting Figures */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-taupe-dark">
            Financial Separation ({data.rangeLabel})
          </p>
          {loading && (
            <span className="text-xs text-muted-ink">Refreshing...</span>
          )}
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-border-warm bg-white p-5">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink">
              Revenue Earned
            </p>
            <p className="mt-2 font-serif text-2xl text-charcoal">
              {formatLkr(data.accounting.revenueEarned)}
            </p>
            <p className="mt-1 text-xs text-muted-ink">
              Value of {data.accounting.completedSessionsCount} treatment(s)
              performed
            </p>
          </div>

          <div className="rounded-2xl border border-border-warm bg-white p-5">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink">
              Payments Collected
            </p>
            <p className="mt-2 font-serif text-2xl text-emerald-700">
              {formatLkr(data.accounting.paymentsCollected)}
            </p>
            <p className="mt-1 text-xs text-muted-ink">
              Actual cash/card/bank received ({data.accounting.paymentReceiptsCount}{" "}
              receipts)
            </p>
          </div>

          <div className="rounded-2xl border border-border-warm bg-white p-5">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink">
              Outstanding Balance
            </p>
            <p className="mt-2 font-serif text-2xl text-deep-brown">
              {formatLkr(data.accounting.outstandingBalance)}
            </p>
            <p className="mt-1 text-xs text-muted-ink">
              Amount still owed across {data.accounting.unsettledSessionsCount}{" "}
              invoice(s)
            </p>
          </div>

          <div className="rounded-2xl border border-border-warm bg-white p-5">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink">
              Inventory Consumption Cost
            </p>
            <p className="mt-2 font-serif text-2xl text-charcoal">
              {formatLkr(data.accounting.inventoryConsumptionCost)}
            </p>
            <p className="mt-1 text-xs text-muted-ink">
              Cost of {data.accounting.consumedUnits} unit(s) used in treatments
            </p>
          </div>
        </div>
      </section>

      {/* Payment Methods & Appointment Statuses & Customers */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-border-warm bg-white p-6">
          <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
            Payment Method Breakdown
          </p>
          <div className="space-y-3 text-xs">
            {data.paymentMethodBreakdown.map((m) => (
              <div
                key={m.method}
                className="flex items-center justify-between border-b border-border-warm/60 pb-2 last:border-0 last:pb-0"
              >
                <div>
                  <p className="font-medium text-charcoal">
                    {PAYMENT_METHOD_LABELS[m.method]}
                  </p>
                  <p className="text-muted-ink">{m.count} payment(s)</p>
                </div>
                <span className="font-medium text-charcoal">
                  {formatLkr(m.amount)}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-border-warm bg-white p-6">
          <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
            Appointment Breakdown ({totalAppointmentsInPeriod})
          </p>
          <div className="space-y-3 text-xs">
            {data.appointmentBreakdown.map((a) => (
              <div
                key={a.status}
                className="flex items-center justify-between border-b border-border-warm/60 pb-2 last:border-0 last:pb-0"
              >
                <span className="font-medium text-charcoal">{a.status}</span>
                <span className="rounded-full bg-beige px-2.5 py-0.5 font-medium text-charcoal">
                  {a.count}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-border-warm bg-white p-6">
          <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
            Customer Growth &amp; Retention
          </p>
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-border-warm/60 pb-2">
              <span className="text-muted-ink">Total Active Customers</span>
              <span className="font-serif text-xl text-charcoal">
                {data.customers.totalActive}
              </span>
            </div>
            <div className="flex items-center justify-between border-b border-border-warm/60 pb-2">
              <span className="text-muted-ink">New Customers ({data.rangeLabel})</span>
              <span className="font-serif text-xl text-emerald-700">
                +{data.customers.newInPeriod}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-ink">Returning Customers (2+ visits)</span>
              <span className="font-serif text-xl text-charcoal">
                {data.customers.returningCount}
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* Treatment Popularity */}
      <section className="rounded-2xl border border-border-warm bg-white p-6">
        <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
          Treatment Popularity &amp; Revenue Earned
        </p>
        {data.treatmentPopularity.length === 0 ? (
          <p className="text-xs text-muted-ink">
            No completed treatments in this period.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border-warm text-[10px] uppercase tracking-[0.12em] text-muted-ink">
                <tr>
                  <th className="pb-2.5">Treatment</th>
                  <th className="pb-2.5">Category</th>
                  <th className="pb-2.5 text-right">Sessions</th>
                  <th className="pb-2.5 text-right">Revenue Earned</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-warm/60">
                {data.treatmentPopularity.map((t) => (
                  <tr key={t.treatmentId}>
                    <td className="py-3 font-medium text-charcoal">{t.name}</td>
                    <td className="py-3 text-muted-ink">{t.category}</td>
                    <td className="py-3 text-right font-medium text-charcoal">
                      {t.sessionsCount}
                    </td>
                    <td className="py-3 text-right font-medium text-charcoal">
                      {formatLkr(t.revenueEarned)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Outstanding Balances & Inventory Consumption */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-border-warm bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
              Outstanding Payment Balances
            </p>
            <Link
              href="/admin/payments"
              className="text-[10px] font-medium uppercase tracking-[0.12em] text-charcoal hover:underline print:hidden"
            >
              Manage Billing →
            </Link>
          </div>
          {data.outstandingInvoices.length === 0 ? (
            <p className="text-xs text-muted-ink">
              All completed treatment invoices are settled.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border-warm text-[10px] uppercase tracking-[0.12em] text-muted-ink">
                  <tr>
                    <th className="pb-2">Invoice</th>
                    <th className="pb-2">Patient</th>
                    <th className="pb-2 text-right">Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-warm/60">
                  {data.outstandingInvoices.slice(0, 10).map((inv) => (
                    <tr key={inv.sessionId}>
                      <td className="py-2.5 font-medium text-charcoal">
                        <Link
                          href={`/admin/invoices/${inv.sessionId}`}
                          className="hover:underline"
                        >
                          {formatInvoiceNumber(inv.sessionId)}
                        </Link>
                      </td>
                      <td className="py-2.5 text-muted-ink">
                        {inv.patientName} · {inv.treatmentName}
                      </td>
                      <td className="py-2.5 text-right font-medium text-deep-brown">
                        {formatLkr(inv.balance)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-border-warm bg-white p-6">
          <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
            Inventory Valuation &amp; Treatment Usage
          </p>
          <div className="mb-4 grid grid-cols-3 gap-3 rounded-xl border border-border-warm bg-cream/60 p-3 text-xs">
            <div>
              <p className="text-[10px] uppercase text-muted-ink">
                Usable Stock
              </p>
              <p className="mt-0.5 font-medium text-charcoal">
                {formatLkr(data.inventorySummary.usableValuation)}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase text-muted-ink">
                Quarantined
              </p>
              <p className="mt-0.5 font-medium text-amber-800">
                {data.inventorySummary.quarantinedQty} units
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase text-muted-ink">Damaged</p>
              <p className="mt-0.5 font-medium text-red-700">
                {data.inventorySummary.damagedQty} units
              </p>
            </div>
          </div>

          {data.inventorySummary.topConsumedProducts.length === 0 ? (
            <p className="text-xs text-muted-ink">
              No treatment consumables deducted in this period.
            </p>
          ) : (
            <div className="space-y-2 text-xs">
              {data.inventorySummary.topConsumedProducts.map((p) => (
                <div
                  key={p.productId}
                  className="flex items-center justify-between border-b border-border-warm/60 pb-2 last:border-0 last:pb-0"
                >
                  <span className="font-medium text-charcoal">
                    {p.name} ({p.quantity} {p.unit})
                  </span>
                  <span className="text-muted-ink">{formatLkr(p.cost)}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
