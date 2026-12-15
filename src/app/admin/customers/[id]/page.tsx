import React from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Calendar, Lock, Mail, MapPin, Phone, Receipt, ShoppingBag } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/admin/session";
import { formatLkr } from "@/lib/admin/product-utils";
import { PAYMENT_METHOD_LABELS } from "@/lib/admin/payments";
import { AdminTopBar } from "@/components/admin/AdminTopBar";

interface CustomerDetailPageProps {
  params: Promise<{ id: string }>;
}

const CLINICAL_RECORD_ROLES = new Set(["ADMIN", "MANAGER"]);

export default async function CustomerDetailPage({
  params,
}: CustomerDetailPageProps) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const { id } = await params;
  const canViewClinical = CLINICAL_RECORD_ROLES.has(session.role);

  const customer = await prisma.customer.findUnique({
    where: { id },
    include: {
      appointments: {
        orderBy: { startAt: "desc" },
        take: 20,
        include: {
          treatment: { select: { name: true } },
        },
      },
      payments: {
        orderBy: { paidAt: "desc" },
        take: 25,
        include: {
          session: {
            select: {
              id: true,
              treatment: { select: { name: true } },
            },
          },
        },
      },
      ...(canViewClinical
        ? {
            treatmentSessions: {
              orderBy: { completedAt: "desc" },
              include: {
                treatment: { select: { id: true, name: true, category: true } },
                performedBy: { select: { id: true, name: true } },
                usages: {
                  include: {
                    product: { select: { id: true, name: true, unit: true } },
                  },
                },
              },
            },
          }
        : {}),
    },
  });

  if (!customer) {
    notFound();
  }

  const sessions =
    canViewClinical && "treatmentSessions" in customer
      ? (customer.treatmentSessions as unknown as Array<{
          id: string;
          completedAt: Date;
          totalFee: unknown;
          notes: string | null;
          treatment: { id: string; name: string; category: string };
          performedBy: { id: string; name: string } | null;
          usages: Array<{
            id: string;
            quantity: number;
            product: { id: string; name: string; unit: string };
          }>;
        }>)
      : [];

  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <AdminTopBar user={session} />

      <main className="flex-1 py-10 lg:py-14">
        <div className="mx-auto max-w-[1520px] px-6 lg:px-10">
          <Link
            href="/admin/customers"
            className="mb-6 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-muted-ink hover:text-charcoal"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.25} />
            Back to Customers
          </Link>

          {/* Profile Header Card */}
          <div className="mb-8 rounded-3xl border border-border-warm bg-white p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div>
                <div className="flex items-center gap-3">
                  <h1 className="font-serif text-3xl font-light text-charcoal sm:text-4xl">
                    {customer.fullName}
                  </h1>
                  <span
                    className={`rounded-full px-3 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] ${
                      customer.isActive
                        ? "bg-deep-brown text-cream"
                        : "bg-beige text-muted-ink"
                    }`}
                  >
                    {customer.isActive ? "Active" : "Archived"}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap gap-5 text-xs text-muted-ink">
                  <span className="inline-flex items-center gap-1.5 text-charcoal">
                    <Phone className="h-3.5 w-3.5 text-taupe" strokeWidth={1.25} />
                    {customer.phone}
                  </span>
                  {customer.email && (
                    <span className="inline-flex items-center gap-1.5 text-charcoal">
                      <Mail className="h-3.5 w-3.5 text-taupe" strokeWidth={1.25} />
                      {customer.email}
                    </span>
                  )}
                  {customer.dateOfBirth && (
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-taupe" strokeWidth={1.25} />
                      DOB:{" "}
                      {customer.dateOfBirth.toLocaleDateString("en-LK", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  )}
                  {customer.address && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-taupe" strokeWidth={1.25} />
                      {customer.address}
                    </span>
                  )}
                </div>
              </div>

              <p className="text-[11px] uppercase tracking-[0.12em] text-muted-ink">
                Joined{" "}
                {customer.createdAt.toLocaleDateString("en-LK", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </p>
            </div>

            {customer.notes && (
              <div className="mt-6 rounded-2xl border border-border-warm bg-cream/80 p-4">
                <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
                  General Concierge Notes (Non-Clinical)
                </p>
                <p className="mt-1.5 text-sm text-charcoal">{customer.notes}</p>
              </div>
            )}
          </div>

          {/* Completed Treatment Sessions (Restricted) */}
          <section className="mb-8">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-serif text-2xl font-light text-charcoal">
                Completed Treatment Sessions
              </h2>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
                <Lock className="h-3 w-3" strokeWidth={1.25} />
                Clinical Record Access
              </span>
            </div>

            {!canViewClinical ? (
              <div className="rounded-2xl border border-border-warm bg-white p-6 text-xs text-muted-ink">
                Treatment records are restricted to authorized clinical roles
                (`ADMIN` / `MANAGER`).
              </div>
            ) : sessions.length === 0 ? (
              <div className="rounded-2xl border border-border-warm bg-white p-8 text-center text-sm text-muted-ink">
                No completed treatment sessions linked to this customer yet.
              </div>
            ) : (
              <div className="overflow-hidden rounded-2xl border border-border-warm bg-white">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-border-warm bg-beige/60 text-[10px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                      <th className="px-5 py-3.5">Date</th>
                      <th className="px-5 py-3.5">Treatment</th>
                      <th className="px-5 py-3.5 text-right">Fee</th>
                      <th className="px-5 py-3.5">Consumables</th>
                      <th className="px-5 py-3.5">Clinical Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-warm">
                    {sessions.map((s) => (
                      <tr key={s.id} className="hover:bg-cream/60">
                        <td className="whitespace-nowrap px-5 py-4 text-xs text-muted-ink">
                          {s.completedAt.toLocaleDateString("en-LK", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </td>
                        <td className="px-5 py-4 font-medium text-charcoal">
                          {s.treatment.name}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-right font-medium text-charcoal">
                          {formatLkr(Number(s.totalFee))}
                        </td>
                        <td className="px-5 py-4 text-xs text-muted-ink">
                          {s.usages.length === 0
                            ? "—"
                            : s.usages
                                .map((u) => `${u.product.name} ×${u.quantity}`)
                                .join(", ")}
                        </td>
                        <td className="px-5 py-4 text-xs text-muted-ink">
                          {s.notes ?? "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Upcoming Modules: Appointments & Skincare Orders */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-border-warm bg-white p-6">
              <div className="mb-3 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
                <Calendar className="h-3.5 w-3.5" strokeWidth={1.25} />
                Appointment History
              </div>
              {customer.appointments.length === 0 ? (
                <p className="text-xs text-muted-ink">
                  No appointments scheduled for this customer yet.
                </p>
              ) : (
                <ul className="space-y-2.5 text-xs">
                  {customer.appointments.map((a) => (
                    <li
                      key={a.id}
                      className="flex items-center justify-between border-b border-border-warm/60 pb-2 last:border-0 last:pb-0"
                    >
                      <div>
                        <p className="font-medium text-charcoal">
                          {a.treatment.name}
                        </p>
                        <p className="text-muted-ink">
                          {a.startAt.toLocaleDateString("en-LK", {
                            year: "numeric",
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
                        </p>
                      </div>
                      <span className="rounded-full bg-beige px-2.5 py-0.5 text-[10px] font-medium uppercase text-charcoal">
                        {a.status}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-2xl border border-border-warm bg-white p-6">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
                  <Receipt className="h-3.5 w-3.5" strokeWidth={1.25} />
                  Payment History &amp; Invoices
                </div>
                <Link
                  href="/admin/payments"
                  className="text-[10px] font-medium uppercase tracking-[0.12em] text-taupe-dark hover:text-charcoal"
                >
                  Open Billing →
                </Link>
              </div>
              {customer.payments.length === 0 ? (
                <p className="text-xs text-muted-ink">
                  No payments recorded for this customer yet.
                </p>
              ) : (
                <ul className="space-y-2.5 text-xs">
                  {customer.payments.map((p) => (
                    <li
                      key={p.id}
                      className="flex items-center justify-between border-b border-border-warm/60 pb-2 last:border-0 last:pb-0"
                    >
                      <div>
                        <p className="font-medium text-charcoal">
                          {p.session.treatment.name} ·{" "}
                          <span className="text-muted-ink">
                            {p.receiptNumber}
                          </span>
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
                      <div className="text-right">
                        <p className="font-medium text-charcoal">
                          {formatLkr(Number(p.amount))}
                        </p>
                        <Link
                          href={`/admin/invoices/${p.sessionId}`}
                          className="text-[10px] uppercase tracking-[0.1em] text-taupe-dark hover:text-charcoal"
                        >
                          Invoice
                        </Link>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-2xl border border-border-warm bg-white p-6 md:col-span-2">
              <div className="mb-2 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
                <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.25} />
                Skincare Purchases &amp; Orders
              </div>
              <p className="text-xs text-muted-ink">
                Product purchases and orders will appear here once Sales &amp;
                Orders is connected.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
