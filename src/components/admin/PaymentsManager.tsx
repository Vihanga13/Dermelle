"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Banknote,
  Calendar,
  CreditCard,
  FileText,
  Landmark,
  Receipt,
  Search,
  Wallet,
} from "lucide-react";
import { formatLkr } from "@/lib/admin/product-utils";
import {
  PAYMENT_METHOD_LABELS,
  PAYMENT_METHOD_OPTIONS,
  PAYMENT_STATUS_LABELS,
  formatInvoiceNumber,
  getColomboTodayStr,
} from "@/lib/admin/payments";
import {
  RecordPaymentModal,
  type PayableSessionSummary,
} from "./RecordPaymentModal";
import type { PaymentMethod, PaymentStatus } from "@/generated/prisma/client";

interface PaymentSummary {
  dailyTotal: number;
  dailyCount: number;
  monthlyTotal: number;
  monthlyCount: number;
  totalOutstanding: number;
  unpaidCount: number;
  partiallyPaidCount: number;
  byMethod: Record<PaymentMethod, number>;
}

interface SessionRow {
  id: string;
  patientName: string;
  patientPhone: string | null;
  customerId: string | null;
  totalFee: number;
  paidAmount: number;
  balance: number;
  paymentStatus: PaymentStatus;
  completedAt: string;
  treatment: { id: string; name: string; category: string };
  customer: { id: string; fullName: string; phone: string } | null;
  payments: Array<{
    id: string;
    receiptNumber: string;
    amount: number;
    method: PaymentMethod;
    paidAt: string;
  }>;
}

interface PaymentRow {
  id: string;
  receiptNumber: string;
  sessionId: string;
  customerId: string | null;
  amount: number;
  method: PaymentMethod;
  reference: string | null;
  notes: string | null;
  paidAt: string;
  session: {
    id: string;
    patientName: string;
    patientPhone: string | null;
    totalFee: number;
    paymentStatus: PaymentStatus;
    treatment: { id: string; name: string };
  };
  customer: { id: string; fullName: string; phone: string } | null;
  recordedBy: { id: string; name: string } | null;
}

const STATUS_BADGE: Record<PaymentStatus, string> = {
  UNPAID: "bg-red-50 text-red-700 border-red-200",
  PARTIALLY_PAID: "bg-amber-50 text-amber-800 border-amber-200",
  PAID: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

export function PaymentsManager() {
  const today = getColomboTodayStr();
  const [tab, setTab] = useState<"sessions" | "receipts">("sessions");
  const [date, setDate] = useState(today);
  const [month, setMonth] = useState(today.slice(0, 7));
  const [period, setPeriod] = useState<"all" | "day" | "month">("all");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [methodFilter, setMethodFilter] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<PaymentSummary | null>(null);
  const [sessions, setSessions] = useState<SessionRow[]>([]);
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [activeSession, setActiveSession] =
    useState<PayableSessionSummary | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        date,
        month,
        period,
      });
      if (statusFilter !== "ALL") params.set("status", statusFilter);
      if (methodFilter !== "ALL") params.set("method", methodFilter);
      if (search.trim()) params.set("q", search.trim());

      const res = await fetch(`/api/admin/payments?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to load payments");
      }
      setSummary(data.summary);
      setSessions(data.sessions);
      setPayments(data.payments);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load payments data."
      );
    } finally {
      setLoading(false);
    }
  }, [date, month, period, statusFilter, methodFilter, search]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-border-warm pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-taupe-dark">
            Clinic Billing
          </p>
          <h1 className="mt-1 font-serif text-3xl text-charcoal lg:text-4xl">
            Payments &amp; Invoices
          </h1>
          <p className="mt-1.5 text-sm text-muted-ink">
            Record full or partial treatment payments, track outstanding
            balances, and print patient invoices and receipts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-border-warm bg-white px-3 py-2 text-xs">
            <Calendar className="h-3.5 w-3.5 text-taupe-dark" strokeWidth={1.5} />
            <span className="text-muted-ink">Day:</span>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="bg-transparent text-charcoal focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-border-warm bg-white px-3 py-2 text-xs">
            <span className="text-muted-ink">Month:</span>
            <input
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="bg-transparent text-charcoal focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-border-warm bg-white p-5">
          <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
            <span>Daily Collections</span>
            <Wallet className="h-4 w-4" strokeWidth={1.25} />
          </div>
          <p className="mt-2 font-serif text-2xl text-charcoal">
            {formatLkr(summary?.dailyTotal ?? 0)}
          </p>
          <p className="mt-1 text-xs text-muted-ink">
            {summary?.dailyCount ?? 0} receipt(s) on {date}
          </p>
        </div>

        <div className="rounded-2xl border border-border-warm bg-white p-5">
          <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
            <span>Monthly Collections</span>
            <Receipt className="h-4 w-4" strokeWidth={1.25} />
          </div>
          <p className="mt-2 font-serif text-2xl text-charcoal">
            {formatLkr(summary?.monthlyTotal ?? 0)}
          </p>
          <p className="mt-1 text-xs text-muted-ink">
            {summary?.monthlyCount ?? 0} receipt(s) in {month}
          </p>
        </div>

        <div className="rounded-2xl border border-border-warm bg-white p-5">
          <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
            <span>Outstanding Balance</span>
            <FileText className="h-4 w-4" strokeWidth={1.25} />
          </div>
          <p className="mt-2 font-serif text-2xl text-deep-brown">
            {formatLkr(summary?.totalOutstanding ?? 0)}
          </p>
          <p className="mt-1 text-xs text-muted-ink">
            {summary?.unpaidCount ?? 0} unpaid ·{" "}
            {summary?.partiallyPaidCount ?? 0} partial
          </p>
        </div>

        <div className="rounded-2xl border border-border-warm bg-white p-5">
          <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
            <span>{period === "day" ? "Day" : "Month"} By Method</span>
            <CreditCard className="h-4 w-4" strokeWidth={1.25} />
          </div>
          <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
            <span className="flex items-center gap-1 text-muted-ink">
              <Banknote className="h-3 w-3" /> Cash:
            </span>
            <span className="text-right font-medium text-charcoal">
              {formatLkr(summary?.byMethod.CASH ?? 0)}
            </span>
            <span className="flex items-center gap-1 text-muted-ink">
              <CreditCard className="h-3 w-3" /> Card:
            </span>
            <span className="text-right font-medium text-charcoal">
              {formatLkr(summary?.byMethod.CARD ?? 0)}
            </span>
            <span className="flex items-center gap-1 text-muted-ink">
              <Landmark className="h-3 w-3" /> Bank:
            </span>
            <span className="text-right font-medium text-charcoal">
              {formatLkr(summary?.byMethod.BANK_TRANSFER ?? 0)}
            </span>
            <span className="text-muted-ink">Other:</span>
            <span className="text-right font-medium text-charcoal">
              {formatLkr(summary?.byMethod.OTHER ?? 0)}
            </span>
          </div>
        </div>
      </div>

      {/* Tabs + Filters */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border-warm bg-white p-4 lg:flex-row lg:items-center">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTab("sessions")}
            className={`cursor-pointer rounded-full px-4 py-2 text-[11px] font-medium uppercase tracking-[0.13em] transition-colors ${
              tab === "sessions"
                ? "bg-deep-brown text-cream"
                : "bg-cream text-muted-ink hover:text-charcoal"
            }`}
          >
            Invoices &amp; Balances ({sessions.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("receipts")}
            className={`cursor-pointer rounded-full px-4 py-2 text-[11px] font-medium uppercase tracking-[0.13em] transition-colors ${
              tab === "receipts"
                ? "bg-deep-brown text-cream"
                : "bg-cream text-muted-ink hover:text-charcoal"
            }`}
          >
            Payment Receipts ({payments.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-ink" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Patient, treatment, receipt..."
              className="w-56 rounded-full border border-border-warm bg-cream py-1.5 pl-8 pr-3 text-xs text-charcoal focus:border-taupe focus:outline-none"
            />
          </div>

          {tab === "sessions" ? (
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-full border border-border-warm bg-cream px-3.5 py-1.5 text-xs text-charcoal focus:border-taupe focus:outline-none"
            >
              <option value="ALL">All Statuses</option>
              <option value="UNPAID">Unpaid</option>
              <option value="PARTIALLY_PAID">Partially Paid</option>
              <option value="PAID">Paid</option>
            </select>
          ) : (
            <>
              <select
                value={period}
                onChange={(e) =>
                  setPeriod(e.target.value as "all" | "day" | "month")
                }
                className="rounded-full border border-border-warm bg-cream px-3.5 py-1.5 text-xs text-charcoal focus:border-taupe focus:outline-none"
              >
                <option value="all">All Time</option>
                <option value="day">Selected Day</option>
                <option value="month">Selected Month</option>
              </select>

              <select
                value={methodFilter}
                onChange={(e) => setMethodFilter(e.target.value)}
                className="rounded-full border border-border-warm bg-cream px-3.5 py-1.5 text-xs text-charcoal focus:border-taupe focus:outline-none"
              >
                <option value="ALL">All Methods</option>
                {PAYMENT_METHOD_OPTIONS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
            </>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-xs text-red-800">
          {error}
        </div>
      )}

      {/* Table */}
      {loading ? (
        <div className="rounded-2xl border border-border-warm bg-white p-10 text-center text-xs text-muted-ink">
          Loading billing records...
        </div>
      ) : tab === "sessions" ? (
        sessions.length === 0 ? (
          <div className="rounded-2xl border border-border-warm bg-white p-10 text-center text-sm text-muted-ink">
            No completed treatment sessions match your filters.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-border-warm bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border-warm bg-cream/70 text-[11px] font-medium uppercase tracking-[0.12em] text-muted-ink">
                <tr>
                  <th className="px-5 py-3.5">Invoice #</th>
                  <th className="px-5 py-3.5">Completed</th>
                  <th className="px-5 py-3.5">Patient</th>
                  <th className="px-5 py-3.5">Treatment</th>
                  <th className="px-5 py-3.5 text-right">Total Fee</th>
                  <th className="px-5 py-3.5 text-right">Paid</th>
                  <th className="px-5 py-3.5 text-right">Balance</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-warm">
                {sessions.map((s) => (
                  <tr key={s.id} className="hover:bg-cream/50">
                    <td className="whitespace-nowrap px-5 py-4 text-xs font-medium text-charcoal">
                      {formatInvoiceNumber(s.id)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-xs text-muted-ink">
                      {new Date(s.completedAt).toLocaleDateString("en-LK", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                        timeZone: "Asia/Colombo",
                      })}
                    </td>
                    <td className="px-5 py-4">
                      {s.customerId ? (
                        <Link
                          href={`/admin/customers/${s.customerId}`}
                          className="font-medium text-charcoal hover:underline"
                        >
                          {s.patientName}
                        </Link>
                      ) : (
                        <span className="font-medium text-charcoal">
                          {s.patientName}
                        </span>
                      )}
                      {s.patientPhone && (
                        <p className="text-xs text-muted-ink">
                          {s.patientPhone}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-4 text-xs text-charcoal">
                      {s.treatment.name}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right text-xs font-medium text-charcoal">
                      {formatLkr(s.totalFee)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right text-xs text-emerald-700">
                      {formatLkr(s.paidAmount)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right text-xs font-medium text-deep-brown">
                      {formatLkr(s.balance)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4">
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wide ${STATUS_BADGE[s.paymentStatus]}`}
                      >
                        {PAYMENT_STATUS_LABELS[s.paymentStatus]}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        {s.balance > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              setActiveSession({
                                id: s.id,
                                patientName: s.patientName,
                                patientPhone: s.patientPhone,
                                totalFee: s.totalFee,
                                paidAmount: s.paidAmount,
                                balance: s.balance,
                                treatment: s.treatment,
                              })
                            }
                            className="cursor-pointer rounded-full bg-deep-brown px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-cream hover:bg-taupe-dark"
                          >
                            Record Payment
                          </button>
                        )}
                        <Link
                          href={`/admin/invoices/${s.id}`}
                          className="rounded-full border border-border-warm px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-charcoal hover:bg-cream"
                        >
                          Invoice
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : payments.length === 0 ? (
        <div className="rounded-2xl border border-border-warm bg-white p-10 text-center text-sm text-muted-ink">
          No payment receipts found for this filter.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border-warm bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border-warm bg-cream/70 text-[11px] font-medium uppercase tracking-[0.12em] text-muted-ink">
              <tr>
                <th className="px-5 py-3.5">Receipt #</th>
                <th className="px-5 py-3.5">Paid At</th>
                <th className="px-5 py-3.5">Patient</th>
                <th className="px-5 py-3.5">Treatment</th>
                <th className="px-5 py-3.5">Method</th>
                <th className="px-5 py-3.5">Reference</th>
                <th className="px-5 py-3.5 text-right">Amount</th>
                <th className="px-5 py-3.5">Recorded By</th>
                <th className="px-5 py-3.5 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-warm">
              {payments.map((p) => (
                <tr key={p.id} className="hover:bg-cream/50">
                  <td className="whitespace-nowrap px-5 py-4 text-xs font-medium text-charcoal">
                    {p.receiptNumber}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-xs text-muted-ink">
                    {new Date(p.paidAt).toLocaleString("en-LK", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                      timeZone: "Asia/Colombo",
                    })}
                  </td>
                  <td className="px-5 py-4 text-xs font-medium text-charcoal">
                    {p.customerId ? (
                      <Link
                        href={`/admin/customers/${p.customerId}`}
                        className="hover:underline"
                      >
                        {p.session.patientName}
                      </Link>
                    ) : (
                      p.session.patientName
                    )}
                  </td>
                  <td className="px-5 py-4 text-xs text-muted-ink">
                    {p.session.treatment.name}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-xs">
                    <span className="rounded-full bg-beige px-2.5 py-0.5 text-[10px] font-medium uppercase text-charcoal">
                      {PAYMENT_METHOD_LABELS[p.method]}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-xs text-muted-ink">
                    {p.reference ?? "—"}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-right text-xs font-medium text-charcoal">
                    {formatLkr(p.amount)}
                  </td>
                  <td className="px-5 py-4 text-xs text-muted-ink">
                    {p.recordedBy?.name ?? "—"}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-right">
                    <Link
                      href={`/admin/invoices/${p.sessionId}`}
                      className="rounded-full border border-border-warm px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-charcoal hover:bg-cream"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeSession && (
        <RecordPaymentModal
          session={activeSession}
          onClose={() => setActiveSession(null)}
          onSuccess={() => {
            setActiveSession(null);
            loadData();
          }}
        />
      )}
    </div>
  );
}
