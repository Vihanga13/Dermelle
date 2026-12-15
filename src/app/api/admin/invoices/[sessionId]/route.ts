import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/admin/session";
import { formatInvoiceNumber } from "@/lib/admin/payments";

interface RouteContext {
  params: Promise<{ sessionId: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { sessionId } = await context.params;
    const treatmentSession = await prisma.treatmentSession.findUnique({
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
        appointment: {
          select: { id: true, startAt: true, endAt: true, status: true },
        },
        performedBy: { select: { id: true, name: true } },
        usages: {
          include: {
            product: { select: { id: true, name: true, unit: true } },
          },
        },
        payments: {
          orderBy: { paidAt: "asc" },
          include: {
            recordedBy: { select: { id: true, name: true } },
          },
        },
      },
    });

    if (!treatmentSession) {
      return NextResponse.json(
        { error: "Treatment session invoice not found." },
        { status: 404 }
      );
    }

    const totalFee = Number(treatmentSession.totalFee);
    const paidAmount = treatmentSession.payments.reduce(
      (sum, p) => sum + Number(p.amount),
      0
    );
    const balance = Math.max(0, Math.round((totalFee - paidAmount) * 100) / 100);

    return NextResponse.json({
      invoiceNumber: formatInvoiceNumber(treatmentSession.id),
      session: {
        ...treatmentSession,
        totalFee,
        paidAmount,
        balance,
        payments: treatmentSession.payments.map((p) => ({
          ...p,
          amount: Number(p.amount),
        })),
      },
    });
  } catch (error) {
    console.error("Failed to fetch invoice:", error);
    return NextResponse.json(
      { error: "Failed to load invoice." },
      { status: 500 }
    );
  }
}
