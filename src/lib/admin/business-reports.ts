import { prisma } from "@/lib/prisma";
import {
  getColomboDayBounds,
  getColomboMonthBounds,
  getColomboTodayStr,
} from "@/lib/admin/payments";
import type {
  AppointmentStatus,
  PaymentMethod,
} from "@/generated/prisma/client";

export type BusinessReportPeriod = "day" | "week" | "month";

export interface BusinessReportsData {
  period: BusinessReportPeriod;
  anchorDate: string;
  rangeLabel: string;
  accounting: {
    revenueEarned: number;
    completedSessionsCount: number;
    paymentsCollected: number;
    paymentReceiptsCount: number;
    outstandingBalance: number;
    unsettledSessionsCount: number;
    inventoryConsumptionCost: number;
    consumedUnits: number;
  };
  paymentMethodBreakdown: Array<{
    method: PaymentMethod;
    amount: number;
    count: number;
  }>;
  appointmentBreakdown: Array<{
    status: AppointmentStatus;
    count: number;
  }>;
  treatmentPopularity: Array<{
    treatmentId: string;
    name: string;
    category: string;
    sessionsCount: number;
    revenueEarned: number;
  }>;
  customers: {
    totalActive: number;
    newInPeriod: number;
    returningCount: number;
  };
  outstandingInvoices: Array<{
    sessionId: string;
    patientName: string;
    customerId: string | null;
    treatmentName: string;
    completedAt: string;
    totalFee: number;
    paidAmount: number;
    balance: number;
    paymentStatus: string;
  }>;
  inventorySummary: {
    usableValuation: number;
    quarantinedQty: number;
    damagedQty: number;
    topConsumedProducts: Array<{
      productId: string;
      name: string;
      unit: string;
      quantity: number;
      cost: number;
    }>;
  };
}

function getPeriodBounds(
  period: BusinessReportPeriod,
  anchorDate: string
): { start: Date; end: Date; rangeLabel: string } {
  const safeDate = /^\d{4}-\d{2}-\d{2}$/.test(anchorDate)
    ? anchorDate
    : getColomboTodayStr();

  if (period === "day") {
    const bounds = getColomboDayBounds(safeDate);
    return { ...bounds, rangeLabel: safeDate };
  }

  if (period === "week") {
    const { end } = getColomboDayBounds(safeDate);
    const start = new Date(end.getTime() - 7 * 24 * 60 * 60 * 1000);
    const startLabel = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Colombo",
    }).format(start);
    return { start, end, rangeLabel: `${startLabel} to ${safeDate}` };
  }

  const monthStr = safeDate.slice(0, 7);
  const bounds = getColomboMonthBounds(monthStr);
  return { ...bounds, rangeLabel: monthStr };
}

export async function getBusinessReports(
  period: BusinessReportPeriod = "month",
  anchorDateStr?: string
): Promise<BusinessReportsData> {
  const anchorDate =
    anchorDateStr && /^\d{4}-\d{2}-\d{2}$/.test(anchorDateStr)
      ? anchorDateStr
      : getColomboTodayStr();
  const { start, end, rangeLabel } = getPeriodBounds(period, anchorDate);

  const [
    periodSessions,
    periodPayments,
    unsettledSessions,
    periodAppointments,
    totalActiveCustomers,
    newCustomersInPeriod,
    customersWithVisits,
    consumptionMovements,
    allBatches,
  ] = await Promise.all([
    prisma.treatmentSession.findMany({
      where: { completedAt: { gte: start, lt: end } },
      select: {
        id: true,
        totalFee: true,
        treatmentId: true,
        treatment: { select: { name: true, category: true } },
      },
    }),
    prisma.payment.findMany({
      where: { paidAt: { gte: start, lt: end } },
      select: { amount: true, method: true },
    }),
    prisma.treatmentSession.findMany({
      where: { paymentStatus: { in: ["UNPAID", "PARTIALLY_PAID"] } },
      orderBy: { completedAt: "desc" },
      take: 50,
      select: {
        id: true,
        patientName: true,
        customerId: true,
        totalFee: true,
        paymentStatus: true,
        completedAt: true,
        treatment: { select: { name: true } },
        payments: { select: { amount: true } },
      },
    }),
    prisma.appointment.findMany({
      where: { startAt: { gte: start, lt: end } },
      select: { status: true },
    }),
    prisma.customer.count({ where: { isActive: true } }),
    prisma.customer.count({
      where: { isActive: true, createdAt: { gte: start, lt: end } },
    }),
    prisma.customer.findMany({
      where: { isActive: true },
      select: {
        _count: { select: { treatmentSessions: true, appointments: true } },
      },
    }),
    prisma.stockMovement.findMany({
      where: {
        type: "STOCK_OUT",
        createdAt: { gte: start, lt: end },
        OR: [
          { reference: { startsWith: "TX-" } },
          { reason: { startsWith: "Clinic treatment usage:" } },
        ],
      },
      select: {
        quantity: true,
        productId: true,
        product: { select: { name: true, unit: true, costPrice: true } },
        batch: { select: { unitCost: true } },
      },
    }),
    prisma.stockBatch.findMany({
      select: {
        remainingQty: true,
        quarantinedQty: true,
        damagedQty: true,
        unitCost: true,
      },
    }),
  ]);

  // 1. Revenue earned (treatments performed) & treatment popularity
  let revenueEarned = 0;
  const treatmentMap = new Map<
    string,
    {
      treatmentId: string;
      name: string;
      category: string;
      sessionsCount: number;
      revenueEarned: number;
    }
  >();
  for (const s of periodSessions) {
    const fee = Number(s.totalFee);
    revenueEarned += fee;
    const existing = treatmentMap.get(s.treatmentId);
    if (existing) {
      existing.sessionsCount += 1;
      existing.revenueEarned += fee;
    } else {
      treatmentMap.set(s.treatmentId, {
        treatmentId: s.treatmentId,
        name: s.treatment.name,
        category: s.treatment.category,
        sessionsCount: 1,
        revenueEarned: fee,
      });
    }
  }
  const treatmentPopularity = Array.from(treatmentMap.values()).sort(
    (a, b) => b.sessionsCount - a.sessionsCount || b.revenueEarned - a.revenueEarned
  );

  // 2. Payments collected & method breakdown
  let paymentsCollected = 0;
  const methodMap = new Map<PaymentMethod, { amount: number; count: number }>([
    ["CASH", { amount: 0, count: 0 }],
    ["CARD", { amount: 0, count: 0 }],
    ["BANK_TRANSFER", { amount: 0, count: 0 }],
    ["OTHER", { amount: 0, count: 0 }],
  ]);
  for (const p of periodPayments) {
    const amt = Number(p.amount);
    paymentsCollected += amt;
    const entry = methodMap.get(p.method)!;
    entry.amount += amt;
    entry.count += 1;
  }
  const paymentMethodBreakdown = Array.from(methodMap.entries()).map(
    ([method, stats]) => ({
      method,
      amount: Math.round(stats.amount * 100) / 100,
      count: stats.count,
    })
  );

  // 3. Outstanding balances (independent of period)
  let outstandingBalance = 0;
  const outstandingInvoices = unsettledSessions.map((s) => {
    const totalFee = Number(s.totalFee);
    const paidAmount = s.payments.reduce((sum, p) => sum + Number(p.amount), 0);
    const balance = Math.max(0, Math.round((totalFee - paidAmount) * 100) / 100);
    outstandingBalance += balance;
    return {
      sessionId: s.id,
      patientName: s.patientName,
      customerId: s.customerId,
      treatmentName: s.treatment.name,
      completedAt: s.completedAt.toISOString(),
      totalFee,
      paidAmount,
      balance,
      paymentStatus: s.paymentStatus,
    };
  });

  // 4. Appointment status breakdown
  const statusMap = new Map<AppointmentStatus, number>([
    ["PENDING", 0],
    ["CONFIRMED", 0],
    ["COMPLETED", 0],
    ["CANCELLED", 0],
    ["NO_SHOW", 0],
  ]);
  for (const a of periodAppointments) {
    statusMap.set(a.status, (statusMap.get(a.status) ?? 0) + 1);
  }
  const appointmentBreakdown = Array.from(statusMap.entries()).map(
    ([status, count]) => ({ status, count })
  );

  // 5. Returning customers (2+ sessions or 2+ appointments)
  const returningCount = customersWithVisits.filter(
    (c) => c._count.treatmentSessions >= 2 || c._count.appointments >= 2
  ).length;

  // 6. Inventory consumption cost & current valuation
  let inventoryConsumptionCost = 0;
  let consumedUnits = 0;
  const consumedProductMap = new Map<
    string,
    { productId: string; name: string; unit: string; quantity: number; cost: number }
  >();
  for (const m of consumptionMovements) {
    const qty = Math.abs(m.quantity);
    const unitCost = Number(m.batch?.unitCost ?? m.product.costPrice);
    const cost = qty * unitCost;
    consumedUnits += qty;
    inventoryConsumptionCost += cost;

    const existing = consumedProductMap.get(m.productId);
    if (existing) {
      existing.quantity += qty;
      existing.cost += cost;
    } else {
      consumedProductMap.set(m.productId, {
        productId: m.productId,
        name: m.product.name,
        unit: m.product.unit,
        quantity: qty,
        cost,
      });
    }
  }

  let usableValuation = 0;
  let quarantinedQty = 0;
  let damagedQty = 0;
  for (const b of allBatches) {
    usableValuation += b.remainingQty * Number(b.unitCost);
    quarantinedQty += b.quarantinedQty;
    damagedQty += b.damagedQty;
  }

  return {
    period,
    anchorDate,
    rangeLabel,
    accounting: {
      revenueEarned: Math.round(revenueEarned * 100) / 100,
      completedSessionsCount: periodSessions.length,
      paymentsCollected: Math.round(paymentsCollected * 100) / 100,
      paymentReceiptsCount: periodPayments.length,
      outstandingBalance: Math.round(outstandingBalance * 100) / 100,
      unsettledSessionsCount: unsettledSessions.length,
      inventoryConsumptionCost:
        Math.round(inventoryConsumptionCost * 100) / 100,
      consumedUnits,
    },
    paymentMethodBreakdown,
    appointmentBreakdown,
    treatmentPopularity,
    customers: {
      totalActive: totalActiveCustomers,
      newInPeriod: newCustomersInPeriod,
      returningCount,
    },
    outstandingInvoices,
    inventorySummary: {
      usableValuation: Math.round(usableValuation * 100) / 100,
      quarantinedQty,
      damagedQty,
      topConsumedProducts: Array.from(consumedProductMap.values())
        .sort((a, b) => b.cost - a.cost)
        .slice(0, 10),
    },
  };
}
