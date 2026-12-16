import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { allocateFefoStockOut } from "@/lib/admin/fefo-stock-out";
import { handleAuthError, requireRole } from "@/lib/admin-permissions";
import { recordAuditLog } from "@/lib/admin/audit";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, context: RouteContext) {
  try {
    const session = await requireRole(["DOCTOR", "ADMIN"]);
    const { id } = await context.params;
    const body = await request.json();
    const notes =
      typeof body?.notes === "string" ? body.notes.trim() || null : null;

    const appointment = await prisma.appointment.findUnique({
      where: { id },
      include: {
        customer: { select: { id: true, fullName: true, phone: true } },
        treatment: {
          include: {
            consumables: {
              include: { product: { select: { id: true, name: true } } },
            },
          },
        },
        treatmentSession: { select: { id: true } },
      },
    });

    if (!appointment) {
      return NextResponse.json(
        { error: "Appointment not found." },
        { status: 404 }
      );
    }

    if (session.role === "DOCTOR") {
      const doctorProfile = await prisma.doctorProfile.findUnique({
        where: { userId: session.sub },
        select: { id: true },
      });
      if (!doctorProfile || appointment.doctorId !== doctorProfile.id) {
        return NextResponse.json(
          { error: "Forbidden: appointment is not assigned to you." },
          { status: 403 }
        );
      }
    }

    if (appointment.treatmentSession) {
      return NextResponse.json(
        { error: "Treatment session already recorded for this appointment." },
        { status: 409 }
      );
    }

    const totalFee = Number(appointment.treatment.price);
    const usages = appointment.treatment.consumables.map((c) => ({
      productId: c.productId,
      productName: c.product.name,
      quantity: c.defaultQty,
    }));

    const completed = await prisma.$transaction(async (tx) => {
      const dup = await tx.treatmentSession.findUnique({
        where: { appointmentId: appointment.id },
        select: { id: true },
      });
      if (dup) throw new Error("DUPLICATE_SESSION");

      const created = await tx.treatmentSession.create({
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
            usages.length > 0
              ? {
                  create: usages.map((u) => ({
                    productId: u.productId,
                    quantity: u.quantity,
                  })),
                }
              : undefined,
        },
      });

      for (const u of usages) {
        await allocateFefoStockOut(tx, {
          productId: u.productId,
          productName: u.productName,
          quantity: u.quantity,
          reason: `Clinic treatment usage: ${appointment.treatment.name}`,
          reference: `TX-${created.id.slice(-6).toUpperCase()}`,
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
          entityId: created.id,
          summary: `Doctor completed ${appointment.treatment.name} for ${appointment.customer.fullName}`,
          metadata: {
            appointmentId: appointment.id,
            treatmentId: appointment.treatment.id,
            totalFee,
          },
        },
        tx
      );

      return created;
    });

    return NextResponse.json({ session: completed }, { status: 201 });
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
          { error: `Insufficient stock for "${name}" (Available: ${avail}).` },
          { status: 409 }
        );
      }
    }
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error("Doctor treatment completion failed:", error);
    return NextResponse.json(
      { error: "Failed to record treatment." },
      { status: 500 }
    );
  }
}
