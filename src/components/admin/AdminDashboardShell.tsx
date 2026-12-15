"use client";

import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Boxes,
  CalendarCheck,
  Clock,
  FolderTree,
  Package,
  PackageX,
  Receipt,
  ShieldAlert,
  Truck,
  ArrowLeftRight,
  Users,
  Wallet,
} from "lucide-react";
import type { AdminSessionPayload } from "@/lib/admin/token";
import type { InventoryAlertsData } from "@/lib/admin/inventory-alerts";
import { formatLkr } from "@/lib/admin/product-utils";
import { AdminTopBar } from "./AdminTopBar";

export interface AdminDashboardStats {
  products: number;
  categories: number;
  suppliers: number;
  batches: number;
  movements: number;
  users: number;
}

export interface ClinicKpiData {
  todayAppointmentsCount: number;
  todayPendingCount: number;
  todayConfirmedCount: number;
  todayCollectionsTotal: number;
  todayCollectionsCount: number;
  totalCustomersCount: number;
  newCustomersThisMonth: number;
  outstandingBalancesTotal: number;
  unsettledSessionsCount: number;
  todaySchedule: Array<{
    id: string;
    startAt: string;
    status: string;
    customerId: string;
    customerName: string;
    customerPhone: string;
    treatmentName: string;
  }>;
}

interface AdminDashboardShellProps {
  user: AdminSessionPayload;
  stats: AdminDashboardStats;
  alerts: InventoryAlertsData["summary"];
  clinicKpis: ClinicKpiData;
  dbReady: boolean;
}

export function AdminDashboardShell({
  user,
  stats,
  alerts,
  clinicKpis,
  dbReady,
}: AdminDashboardShellProps) {
  const statCards = [
    {
      label: "Products",
      value: stats.products,
      icon: Package,
      href: "/admin/products",
    },
    { label: "Categories", value: stats.categories, icon: FolderTree },
    { label: "Suppliers", value: stats.suppliers, icon: Truck },
    {
      label: "Stock Batches",
      value: stats.batches,
      icon: Boxes,
      href: "/admin/stock",
    },
    {
      label: "Stock Movements",
      value: stats.movements,
      icon: ArrowLeftRight,
      href: "/admin/stock",
    },
    { label: "Admin Users", value: stats.users, icon: Users },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <AdminTopBar user={user} />

      <main className="flex-1 py-10 lg:py-14">
        <div className="mx-auto max-w-[1520px] space-y-10 px-6 lg:px-10">
          {/* Header */}
          <div className="flex flex-col justify-between gap-4 border-b border-border-warm pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-taupe-dark">
                Clinic Operations Overview
              </p>
              <h1 className="mt-1 font-serif text-3xl font-light text-charcoal sm:text-4xl">
                Welcome back, {user.name}
              </h1>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/admin/appointments"
                className="inline-flex items-center gap-2 rounded-full bg-deep-brown px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-cream transition-colors hover:bg-taupe-dark"
              >
                Appointments
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.25} />
              </Link>
              <Link
                href="/admin/reports"
                className="inline-flex items-center gap-2 rounded-full border border-border-warm bg-white px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-charcoal transition-colors hover:border-taupe"
              >
                <BarChart3 className="h-3.5 w-3.5" strokeWidth={1.25} />
                Business Reports
              </Link>
              <Link
                href="/"
                className="text-[11px] font-medium uppercase tracking-[0.14em] text-charcoal underline underline-offset-8 decoration-taupe hover:text-taupe-dark"
              >
                View Public Website
              </Link>
            </div>
          </div>

          {!dbReady && (
            <div className="rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4 text-xs text-amber-900">
              Database connection could not be reached. Please verify your
              database configuration.
            </div>
          )}

          {/* Primary Clinic Operations KPIs */}
          <section>
            <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.16em] text-taupe-dark">
              Key Clinic Metrics
            </p>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <Link
                href="/admin/appointments"
                className="rounded-2xl border border-border-warm bg-white p-6 transition-colors hover:border-taupe"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                    Today&apos;s Appointments
                  </span>
                  <CalendarCheck
                    className="h-4 w-4 text-taupe-dark"
                    strokeWidth={1.25}
                  />
                </div>
                <p className="mt-3 font-serif text-4xl font-light text-charcoal">
                  {clinicKpis.todayAppointmentsCount}
                </p>
                <p className="mt-2 text-xs text-muted-ink">
                  {clinicKpis.todayConfirmedCount} confirmed ·{" "}
                  {clinicKpis.todayPendingCount} pending
                </p>
              </Link>

              <Link
                href="/admin/payments"
                className="rounded-2xl border border-border-warm bg-white p-6 transition-colors hover:border-taupe"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                    Today&apos;s Collections
                  </span>
                  <Wallet
                    className="h-4 w-4 text-emerald-700"
                    strokeWidth={1.25}
                  />
                </div>
                <p className="mt-3 font-serif text-3xl font-light text-charcoal">
                  {formatLkr(clinicKpis.todayCollectionsTotal)}
                </p>
                <p className="mt-2 text-xs text-muted-ink">
                  {clinicKpis.todayCollectionsCount} payment receipt(s) today
                </p>
              </Link>

              <Link
                href="/admin/customers"
                className="rounded-2xl border border-border-warm bg-white p-6 transition-colors hover:border-taupe"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                    Total Customers
                  </span>
                  <Users
                    className="h-4 w-4 text-taupe-dark"
                    strokeWidth={1.25}
                  />
                </div>
                <p className="mt-3 font-serif text-4xl font-light text-charcoal">
                  {clinicKpis.totalCustomersCount}
                </p>
                <p className="mt-2 text-xs text-muted-ink">
                  +{clinicKpis.newCustomersThisMonth} new this month
                </p>
              </Link>

              <Link
                href="/admin/payments"
                className="rounded-2xl border border-border-warm bg-white p-6 transition-colors hover:border-taupe"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                    Outstanding Balances
                  </span>
                  <Receipt
                    className="h-4 w-4 text-amber-800"
                    strokeWidth={1.25}
                  />
                </div>
                <p className="mt-3 font-serif text-3xl font-light text-deep-brown">
                  {formatLkr(clinicKpis.outstandingBalancesTotal)}
                </p>
                <p className="mt-2 text-xs text-muted-ink">
                  {clinicKpis.unsettledSessionsCount} unsettled invoice(s)
                </p>
              </Link>
            </div>
          </section>

          {/* Today's Appointment Schedule */}
          <section className="rounded-2xl border border-border-warm bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-taupe-dark">
                  Today&apos;s Schedule
                </p>
                <h2 className="mt-0.5 font-serif text-2xl text-charcoal">
                  Upcoming Clinic Visits
                </h2>
              </div>
              <Link
                href="/admin/appointments"
                className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-charcoal hover:text-taupe-dark"
              >
                Manage Calendar
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.25} />
              </Link>
            </div>

            {clinicKpis.todaySchedule.length === 0 ? (
              <p className="text-xs text-muted-ink">
                No appointments scheduled for today.
              </p>
            ) : (
              <div className="divide-y divide-border-warm">
                {clinicKpis.todaySchedule.slice(0, 6).map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-center gap-4">
                      <span className="w-20 shrink-0 text-xs font-medium text-deep-brown">
                        {new Date(item.startAt).toLocaleTimeString("en-LK", {
                          hour: "2-digit",
                          minute: "2-digit",
                          timeZone: "Asia/Colombo",
                        })}
                      </span>
                      <div>
                        <Link
                          href={`/admin/customers/${item.customerId}`}
                          className="text-sm font-medium text-charcoal hover:underline"
                        >
                          {item.customerName}
                        </Link>
                        <p className="text-xs text-muted-ink">
                          {item.treatmentName} · {item.customerPhone}
                        </p>
                      </div>
                    </div>
                    <span className="self-start rounded-full bg-beige px-3 py-1 text-[10px] font-medium uppercase tracking-wide text-charcoal sm:self-auto">
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Dashboard Alerts */}
          <section>
            <div className="mb-4 flex items-center justify-between">
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-taupe-dark">
                Inventory Alerts
              </p>
              <Link
                href="/admin/alerts"
                className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-charcoal hover:text-taupe-dark"
              >
                View All Alerts
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.25} />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <Link
                href="/admin/alerts"
                className="rounded-2xl border border-border-warm bg-white p-5 transition-colors hover:border-taupe"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                    Expired Batches
                  </span>
                  <PackageX className="h-4 w-4 text-red-700" strokeWidth={1.25} />
                </div>
                <p className="mt-3 font-serif text-3xl font-light text-charcoal">
                  {alerts.expiredBatchesCount}
                </p>
              </Link>

              <Link
                href="/admin/alerts"
                className="rounded-2xl border border-border-warm bg-white p-5 transition-colors hover:border-taupe"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                    Near-Expiry (≤ 30d)
                  </span>
                  <Clock className="h-4 w-4 text-amber-800" strokeWidth={1.25} />
                </div>
                <p className="mt-3 font-serif text-3xl font-light text-charcoal">
                  {alerts.nearExpiryCount}
                </p>
              </Link>

              <Link
                href="/admin/alerts"
                className="rounded-2xl border border-border-warm bg-white p-5 transition-colors hover:border-taupe"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                    Low-Stock Products
                  </span>
                  <AlertTriangle className="h-4 w-4 text-amber-900" strokeWidth={1.25} />
                </div>
                <p className="mt-3 font-serif text-3xl font-light text-charcoal">
                  {alerts.lowStockCount}
                </p>
              </Link>

              <Link
                href="/admin/alerts"
                className="rounded-2xl border border-border-warm bg-white p-5 transition-colors hover:border-taupe"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                    Quarantined Stock
                  </span>
                  <ShieldAlert className="h-4 w-4 text-taupe-dark" strokeWidth={1.25} />
                </div>
                <p className="mt-3 font-serif text-3xl font-light text-charcoal">
                  {alerts.totalQuarantinedQty}
                </p>
              </Link>
            </div>
          </section>

          {/* Inventory & System Counts */}
          <section>
            <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.16em] text-taupe-dark">
              Inventory &amp; System Summary
            </p>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {statCards.map((card) => {
                const Icon = card.icon;
                const content = (
                  <div className="rounded-2xl border border-border-warm bg-white p-5 transition-colors hover:border-taupe">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                        {card.label}
                      </span>
                      <span className="flex h-9 w-9 items-center justify-center rounded-full border border-border-warm bg-beige text-taupe-dark">
                        <Icon className="h-4 w-4" strokeWidth={1.25} />
                      </span>
                    </div>
                    <p className="mt-3 font-serif text-3xl font-light text-charcoal">
                      {card.value}
                    </p>
                  </div>
                );

                return card.href ? (
                  <Link key={card.label} href={card.href} className="block">
                    {content}
                  </Link>
                ) : (
                  <div key={card.label}>{content}</div>
                );
              })}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
