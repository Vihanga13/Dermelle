import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/admin/session";
import {
  getInventoryAlerts,
  type InventoryAlertsData,
} from "@/lib/admin/inventory-alerts";
import {
  getColomboDayBounds,
  getColomboMonthBounds,
  getColomboTodayStr,
} from "@/lib/admin/payments";
import {
  AdminDashboardShell,
  type AdminDashboardStats,
  type ClinicKpiData,
} from "@/components/admin/AdminDashboardShell";

export default async function AdminDashboardPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  let dbReady = true;
  let stats: AdminDashboardStats = {
    products: 0,
    categories: 0,
    suppliers: 0,
    batches: 0,
    movements: 0,
    users: 0,
  };
  let alertsSummary: InventoryAlertsData["summary"] = {
    expiredBatchesCount: 0,
    expiring7Count: 0,
    expiring30Count: 0,
    expiring60Count: 0,
    nearExpiryCount: 0,
    lowStockCount: 0,
    totalQuarantinedQty: 0,
    totalDamagedQty: 0,
  };
  let clinicKpis: ClinicKpiData = {
    todayAppointmentsCount: 0,
    todayPendingCount: 0,
    todayConfirmedCount: 0,
    todayCollectionsTotal: 0,
    todayCollectionsCount: 0,
    totalCustomersCount: 0,
    newCustomersThisMonth: 0,
    outstandingBalancesTotal: 0,
    unsettledSessionsCount: 0,
    todaySchedule: [],
  };

  try {
    const todayStr = getColomboTodayStr();
    const { start: dayStart, end: dayEnd } = getColomboDayBounds(todayStr);
    const { start: monthStart, end: monthEnd } = getColomboMonthBounds(
      todayStr.slice(0, 7)
    );

    const [
      products,
      categories,
      suppliers,
      batches,
      movements,
      users,
      alertsData,
      todayAppointments,
      todayPayments,
      totalCustomersCount,
      newCustomersThisMonth,
      unsettledSessions,
    ] = await Promise.all([
      prisma.product.count(),
      prisma.category.count(),
      prisma.supplier.count(),
      prisma.stockBatch.count(),
      prisma.stockMovement.count(),
      prisma.user.count(),
      getInventoryAlerts(),
      prisma.appointment.findMany({
        where: { startAt: { gte: dayStart, lt: dayEnd } },
        orderBy: { startAt: "asc" },
        include: {
          customer: { select: { id: true, fullName: true, phone: true } },
          treatment: { select: { name: true } },
        },
      }),
      prisma.payment.findMany({
        where: { paidAt: { gte: dayStart, lt: dayEnd } },
        select: { amount: true },
      }),
      prisma.customer.count({ where: { isActive: true } }),
      prisma.customer.count({
        where: { isActive: true, createdAt: { gte: monthStart, lt: monthEnd } },
      }),
      prisma.treatmentSession.findMany({
        where: { paymentStatus: { in: ["UNPAID", "PARTIALLY_PAID"] } },
        select: {
          totalFee: true,
          payments: { select: { amount: true } },
        },
      }),
    ]);

    stats = { products, categories, suppliers, batches, movements, users };
    alertsSummary = alertsData.summary;

    const todayCollectionsTotal = todayPayments.reduce(
      (sum, p) => sum + Number(p.amount),
      0
    );

    let outstandingBalancesTotal = 0;
    for (const s of unsettledSessions) {
      const paid = s.payments.reduce((acc, p) => acc + Number(p.amount), 0);
      outstandingBalancesTotal += Math.max(0, Number(s.totalFee) - paid);
    }

    clinicKpis = {
      todayAppointmentsCount: todayAppointments.length,
      todayPendingCount: todayAppointments.filter(
        (a) => a.status === "PENDING"
      ).length,
      todayConfirmedCount: todayAppointments.filter(
        (a) => a.status === "CONFIRMED"
      ).length,
      todayCollectionsTotal,
      todayCollectionsCount: todayPayments.length,
      totalCustomersCount,
      newCustomersThisMonth,
      outstandingBalancesTotal:
        Math.round(outstandingBalancesTotal * 100) / 100,
      unsettledSessionsCount: unsettledSessions.length,
      todaySchedule: todayAppointments.map((a) => ({
        id: a.id,
        startAt: a.startAt.toISOString(),
        status: a.status,
        customerId: a.customer.id,
        customerName: a.customer.fullName,
        customerPhone: a.customer.phone,
        treatmentName: a.treatment.name,
      })),
    };
  } catch {
    dbReady = false;
  }

  return (
    <AdminDashboardShell
      user={session}
      stats={stats}
      alerts={alertsSummary}
      clinicKpis={clinicKpis}
      dbReady={dbReady}
    />
  );
}
