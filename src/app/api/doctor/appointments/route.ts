import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handleAuthError, requireRole } from "@/lib/admin-permissions";
import type { AppointmentStatus } from "@/generated/prisma/client";

const ALLOWED_DOCTOR_STATUS = new Set<AppointmentStatus>([
  "CONFIRMED",
  "COMPLETED",
  "NO_SHOW",
]);

export async function GET() {
  try {
    const session = await requireRole(["DOCTOR", "ADMIN"]);

    const doctorProfile = await prisma.doctorProfile.findUnique({
      where: { userId: session.sub },
      select: { id: true, specialty: true },
    });

    if (session.role === "DOCTOR" && !doctorProfile) {
      return NextResponse.json({ appointments: [], doctorProfile: null });
    }

    const appointments = await prisma.appointment.findMany({
      where: doctorProfile ? { doctorId: doctorProfile.id } : {},
      orderBy: { startAt: "asc" },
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
            consumables: {
              include: {
                product: {
                  select: { id: true, name: true, unit: true },
                },
              },
            },
          },
        },
        treatmentSession: {
          select: { id: true, completedAt: true, notes: true },
        },
      },
    });

    return NextResponse.json({
      doctorProfile,
      appointments: appointments.map((a) => ({
        ...a,
        treatment: {
          ...a.treatment,
          price: Number(a.treatment.price),
        },
      })),
    });
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error("Failed to fetch doctor appointments:", error);
    return NextResponse.json(
      { error: "Failed to load assigned appointments." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await requireRole(["DOCTOR", "ADMIN"]);
    const body = await request.json();
    const id = typeof body?.id === "string" ? body.id.trim() : "";
    const status = body?.status as AppointmentStatus;

    if (!id || !ALLOWED_DOCTOR_STATUS.has(status)) {
      return NextResponse.json(
        { error: "Valid appointment id and status are required." },
        { status: 400 }
      );
    }

    const existing = await prisma.appointment.findUnique({
      where: { id },
      select: { id: true, doctorId: true },
    });
    if (!existing) {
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
      if (!doctorProfile || existing.doctorId !== doctorProfile.id) {
        return NextResponse.json(
          { error: "Forbidden: appointment is not assigned to you." },
          { status: 403 }
        );
      }
    }

    const updated = await prisma.appointment.update({
      where: { id },
      data: { status },
    });

    return NextResponse.json({ appointment: updated });
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error("Failed to update doctor appointment:", error);
    return NextResponse.json(
      { error: "Failed to update appointment." },
      { status: 500 }
    );
  }
}
