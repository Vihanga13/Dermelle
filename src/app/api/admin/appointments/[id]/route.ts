import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { AppointmentStatus } from "@/generated/prisma/client";
import {
  assertNoOverlappingAppointment,
  parseColomboSlot,
} from "@/lib/admin/appointments";
import {
  ADMIN_STAFF_ROLES,
  handleAuthError,
  requireRole,
} from "@/lib/admin-permissions";
import { recordAuditLog } from "@/lib/admin/audit";

const VALID_STATUSES = new Set<AppointmentStatus>([
  "PENDING",
  "CONFIRMED",
  "COMPLETED",
  "CANCELLED",
  "NO_SHOW",
]);

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const actor = await requireRole(ADMIN_STAFF_ROLES);
    const { id } = await context.params;
    const body = await request.json();

    const existing = await prisma.appointment.findUnique({
      where: { id },
      include: { treatment: { select: { durationMinutes: true } } },
    });
    if (!existing) {
      return NextResponse.json(
        { error: "Appointment not found." },
        { status: 404 }
      );
    }

    const nextStatus: AppointmentStatus = VALID_STATUSES.has(body?.status)
      ? body.status
      : existing.status;

    const adminNotes =
      body?.adminNotes !== undefined
        ? typeof body.adminNotes === "string"
          ? body.adminNotes.trim() || null
          : null
        : existing.adminNotes;

    let startAt = existing.startAt;
    let endAt = existing.endAt;
    const isReschedule =
      typeof body?.date === "string" &&
      body.date.trim() &&
      typeof body?.time === "string" &&
      body.time.trim();

    if (isReschedule) {
      const slot = parseColomboSlot(
        body.date.trim(),
        body.time.trim(),
        existing.treatment.durationMinutes
      );
      if (!slot) {
        return NextResponse.json(
          { error: "Invalid reschedule date or time." },
          { status: 400 }
        );
      }
      startAt = slot.startAt;
      endAt = slot.endAt;
    }

    const updated = await prisma.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(904201)`;
      if (
        (isReschedule ||
          nextStatus === "PENDING" ||
          nextStatus === "CONFIRMED") &&
        nextStatus !== "CANCELLED" &&
        nextStatus !== "NO_SHOW"
      ) {
        await assertNoOverlappingAppointment(tx, startAt, endAt, id);
      }

      const doctorId =
        body?.doctorId !== undefined
          ? typeof body.doctorId === "string" && body.doctorId.trim()
            ? body.doctorId.trim()
            : null
          : existing.doctorId;

      const updatedAppt = await tx.appointment.update({
        where: { id },
        data: {
          status: nextStatus,
          startAt,
          endAt,
          adminNotes,
          doctorId,
        },
        include: {
          customer: {
            select: { id: true, fullName: true, phone: true, email: true },
          },
          treatment: {
            select: {
              id: true,
              name: true,
              category: true,
              durationMinutes: true,
              price: true,
            },
          },
          doctor: {
            select: { id: true, user: { select: { name: true } } },
          },
          treatmentSession: { select: { id: true, completedAt: true } },
        },
      });

      if (doctorId !== existing.doctorId) {
        await recordAuditLog(
          {
            actor,
            action: "APPOINTMENT_REASSIGNED",
            entityType: "Appointment",
            entityId: id,
            summary: `Reassigned appointment from ${existing.doctorId ?? "unassigned"} to ${doctorId ?? "unassigned"}`,
            metadata: {
              previousDoctorId: existing.doctorId,
              newDoctorId: doctorId,
            },
          },
          tx
        );
      } else if (
        nextStatus !== existing.status ||
        startAt.getTime() !== existing.startAt.getTime()
      ) {
        await recordAuditLog(
          {
            actor,
            action: "APPOINTMENT_UPDATED",
            entityType: "Appointment",
            entityId: id,
            summary: `Updated appointment status (${existing.status} -> ${nextStatus})`,
            metadata: {
              previousStatus: existing.status,
              newStatus: nextStatus,
            },
          },
          tx
        );
      }

      return updatedAppt;
    });

    return NextResponse.json({
      appointment: {
        ...updated,
        treatment: {
          ...updated.treatment,
          price: Number(updated.treatment.price),
        },
      },
    });
  } catch (error) {
    if (error instanceof Error && error.message === "SLOT_CONFLICT") {
      return NextResponse.json(
        { error: "New time slot overlaps with an existing appointment." },
        { status: 409 }
      );
    }
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error("Failed to update appointment:", error);
    return NextResponse.json(
      { error: "Failed to update appointment." },
      { status: 500 }
    );
  }
}
