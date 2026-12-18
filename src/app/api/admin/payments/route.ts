import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  ADMIN_STAFF_ROLES,
  handleAuthError,
  requireRole,
} from "@/lib/admin-permissions";
import { recordAuditLog } from "@/lib/admin/audit";
import {
  computePaymentStatus,
  generateReceiptNumber,
  getColomboDayBounds,
  getColomboMonthBounds,
  getColomboTodayStr,
} from "@/lib/admin/payments";
import type { PaymentMethod, PaymentStatus } from "@/generated/prisma/client";

const VALID_METHODS = new Set<PaymentMethod>([
  "CASH",
  "BANK_TRANSFER",
  "CARD",
  "OTHER",
]);

const VALID_STATUSES = new Set<PaymentStatus>([
  "UNPAID",
  "PARTIALLY_PAID",
  "PAID",
]);

export async function GET(request: NextRequest) {
  try {
    await requireRole(ADMIN_STAFF_ROLES);

    const { searchParams } = new URL(request.url);
    const dateParam = searchParams.get("date") || getColomboTodayStr();
    const monthParam = searchParams.get("month") || dateParam.slice(0, 7);
    const period = searchParams.get("period") || "all";
    const methodParam = searchParams.get("method") || "";
    const statusParam = searchParams.get("status") || "";
    const q = (searchParams.get("q") || "").trim();

    const dayBounds = getColomboDayBounds(dateParam);
    const monthBounds = getColomboMonthBounds(monthParam);

    const paymentWhere: Record<string, unknown> = {};
    if (period === "day") {
      paymentWhere.paidAt = { gte: dayBounds.start, lt: dayBounds.end };
    } else if (period === "month") {
      paymentWhere.paidAt = { gte: monthBounds.start, lt: monthBounds.end };
    }

    if (VALID_METHODS.has(methodParam as PaymentMethod)) {
      paymentWhere.method = methodParam as PaymentMethod;
    }

    if (q) {
      paymentWhere.OR = [
        { receiptNumber: { contains: q, mode: "insensitive" } },
        { reference: { contains: q, mode: "insensitive" } },
        { session: { patientName: { contains: q, mode: "insensitive" } } },
        {
          session: {
            treatment: { name: { contains: q, mode: "insensitive" } },
          },
        },
      ];
    }

    const sessionWhere: Record<string, unknown> = {};
    if (VALID_STATUSES.has(statusParam as PaymentStatus)) {
      sessionWhere.paymentStatus = statusParam as PaymentStatus;
    }
    if (q) {
      sessionWhere.OR = [
        { patientName: { contains: q, mode: "insensitive" } },
        { patientPhone: { contains: q, mode: "insensitive" } },
        { treatment: { name: { contains: q, mode: "insensitive" } } },
      ];
    }

    const [
      payments,
      sessionsRaw,
      dayPayments,
      monthPayments,
      allUnsettledSessions,
    ] = await Promise.all([
      prisma.payment.findMany({
        where: paymentWhere,
        orderBy: { paidAt: "desc" },
        take: 100,
        include: {
          session: {
            select: {
              id: true,
              patientName: true,
              patientPhone: true,
              totalFee: true,
              paymentStatus: true,
              completedAt: true,
              treatment: { select: { id: true, name: true } },
            },
          },
          customer: { select: { id: true, fullName: true, phone: true } },
          recordedBy: { select: { id: true, name: true } },
        },
      }),
      prisma.treatmentSession.findMany({
        where: sessionWhere,
        orderBy: { completedAt: "desc" },
        take: 100,
        include: {
          treatment: { select: { id: true, name: true, category: true } },
          customer: { select: { id: true, fullName: true, phone: true } },
          payments: {
            orderBy: { paidAt: "desc" },
            select: {
              id: true,
              receiptNumber: true,
              amount: true,
              method: true,
              paidAt: true,
            },
          },
        },
      }),
      prisma.payment.findMany({
        where: { paidAt: { gte: dayBounds.start, lt: dayBounds.end } },
        select: { amount: true, method: true },
      }),
      prisma.payment.findMany({
        where: { paidAt: { gte: monthBounds.start, lt: monthBounds.end } },
        select: { amount: true, method: true },
      }),
      prisma.treatmentSession.findMany({
        where: { paymentStatus: { in: ["UNPAID", "PARTIALLY_PAID"] } },
        select: {
          totalFee: true,
          paymentStatus: true,
          payments: { select: { amount: true } },
        },
      }),
    ]);

    const sessions = sessionsRaw.map((s) => {
      const totalFee = Number(s.totalFee);
      const paidAmount = s.payments.reduce((sum, p) => sum + Number(p.amount), 0);
      const balance = Math.max(0, Math.round((totalFee - paidAmount) * 100) / 100);
      return {
        ...s,
        totalFee,
        paidAmount,
        balance,
        payments: s.payments.map((p) => ({
          ...p,
          amount: Number(p.amount),
        })),
      };
    });

    const dailyTotal = dayPayments.reduce((s, p) => s + Number(p.amount), 0);
    const monthlyTotal = monthPayments.reduce((s, p) => s + Number(p.amount), 0);

    const byMethod: Record<PaymentMethod, number> = {
      CASH: 0,
      CARD: 0,
      BANK_TRANSFER: 0,
      OTHER: 0,
    };
    const sourceForBreakdown =
      period === "day" ? dayPayments : monthPayments;
    for (const p of sourceForBreakdown) {
      byMethod[p.method] += Number(p.amount);
    }

    let totalOutstanding = 0;
    let unpaidCount = 0;
    let partiallyPaidCount = 0;
    for (const s of allUnsettledSessions) {
      const paid = s.payments.reduce((acc, p) => acc + Number(p.amount), 0);
      const bal = Math.max(0, Number(s.totalFee) - paid);
      totalOutstanding += bal;
      if (s.paymentStatus === "UNPAID") unpaidCount += 1;
      if (s.paymentStatus === "PARTIALLY_PAID") partiallyPaidCount += 1;
    }

    return NextResponse.json({
      date: dateParam,
      month: monthParam,
      summary: {
        dailyTotal,
        dailyCount: dayPayments.length,
        monthlyTotal,
        monthlyCount: monthPayments.length,
        totalOutstanding: Math.round(totalOutstanding * 100) / 100,
        unpaidCount,
        partiallyPaidCount,
        byMethod,
      },
      sessions,
      payments: payments.map((p) => ({
        ...p,
        amount: Number(p.amount),
        session: {
          ...p.session,
          totalFee: Number(p.session.totalFee),
        },
      })),
    });
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error("Failed to fetch payments:", error);
    return NextResponse.json(
      { error: "Failed to load payments and invoices." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await requireRole(ADMIN_STAFF_ROLES);

    const body = await request.json();
    const sessionId =
      typeof body?.sessionId === "string" ? body.sessionId.trim() : "";
    const amount = Number(body?.amount);
    const method = body?.method as PaymentMethod;
    const reference =
      typeof body?.reference === "string" ? body.reference.trim() || null : null;
    const notes =
      typeof body?.notes === "string" ? body.notes.trim() || null : null;
    const paidAtInput =
      typeof body?.paidAt === "string" && body.paidAt.trim()
        ? new Date(body.paidAt)
        : new Date();

    if (!sessionId) {
      return NextResponse.json(
        { error: "Treatment session is required." },
        { status: 400 }
      );
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json(
        { error: "Payment amount must be greater than 0." },
        { status: 400 }
      );
    }
    if (!VALID_METHODS.has(method)) {
      return NextResponse.json(
        { error: "Invalid payment method." },
        { status: 400 }
      );
    }
    if (Number.isNaN(paidAtInput.getTime())) {
      return NextResponse.json(
        { error: "Invalid payment date." },
        { status: 400 }
      );
    }

    const roundedAmount = Math.round(amount * 100) / 100;

    const result = await prisma.$transaction(async (tx) => {
      // Lock the session row to serialize concurrent payments / retries on the same invoice
      await tx.$queryRaw`SELECT id FROM "TreatmentSession" WHERE id = ${sessionId} FOR UPDATE`;

      const treatmentSession = await tx.treatmentSession.findUnique({
        where: { id: sessionId },
        include: {
          payments: { select: { amount: true } },
        },
      });

      if (!treatmentSession) {
        throw new Error("SESSION_NOT_FOUND");
      }

      const totalFee = Number(treatmentSession.totalFee);
      const existingPaid = treatmentSession.payments.reduce(
        (sum, p) => sum + Number(p.amount),
        0
      );
      const remainingBalance =
        Math.round((totalFee - existingPaid) * 100) / 100;

      if (remainingBalance <= 0) {
        throw new Error("ALREADY_PAID");
      }

      if (roundedAmount > remainingBalance + 0.001) {
        throw new Error(`EXCEEDS_BALANCE:${remainingBalance}`);
      }

      const payment = await tx.payment.create({
        data: {
          receiptNumber: generateReceiptNumber(),
          sessionId: treatmentSession.id,
          customerId: treatmentSession.customerId,
          amount: roundedAmount,
          method,
          reference,
          notes,
          paidAt: paidAtInput,
          recordedById: admin.sub,
        },
        include: {
          recordedBy: { select: { id: true, name: true } },
        },
      });

      const newPaidTotal = existingPaid + roundedAmount;
      const nextStatus = computePaymentStatus(totalFee, newPaidTotal);
      const nextBalance = Math.max(
        0,
        Math.round((totalFee - newPaidTotal) * 100) / 100
      );

      await tx.treatmentSession.update({
        where: { id: treatmentSession.id },
        data: { paymentStatus: nextStatus },
      });

      await recordAuditLog(
        {
          actor: admin,
          action: "PAYMENT_RECORDED",
          entityType: "Payment",
          entityId: payment.id,
          summary: `Recorded ${method} payment of LKR ${roundedAmount.toFixed(2)} (${payment.receiptNumber})`,
          metadata: {
            sessionId: treatmentSession.id,
            amount: roundedAmount,
            method,
            receiptNumber: payment.receiptNumber,
            paymentStatus: nextStatus,
          },
        },
        tx
      );

      return {
        payment: { ...payment, amount: Number(payment.amount) },
        paymentStatus: nextStatus,
        paidAmount: newPaidTotal,
        balance: nextBalance,
      };
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "SESSION_NOT_FOUND") {
        return NextResponse.json(
          { error: "Treatment session not found." },
          { status: 404 }
        );
      }
      if (error.message === "ALREADY_PAID") {
        return NextResponse.json(
          { error: "This treatment session is already fully paid." },
          { status: 409 }
        );
      }
      if (error.message.startsWith("EXCEEDS_BALANCE:")) {
        const [, bal] = error.message.split(":");
        return NextResponse.json(
          {
            error: `Payment exceeds remaining balance (LKR ${Number(bal).toLocaleString("en-LK", { minimumFractionDigits: 2 })}).`,
          },
          { status: 400 }
        );
      }
    }
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error("Failed to record payment:", error);
    return NextResponse.json(
      { error: "Failed to record payment." },
      { status: 500 }
    );
  }
}
