import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { AppointmentStatus, Prisma } from "@/generated/prisma/client";
import {
  assertNoOverlappingAppointment,
  parseColomboSlot,
} from "@/lib/admin/appointments";
import {
  ADMIN_STAFF_ROLES,
  handleAuthError,
  requireRole,
} from "@/lib/admin-permissions";

const VALID_STATUSES = new Set<AppointmentStatus>([
  "PENDING",
  "CONFIRMED",
  "COMPLETED",
  "CANCELLED",
  "NO_SHOW",
]);

function getWindowBounds(view: string, dateStr: string) {
  const base = /^\d{4}-\d{2}-\d{2}$/.test(dateStr)
    ? new Date(`${dateStr}T00:00:00+05:30`)
    : new Date();
  const start = new Date(base);
  const end = new Date(base);

  if (view === "day") {
    end.setDate(end.getDate() + 1);
  } else if (view === "week") {
    const day = start.getDay();
    const diffToMon = day === 0 ? -6 : 1 - day;
    start.setDate(start.getDate() + diffToMon);
    end.setTime(start.getTime());
    end.setDate(end.getDate() + 7);
  } else {
    start.setDate(1);
    end.setTime(start.getTime());
    end.setMonth(end.getMonth() + 1);
  }
  return { start, end };
}

export async function GET(request: NextRequest) {
  try {
    await requireRole(ADMIN_STAFF_ROLES);
    const sp = request.nextUrl.searchParams;
    const view = sp.get("view") || "week";
    const date = sp.get("date") || new Date().toISOString().slice(0, 10);
    const status = sp.get("status")?.trim() || "";
    const q = sp.get("q")?.trim() || "";

    const { start, end } = getWindowBounds(view, date);

    const where: Prisma.AppointmentWhereInput = {
      startAt: { gte: start, lt: end },
    };

    if (status && VALID_STATUSES.has(status as AppointmentStatus)) {
      where.status = status as AppointmentStatus;
    }

    if (q) {
      where.OR = [
        { customer: { fullName: { contains: q, mode: "insensitive" } } },
        { customer: { phone: { contains: q, mode: "insensitive" } } },
        { treatment: { name: { contains: q, mode: "insensitive" } } },
      ];
    }

    const appointments = await prisma.appointment.findMany({
      where,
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
          },
        },
        doctor: {
          select: { id: true, user: { select: { name: true } } },
        },
        treatmentSession: {
          select: { id: true, completedAt: true },
        },
      },
    });

    return NextResponse.json({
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
    console.error("Failed to fetch appointments:", error);
    return NextResponse.json(
      { error: "Failed to load appointments." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireRole(ADMIN_STAFF_ROLES);
    const body = await request.json();
    const customerId =
      typeof body?.customerId === "string" ? body.customerId.trim() : "";
    const treatmentId =
      typeof body?.treatmentId === "string" ? body.treatmentId.trim() : "";
    const date = typeof body?.date === "string" ? body.date.trim() : "";
    const time = typeof body?.time === "string" ? body.time.trim() : "";
    const specialistName =
      typeof body?.specialistName === "string"
        ? body.specialistName.trim() || null
        : null;
    const customerNotes =
      typeof body?.customerNotes === "string"
        ? body.customerNotes.trim() || null
        : null;
    const adminNotes =
      typeof body?.adminNotes === "string"
        ? body.adminNotes.trim() || null
        : null;
    const status: AppointmentStatus = VALID_STATUSES.has(body?.status)
      ? body.status
      : "CONFIRMED";

    if (!customerId || !treatmentId || !date || !time) {
      return NextResponse.json(
        { error: "Customer, treatment, date, and time are required." },
        { status: 400 }
      );
    }

    const [treatment, customer] = await Promise.all([
      prisma.treatment.findUnique({
        where: { id: treatmentId },
        select: { id: true, durationMinutes: true },
      }),
      prisma.customer.findUnique({
        where: { id: customerId },
        select: { id: true },
      }),
    ]);
    if (!customer) {
      return NextResponse.json(
        { error: "Customer not found." },
        { status: 404 }
      );
    }
    if (!treatment) {
      return NextResponse.json(
        { error: "Treatment not found." },
        { status: 404 }
      );
    }

    const slot = parseColomboSlot(date, time, treatment.durationMinutes);
    if (!slot) {
      return NextResponse.json(
        { error: "Invalid date or time format." },
        { status: 400 }
      );
    }

    const created = await prisma.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(904201)`;
      await assertNoOverlappingAppointment(tx, slot.startAt, slot.endAt);
      return tx.appointment.create({
        data: {
          customerId,
          treatmentId,
          specialistName,
          startAt: slot.startAt,
          endAt: slot.endAt,
          status,
          customerNotes,
          adminNotes,
          source: "ADMIN",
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
    });

    return NextResponse.json(
      {
        appointment: {
          ...created,
          treatment: {
            ...created.treatment,
            price: Number(created.treatment.price),
          },
        },
      },
      { status: 201 }
    );
  } catch (error) {
      if (error instanceof Error && error.message === "SLOT_CONFLICT") {
        return NextResponse.json(
          { error: "This time slot overlaps with an existing appointment." },
          { status: 409 }
        );
      }
      const authRes = handleAuthError(error);
      if (authRes) return authRes;
      console.error("Failed to create appointment:", error);
    return NextResponse.json(
      { error: "Failed to create appointment." },
      { status: 500 }
    );
  }
}
