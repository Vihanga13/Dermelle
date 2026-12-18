import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/admin/session";
import {
  assertNoOverlappingAppointment,
  parseColomboSlot,
} from "@/lib/admin/appointments";
import { treatments as staticTreatments } from "@/data/treatments";

export async function POST(request: NextRequest) {
  try {
    const authSession = await getAuthSession();
    if (!authSession) {
      return NextResponse.json(
        { error: "Please sign in as a patient to submit an appointment." },
        { status: 401 }
      );
    }
    if (authSession.role !== "CUSTOMER") {
      return NextResponse.json(
        { error: "Only patient accounts can submit online bookings." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const treatmentRef =
      typeof body?.treatmentId === "string" ? body.treatmentId.trim() : "";
    const date = typeof body?.date === "string" ? body.date.trim() : "";
    const time = typeof body?.time === "string" ? body.time.trim() : "";
    const specialistName =
      typeof body?.specialistName === "string"
        ? body.specialistName.trim() || null
        : null;
    const customerNotes =
      typeof body?.notes === "string" ? body.notes.trim() || null : null;

    if (!treatmentRef || !date || !time) {
      return NextResponse.json(
        { error: "Treatment, date, and time are required." },
        { status: 400 }
      );
    }

    // Resolve Treatment in DB by id or slug; auto-create from static catalog if needed
    let treatment = await prisma.treatment.findFirst({
      where: {
        OR: [{ id: treatmentRef }, { slug: treatmentRef }],
      },
    });

    if (!treatment) {
      const staticItem = staticTreatments.find((t) => t.id === treatmentRef);
      if (!staticItem) {
        return NextResponse.json(
          { error: "Selected treatment was not found." },
          { status: 404 }
        );
      }
      const parsedDuration = parseInt(staticItem.duration, 10) || 45;
      const parsedPrice =
        Number(staticItem.priceLabel.replace(/[^0-9.]/g, "")) || 0;
      treatment = await prisma.treatment.create({
        data: {
          name: staticItem.title,
          slug: staticItem.id,
          category: staticItem.category.toUpperCase(),
          durationMinutes: parsedDuration,
          price: parsedPrice,
          description: staticItem.summary,
          isActive: true,
        },
      });
    }

    const slot = parseColomboSlot(date, time, treatment.durationMinutes);
    if (!slot) {
      return NextResponse.json(
        { error: "Invalid booking date or time." },
        { status: 400 }
      );
    }

    const appointment = await prisma.$transaction(async (tx) => {
      // Serialize concurrent slot checks to prevent double-booking race conditions
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(904201)`;

      // Derive customer identity strictly from verified server-side session
      let customer = await tx.customer.findUnique({
        where: { userId: authSession.sub },
      });

      if (!customer) {
        customer = await tx.customer.create({
          data: {
            userId: authSession.sub,
            fullName: authSession.name,
            email: authSession.email,
            phone: "",
            isActive: true,
          },
        });
      }

      // Prevent duplicate submission for the same customer & slot
      const duplicate = await tx.appointment.findFirst({
        where: {
          customerId: customer.id,
          treatmentId: treatment.id,
          startAt: slot.startAt,
          status: { in: ["PENDING", "CONFIRMED"] },
        },
        select: { id: true },
      });
      if (duplicate) {
        throw new Error("DUPLICATE_BOOKING");
      }

      await assertNoOverlappingAppointment(tx, slot.startAt, slot.endAt);

      return tx.appointment.create({
        data: {
          customerId: customer.id,
          treatmentId: treatment.id,
          specialistName,
          startAt: slot.startAt,
          endAt: slot.endAt,
          status: "PENDING",
          customerNotes,
          source: "ONLINE",
        },
        select: {
          id: true,
          startAt: true,
          endAt: true,
          status: true,
        },
      });
    });

    return NextResponse.json({ appointment }, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "SLOT_CONFLICT") {
        return NextResponse.json(
          { error: "This time slot is no longer available. Please pick another." },
          { status: 409 }
        );
      }
      if (error.message === "DUPLICATE_BOOKING") {
        return NextResponse.json(
          { error: "You have already submitted a booking for this time slot." },
          { status: 409 }
        );
      }
    }
    console.error("Online booking failed:", error);
    return NextResponse.json(
      { error: "Failed to submit booking request." },
      { status: 500 }
    );
  }
}
