import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handleAuthError, requireRole } from "@/lib/admin-permissions";
import {
  assertNoOverlappingAppointment,
  parseColomboSlot,
} from "@/lib/admin/appointments";

export async function GET() {
  try {
    const session = await requireRole(["CUSTOMER"]);
    const customer = await prisma.customer.findUnique({
      where: { userId: session.sub },
      select: { id: true },
    });

    if (!customer) {
      return NextResponse.json({ appointments: [] });
    }

    const appointments = await prisma.appointment.findMany({
      where: { customerId: customer.id },
      orderBy: { startAt: "desc" },
      include: {
        treatment: {
          select: { id: true, name: true, durationMinutes: true, price: true },
        },
        doctor: {
          include: { user: { select: { name: true } } },
        },
      },
    });

    return NextResponse.json({
      appointments: appointments.map((a) => ({
        ...a,
        treatment: { ...a.treatment, price: Number(a.treatment.price) },
      })),
    });
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error("Failed to fetch customer appointments:", error);
    return NextResponse.json(
      { error: "Failed to load your appointments." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await requireRole(["CUSTOMER"]);
    const customer = await prisma.customer.findUnique({
      where: { userId: session.sub },
      select: { id: true },
    });
    if (!customer) {
      return NextResponse.json(
        { error: "Customer profile not found." },
        { status: 404 }
      );
    }

    const body = await request.json();
    const id = typeof body?.id === "string" ? body.id.trim() : "";
    const action = body?.action as "CANCEL" | "RESCHEDULE";

    if (!id || (action !== "CANCEL" && action !== "RESCHEDULE")) {
      return NextResponse.json(
        { error: "Valid appointment id and action are required." },
        { status: 400 }
      );
    }

    const existing = await prisma.appointment.findUnique({
      where: { id },
      include: { treatment: { select: { durationMinutes: true } } },
    });

    if (!existing || existing.customerId !== customer.id) {
      return NextResponse.json(
        { error: "Appointment not found." },
        { status: 404 }
      );
    }

    if (existing.status !== "PENDING" && existing.status !== "CONFIRMED") {
      return NextResponse.json(
        { error: "Only pending or confirmed appointments can be modified." },
        { status: 409 }
      );
    }

    const TWO_HOURS_MS = 2 * 60 * 60 * 1000;
    if (existing.startAt.getTime() - Date.now() < TWO_HOURS_MS) {
      return NextResponse.json(
        {
          error:
            "Appointments within 2 hours of start time cannot be modified online. Please call +94 76 449 0954.",
        },
        { status: 409 }
      );
    }

    if (action === "CANCEL") {
      const updated = await prisma.appointment.update({
        where: { id },
        data: { status: "CANCELLED" },
      });
      return NextResponse.json({ appointment: updated });
    }

    const date = typeof body?.date === "string" ? body.date.trim() : "";
    const time = typeof body?.time === "string" ? body.time.trim() : "";
    const parsed = parseColomboSlot(
      date,
      time,
      existing.treatment.durationMinutes
    );
    if (!parsed) {
      return NextResponse.json(
        { error: "Valid new date and time are required." },
        { status: 400 }
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      await assertNoOverlappingAppointment(
        tx,
        parsed.startAt,
        parsed.endAt,
        existing.id
      );
      return tx.appointment.update({
        where: { id: existing.id },
        data: {
          startAt: parsed.startAt,
          endAt: parsed.endAt,
          status: "PENDING",
        },
      });
    });

    return NextResponse.json({ appointment: updated });
  } catch (error) {
    if (error instanceof Error && error.message === "SLOT_CONFLICT") {
      return NextResponse.json(
        { error: "That time slot is already booked. Please choose another." },
        { status: 409 }
      );
    }
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error("Failed to update customer appointment:", error);
    return NextResponse.json(
      { error: "Failed to update appointment." },
      { status: 500 }
    );
  }
}
