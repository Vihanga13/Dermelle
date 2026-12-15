import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAvailableSlots } from "@/lib/admin/appointments";

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const date = sp.get("date")?.trim() || "";
    const treatmentId = sp.get("treatmentId")?.trim() || "";

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json(
        { error: "Valid date (YYYY-MM-DD) is required." },
        { status: 400 }
      );
    }

    let durationMinutes = 45;
    if (treatmentId) {
      const dbTreatment = await prisma.treatment.findFirst({
        where: { OR: [{ id: treatmentId }, { slug: treatmentId }] },
        select: { durationMinutes: true },
      });
      if (dbTreatment) {
        durationMinutes = dbTreatment.durationMinutes;
      }
    }

    const slots = await getAvailableSlots(date, durationMinutes);
    return NextResponse.json({ slots, durationMinutes });
  } catch (error) {
    console.error("Failed to fetch booking slots:", error);
    return NextResponse.json(
      { error: "Failed to load available slots." },
      { status: 500 }
    );
  }
}
