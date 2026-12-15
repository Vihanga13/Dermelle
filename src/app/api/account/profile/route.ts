import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handleAuthError, requireRole } from "@/lib/admin-permissions";

export async function GET() {
  try {
    const session = await requireRole(["CUSTOMER"]);
    const customer = await prisma.customer.findUnique({
      where: { userId: session.sub },
      select: {
        id: true,
        fullName: true,
        phone: true,
        email: true,
        address: true,
        dateOfBirth: true,
      },
    });
    return NextResponse.json({ profile: customer });
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    return NextResponse.json(
      { error: "Failed to load profile." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await requireRole(["CUSTOMER"]);
    const body = await request.json();
    const fullName =
      typeof body?.fullName === "string" ? body.fullName.trim() : "";
    const phone = typeof body?.phone === "string" ? body.phone.trim() : "";
    const address =
      typeof body?.address === "string" ? body.address.trim() || null : null;
    const dobRaw =
      typeof body?.dateOfBirth === "string" && body.dateOfBirth.trim()
        ? new Date(body.dateOfBirth)
        : null;
    const dateOfBirth =
      dobRaw && !Number.isNaN(dobRaw.getTime()) ? dobRaw : null;

    if (!fullName || !phone) {
      return NextResponse.json(
        { error: "Full name and phone number are required." },
        { status: 400 }
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: session.sub },
        data: { name: fullName },
      });
      return tx.customer.update({
        where: { userId: session.sub },
        data: { fullName, phone, address, dateOfBirth },
        select: {
          id: true,
          fullName: true,
          phone: true,
          email: true,
          address: true,
          dateOfBirth: true,
        },
      });
    });

    return NextResponse.json({ profile: updated });
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error("Failed to update customer profile:", error);
    return NextResponse.json(
      { error: "Failed to update profile." },
      { status: 500 }
    );
  }
}
