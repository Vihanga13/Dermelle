import React from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/admin/session";
import { formatLkr } from "@/lib/admin/product-utils";
import {
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
  formatInvoiceNumber,
} from "@/lib/admin/payments";
import { AdminTopBar } from "@/components/admin/AdminTopBar";
import { PrintInvoiceButton } from "@/components/admin/PrintInvoiceButton";

interface InvoicePageProps {
  params: Promise<{ sessionId: string }>;
}

export default async function AdminInvoicePage({ params }: InvoicePageProps) {
  const admin = await getAdminSession();
  if (!admin) {
    redirect("/admin/login");
  }

  const { sessionId } = await params;

  const session = await prisma.treatmentSession.findUnique({
    where: { id: sessionId },
    include: {
      treatment: {
        select: { id: true, name: true, category: true, durationMinutes: true },
      },
      customer: {
        select: {
          id: true,
          fullName: true,
          phone: true,
          email: true,
          address: true,
        },
      },
      performedBy: { select: { id: true, name: true } },
      payments: {
        orderBy: { paidAt: "asc" },
        include: {
          recordedBy: { select: { id: true, name: true } },
        },
      },
    },
  });

  if (!session) {
    notFound();
  }

  const invoiceNumber = formatInvoiceNumber(session.id);
  const totalFee = Number(session.totalFee);
  const paidAmount = session.payments.reduce(
    (sum, p) => sum + Number(p.amount),
    0
  );
  const balance = Math.max(0, Math.round((totalFee - paidAmount) * 100) / 100);

  return (
    <div className="min-h-screen flex flex-col bg-cream print:bg-white">
      <div className="print:hidden">
        <AdminTopBar user={admin} />
      </div>

      <main className="flex-1 py-8 lg:py-10 print:py-0">
        <div className="mx-auto max-w-3xl space-y-6 px-6 lg:px-10 print:max-w-none print:px-0">
          <div className="flex items-center justify-between print:hidden">
            <Link
              href="/admin/payments"
              className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-taupe-dark hover:text-charcoal"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
              Back to Payments &amp; Invoices
            </Link>
            <PrintInvoiceButton />
          </div>

          <article className="rounded-2xl border border-border-warm bg-white p-8 shadow-xs print:rounded-none print:border-0 print:p-6 print:shadow-none">
            {/* Clinic & Invoice Header */}
            <div className="flex flex-col justify-between gap-6 border-b border-border-warm pb-6 sm:flex-row sm:items-start">
              <div>
                <h1 className="font-serif text-3xl tracking-wide text-deep-brown">
                  DERMELLE
                </h1>
                <p className="mt-1 text-xs text-muted-ink">
                  Advanced Aesthetic Skin &amp; Hair Clinic
                </p>
                <p className="mt-2 text-xs text-muted-ink">
                  No. 688, Pannipitiya Road, Thalawathugoda 10116, Sri Lanka
                </p>
                <p className="text-xs text-muted-ink">
                  +94 76 449 0954 · dermellesl@gmail.com
                </p>
              </div>

              <div className="text-left sm:text-right">
                <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-taupe-dark">
                  Clinical Invoice &amp; Receipt
                </p>
                <p className="mt-1 font-serif text-2xl text-charcoal">
                  {invoiceNumber}
                </p>
                <p className="mt-1 text-xs text-muted-ink">
                  Issued:{" "}
                  {session.completedAt.toLocaleDateString("en-LK", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                    timeZone: "Asia/Colombo",
                  })}
                </p>
                <span className="mt-2 inline-block rounded-full bg-beige px-3 py-0.5 text-[10px] font-medium uppercase tracking-wide text-charcoal">
                  {PAYMENT_STATUS_LABELS[session.paymentStatus]}
                </span>
              </div>
            </div>

            {/* Patient & Session Details */}
            <div className="grid grid-cols-1 gap-6 border-b border-border-warm py-6 sm:grid-cols-2">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
                  Billed To
                </p>
                <p className="mt-1 font-medium text-charcoal">
                  {session.customer?.fullName ?? session.patientName}
                </p>
                {(session.customer?.phone ?? session.patientPhone) && (
                  <p className="text-xs text-muted-ink">
                    {session.customer?.phone ?? session.patientPhone}
                  </p>
                )}
                {session.customer?.email && (
                  <p className="text-xs text-muted-ink">
                    {session.customer.email}
                  </p>
                )}
                {session.customer?.address && (
                  <p className="text-xs text-muted-ink">
                    {session.customer.address}
                  </p>
                )}
              </div>

              <div className="sm:text-right">
                <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
                  Treatment Session
                </p>
                <p className="mt-1 font-medium text-charcoal">
                  {session.treatment.name}
                </p>
                <p className="text-xs text-muted-ink">
                  Duration: {session.treatment.durationMinutes} min
                </p>
                {session.performedBy && (
                  <p className="text-xs text-muted-ink">
                    Clinician: {session.performedBy.name}
                  </p>
                )}
              </div>
            </div>

            {/* Line Item */}
            <div className="py-6">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border-warm text-[11px] font-medium uppercase tracking-[0.12em] text-muted-ink">
                  <tr>
                    <th className="pb-3">Description</th>
                    <th className="pb-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-warm/60">
                  <tr>
                    <td className="py-4">
                      <p className="font-medium text-charcoal">
                        {session.treatment.name}
                      </p>
                      <p className="text-xs text-muted-ink">
                        Clinical procedure completed on{" "}
                        {session.completedAt.toLocaleDateString("en-LK", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                          timeZone: "Asia/Colombo",
                        })}
                      </p>
                    </td>
                    <td className="py-4 text-right font-medium text-charcoal">
                      {formatLkr(totalFee)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Payment Receipts */}
            <div className="border-t border-border-warm py-6">
              <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
                Payment Receipts
              </p>
              {session.payments.length === 0 ? (
                <p className="text-xs text-muted-ink">
                  No payments recorded against this invoice yet.
                </p>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-border-warm text-[10px] uppercase tracking-[0.12em] text-muted-ink">
                    <tr>
                      <th className="pb-2">Receipt #</th>
                      <th className="pb-2">Date</th>
                      <th className="pb-2">Method</th>
                      <th className="pb-2">Reference</th>
                      <th className="pb-2 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-warm/60">
                    {session.payments.map((p) => (
                      <tr key={p.id}>
                        <td className="py-2.5 font-medium text-charcoal">
                          {p.receiptNumber}
                        </td>
                        <td className="py-2.5 text-muted-ink">
                          {p.paidAt.toLocaleDateString("en-LK", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                            timeZone: "Asia/Colombo",
                          })}
                        </td>
                        <td className="py-2.5 text-charcoal">
                          {PAYMENT_METHOD_LABELS[p.method]}
                        </td>
                        <td className="py-2.5 text-muted-ink">
                          {p.reference ?? "—"}
                        </td>
                        <td className="py-2.5 text-right font-medium text-charcoal">
                          {formatLkr(Number(p.amount))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Totals Summary */}
            <div className="flex justify-end border-t border-border-warm pt-6">
              <div className="w-full max-w-xs space-y-2 text-sm">
                <div className="flex justify-between text-muted-ink">
                  <span>Total Fee</span>
                  <span>{formatLkr(totalFee)}</span>
                </div>
                <div className="flex justify-between text-emerald-700">
                  <span>Total Paid</span>
                  <span>{formatLkr(paidAmount)}</span>
                </div>
                <div className="flex justify-between border-t border-border-warm pt-2 text-base font-medium text-deep-brown">
                  <span>Balance Due</span>
                  <span>{formatLkr(balance)}</span>
                </div>
              </div>
            </div>
          </article>
        </div>
      </main>
    </div>
  );
}
