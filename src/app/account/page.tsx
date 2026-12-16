import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Calendar, FileText, Receipt } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/admin/session";
import { formatLkr } from "@/lib/admin/product-utils";
import {
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
  formatInvoiceNumber,
} from "@/lib/admin/payments";
import { AccountTopBar } from "@/components/account/AccountTopBar";

export default async function CustomerAccountPage() {
  const session = await getAuthSession();
  if (!session) redirect("/login");
  if (session.role !== "CUSTOMER") redirect("/login");

  const customer = await prisma.customer.findUnique({
    where: { userId: session.sub },
    include: {
      appointments: {
        orderBy: { startAt: "desc" },
        take: 5,
        include: {
          treatment: { select: { name: true } },
          doctor: { include: { user: { select: { name: true } } } },
        },
      },
      treatmentSessions: {
        orderBy: { completedAt: "desc" },
        take: 10,
        include: {
          treatment: { select: { name: true } },
          payments: { select: { amount: true } },
        },
      },
      payments: {
        orderBy: { paidAt: "desc" },
        take: 10,
        include: {
          session: { select: { treatment: { select: { name: true } } } },
        },
      },
    },
  });

  const upcomingAppointments =
    customer?.appointments.filter(
      (a) => a.status === "PENDING" || a.status === "CONFIRMED"
    ) ?? [];
  const upcomingCount = upcomingAppointments.length;

  let outstandingTotal = 0;
  for (const s of customer?.treatmentSessions ?? []) {
    const paid = s.payments.reduce((acc, p) => acc + Number(p.amount), 0);
    outstandingTotal += Math.max(0, Number(s.totalFee) - paid);
  }

  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <AccountTopBar user={session} />
      <main className="flex-1 py-10 lg:py-14">
        <div className="mx-auto max-w-[1440px] space-y-8 px-6 lg:px-10">
          <div className="flex flex-col justify-between gap-4 border-b border-border-warm pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-taupe-dark">
                My DERMELLE Account
              </p>
              <h1 className="mt-1 font-serif text-3xl text-charcoal sm:text-4xl">
                Welcome, {customer?.fullName ?? session.name}
              </h1>
            </div>
            <Link
              href="/account/appointments"
              className="inline-flex items-center gap-2 rounded-full bg-deep-brown px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-cream hover:bg-taupe-dark"
            >
              Manage Appointments
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div className="rounded-2xl border border-border-warm bg-white p-6">
              <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                <span>Active Bookings</span>
                <Calendar className="h-4 w-4 text-taupe-dark" />
              </div>
              <p className="mt-3 font-serif text-4xl text-charcoal">
                {upcomingCount}
              </p>
            </div>
            <div className="rounded-2xl border border-border-warm bg-white p-6">
              <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                <span>Completed Treatments</span>
                <FileText className="h-4 w-4 text-taupe-dark" />
              </div>
              <p className="mt-3 font-serif text-4xl text-charcoal">
                {customer?.treatmentSessions.length ?? 0}
              </p>
            </div>
            <div className="rounded-2xl border border-border-warm bg-white p-6">
              <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                <span>Outstanding Balance</span>
                <Receipt className="h-4 w-4 text-amber-800" />
              </div>
              <p className="mt-3 font-serif text-3xl text-deep-brown">
                {formatLkr(outstandingTotal)}
              </p>
            </div>
          </div>

          {/* Upcoming Appointment Cards */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl text-charcoal">
                Upcoming Appointments
              </h2>
              <Link
                href="/account/appointments"
                className="text-[11px] font-medium uppercase tracking-[0.14em] text-taupe-dark hover:text-charcoal"
              >
                View All →
              </Link>
            </div>
            {upcomingAppointments.length === 0 ? (
              <div className="rounded-2xl border border-border-warm bg-white p-6 text-xs text-muted-ink">
                You have no upcoming appointments scheduled.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {upcomingAppointments.map((a) => (
                  <div
                    key={a.id}
                    className="rounded-2xl border border-border-warm bg-white p-5 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-deep-brown">
                        {a.startAt.toLocaleDateString("en-LK", {
                          weekday: "short",
                          month: "short",
                          day: "numeric",
                          timeZone: "Asia/Colombo",
                        })}{" "}
                        ·{" "}
                        {a.startAt.toLocaleTimeString("en-LK", {
                          hour: "2-digit",
                          minute: "2-digit",
                          timeZone: "Asia/Colombo",
                        })}
                      </span>
                      <span className="rounded-full bg-beige px-2.5 py-0.5 text-[10px] font-medium uppercase text-charcoal">
                        {a.status}
                      </span>
                    </div>
                    <p className="font-serif text-lg text-charcoal">
                      {a.treatment.name}
                    </p>
                    <p className="text-xs text-muted-ink">
                      Doctor: {a.doctor?.user.name ?? "Assigned upon confirmation"}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Treatment & Invoice History */}
            <section className="rounded-2xl border border-border-warm bg-white p-6">
              <h2 className="mb-4 font-serif text-2xl text-charcoal">
                Treatment History &amp; Invoices
              </h2>
              {!customer || customer.treatmentSessions.length === 0 ? (
                <p className="text-xs text-muted-ink">
                  No completed treatment sessions yet.
                </p>
              ) : (
                <div className="divide-y divide-border-warm text-xs">
                  {customer.treatmentSessions.map((s) => {
                    const paid = s.payments.reduce(
                      (acc, p) => acc + Number(p.amount),
                      0
                    );
                    return (
                      <div
                        key={s.id}
                        className="flex items-center justify-between py-3"
                      >
                        <div>
                          <p className="font-medium text-charcoal">
                            {s.treatment.name} · {formatInvoiceNumber(s.id)}
                          </p>
                          <p className="text-muted-ink">
                            {s.completedAt.toLocaleDateString("en-LK", {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                              timeZone: "Asia/Colombo",
                            })}{" "}
                            · Paid {formatLkr(paid)} of{" "}
                            {formatLkr(Number(s.totalFee))}
                          </p>
                        </div>
                        <div className="text-right space-y-1">
                          <span className="block rounded-full bg-beige px-2.5 py-0.5 text-[10px] font-medium uppercase text-charcoal">
                            {PAYMENT_STATUS_LABELS[s.paymentStatus]}
                          </span>
                          <Link
                            href={`/account/invoices/${s.id}`}
                            className="inline-block text-[10px] font-medium uppercase tracking-[0.1em] text-taupe-dark hover:text-charcoal"
                          >
                            Invoice / Print
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Payment History */}
            <section className="rounded-2xl border border-border-warm bg-white p-6">
              <h2 className="mb-4 font-serif text-2xl text-charcoal">
                Payment Receipts
              </h2>
              {!customer || customer.payments.length === 0 ? (
                <p className="text-xs text-muted-ink">
                  No payment receipts recorded yet.
                </p>
              ) : (
                <div className="divide-y divide-border-warm text-xs">
                  {customer.payments.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between py-3"
                    >
                      <div>
                        <p className="font-medium text-charcoal">
                          {p.receiptNumber} · {p.session.treatment.name}
                        </p>
                        <p className="text-muted-ink">
                          {p.paidAt.toLocaleDateString("en-LK", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                            timeZone: "Asia/Colombo",
                          })}{" "}
                          · {PAYMENT_METHOD_LABELS[p.method]}
                        </p>
                      </div>
                      <span className="font-medium text-charcoal">
                        {formatLkr(Number(p.amount))}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
