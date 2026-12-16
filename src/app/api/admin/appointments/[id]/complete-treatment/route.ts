import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { allocateFefoStockOut } from "@/lib/admin/fefo-stock-out";
import {
  CLINICAL_MANAGER_ROLES,
  handleAuthError,
  requireRole,
} from "@/lib/admin-permissions";
import { recordAuditLog } from "@/lib/admin/audit";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, context: RouteContext) {
  try {
    const session = await requireRole(CLINICAL_MANAGER_ROLES);

    const { id } = await context.params;
    const body = await request.json();
    const notes =
      typeof body?.notes === "string" ? body.notes.trim() || null : null;

    const appointment = await prisma.appointment.findUnique({
      where: { id },
      include: {
        customer: { select: { id: true, fullName: true, phone: true } },
        treatment: { select: { id: true, name: true, price: true } },
        treatmentSession: { select: { id: true } },
      },
    });

    if (!appointment) {
      return NextResponse.json(
        { error: "Appointment not found." },
        { status: 404 }
      );
    }

    if (appointment.treatmentSession) {
      return NextResponse.json(
        {
          error:
            "A treatment session has already been recorded for this appointment.",
        },
        { status: 409 }
      );
    }

    if (appointment.status === "CANCELLED" || appointment.status === "NO_SHOW") {
      return NextResponse.json(
        {
          error: `Cannot record treatment for a ${appointment.status.toLowerCase()} appointment.`,
        },
        { status: 400 }
      );
    }

    const totalFee =
      body?.totalFee !== undefined && Number.isFinite(Number(body.totalFee))
        ? Math.max(0, Number(body.totalFee))
        : Number(appointment.treatment.price);

    const usageMap = new Map<string, number>();
    if (Array.isArray(body?.usages)) {
      for (const item of body.usages) {
        const pid =
          typeof item?.productId === "string" ? item.productId.trim() : "";
        const qty = Number(item?.quantity);
        if (!pid) continue;
        if (!Number.isInteger(qty) || qty <= 0) {
          return NextResponse.json(
            {
              error:
                "Each consumed product quantity must be a positive whole number.",
            },
            { status: 400 }
          );
        }
        usageMap.set(pid, (usageMap.get(pid) ?? 0) + qty);
      }
    }

    const usageEntries = Array.from(usageMap.entries());
    const productLookup =
      usageEntries.length > 0
        ? await prisma.product.findMany({
            where: { id: { in: usageEntries.map(([pid]) => pid) } },
            select: { id: true, name: true },
          })
        : [];
    const nameById = new Map(productLookup.map((p) => [p.id, p.name]));

    const result = await prisma.$transaction(async (tx) => {
      // Double-check duplicate inside transaction
      const dup = await tx.treatmentSession.findUnique({
        where: { appointmentId: appointment.id },
        select: { id: true },
      });
      if (dup) {
        throw new Error("DUPLICATE_SESSION");
      }

      const completedSession = await tx.treatmentSession.create({
        data: {
          treatmentId: appointment.treatment.id,
          customerId: appointment.customer.id,
          appointmentId: appointment.id,
          patientName: appointment.customer.fullName,
          patientPhone: appointment.customer.phone,
          notes,
          totalFee,
          paymentStatus: totalFee <= 0 ? "PAID" : "UNPAID",
          performedById: session.sub,
          usages:
            usageEntries.length > 0
              ? {
                  create: usageEntries.map(([productId, quantity]) => ({
                    productId,
                    quantity,
                  })),
                }
              : undefined,
        },
      });

      for (const [productId, quantity] of usageEntries) {
        const productName = nameById.get(productId) ?? "Unknown product";
        await allocateFefoStockOut(tx, {
          productId,
          productName,
          quantity,
          reason: `Clinic treatment usage: ${appointment.treatment.name}`,
          reference: `TX-${completedSession.id.slice(-6).toUpperCase()}`,
          performedById: session.sub,
        });
      }

      await tx.appointment.update({
        where: { id: appointment.id },
        data: { status: "COMPLETED" },
      });

      await recordAuditLog(
        {
          actor: session,
          action: "TREATMENT_COMPLETED",
          entityType: "TreatmentSession",
          entityId: completedSession.id,
          summary: `Completed ${appointment.treatment.name} for ${appointment.customer.fullName}`,
          metadata: {
            appointmentId: appointment.id,
            treatmentId: appointment.treatment.id,
            totalFee,
          },
        },
        tx
      );

      return completedSession;
    });

    return NextResponse.json({ session: result }, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "DUPLICATE_SESSION") {
        return NextResponse.json(
          { error: "Treatment session already recorded for this appointment." },
          { status: 409 }
        );
      }
      if (error.message.startsWith("INSUFFICIENT_STOCK:")) {
        const [, avail, name] = error.message.split(":");
        return NextResponse.json(
          {
            error: `Insufficient usable stock for "${name}" (Available: ${avail}).`,
          },
          { status: 409 }
        );
      }
      if (error.message === "CONCURRENCY_CONFLICT") {
        return NextResponse.json(
          { error: "Stock changed concurrently. Please retry." },
          { status: 409 }
        );
      }
    }
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error("Appointment treatment completion failed:", error);
    return NextResponse.json(
      { error: "Failed to complete treatment for appointment." },
      { status: 500 }
    );
  }
}
