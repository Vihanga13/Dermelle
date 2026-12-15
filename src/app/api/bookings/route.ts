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
    const body = await request.json();
    const treatmentRef =
      typeof body?.treatmentId === "string" ? body.treatmentId.trim() : "";
    const date = typeof body?.date === "string" ? body.date.trim() : "";
    const time = typeof body?.time === "string" ? body.time.trim() : "";
    const fullName =
      typeof body?.fullName === "string" ? body.fullName.trim() : "";
    const phone = typeof body?.phone === "string" ? body.phone.trim() : "";
    const email =
      typeof body?.email === "string" && body.email.trim()
        ? body.email.trim().toLowerCase()
        : null;
    const specialistName =
      typeof body?.specialistName === "string"
        ? body.specialistName.trim() || null
        : null;
    const customerNotes =
      typeof body?.notes === "string" ? body.notes.trim() || null : null;

    if (!treatmentRef || !date || !time || !fullName || !phone) {
      return NextResponse.json(
        {
          error:
            "Treatment, date, time, full name, and phone number are required.",
        },
        { status: 400 }
      );
    }

    // Resolve Treatment in DB, or sync from static catalog if not yet created
    let treatment = await prisma.treatment.findFirst({
      where: { OR: [{ id: treatmentRef }, { slug: treatmentRef }] },
    });

    if (!treatment) {
      const staticMatch = staticTreatments.find((t) => t.id === treatmentRef);
      if (!staticMatch) {
        return NextResponse.json(
          { error: "Selected treatment was not found." },
          { status: 404 }
        );
      }
      const durationMatch = parseInt(staticMatch.duration, 10);
      const numericPriceMatch = staticMatch.priceLabel.match(/[\d,]+/);
      const parsedPrice = numericPriceMatch
        ? Number(numericPriceMatch[0].replace(/,/g, ""))
        : 0;

      treatment = await prisma.treatment.create({
        data: {
          name: staticMatch.title,
          slug: staticMatch.id,
          category: staticMatch.category,
          durationMinutes: Number.isFinite(durationMatch) ? durationMatch : 45,
          price: parsedPrice,
          description: staticMatch.summary,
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
      await assertNoOverlappingAppointment(tx, slot.startAt, slot.endAt);

      let customer =
        authSession?.role === "CUSTOMER"
          ? await tx.customer.findUnique({ where: { userId: authSession.sub } })
          : null;
      if (!customer && email) {
        customer = await tx.customer.findUnique({ where: { email } });
      }
      if (!customer) {
        customer = await tx.customer.findFirst({ where: { phone } });
      }
      if (!customer) {
        customer = await tx.customer.create({
          data: {
            fullName,
            phone,
            email,
            isActive: true,
          },
        });
      }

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
    if (error instanceof Error && error.message === "SLOT_CONFLICT") {
      return NextResponse.json(
        {
          error:
            "That time slot was just booked. Please select another available time.",
        },
        { status: 409 }
      );
    }
    console.error("Online booking failed:", error);
    return NextResponse.json(
      { error: "Unable to submit booking request right now." },
      { status: 500 }
    );
  }
}
