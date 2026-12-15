import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  ADMIN_STAFF_ROLES,
  CLINICAL_MANAGER_ROLES,
  handleAuthError,
  requireRole,
} from "@/lib/admin-permissions";

export async function GET() {
  try {
    await requireRole(ADMIN_STAFF_ROLES);
    const suppliers = await prisma.supplier.findMany({
      orderBy: { name: "asc" },
      include: {
        _count: { select: { products: true } },
      },
    });
    return NextResponse.json({ suppliers });
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error("Failed to fetch suppliers:", error);
    return NextResponse.json(
      { error: "Failed to load suppliers." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireRole(CLINICAL_MANAGER_ROLES);
    const body = await request.json();
    const name = typeof body?.name === "string" ? body.name.trim() : "";

    if (!name) {
      return NextResponse.json(
        { error: "Supplier name is required." },
        { status: 400 }
      );
    }

    const supplier = await prisma.supplier.create({
      data: {
        name,
        contactName:
          typeof body?.contactName === "string"
            ? body.contactName.trim() || null
            : null,
        email:
          typeof body?.email === "string" ? body.email.trim() || null : null,
        phone:
          typeof body?.phone === "string" ? body.phone.trim() || null : null,
        address:
          typeof body?.address === "string"
            ? body.address.trim() || null
            : null,
      },
    });

    return NextResponse.json({ supplier }, { status: 201 });
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error("Failed to create supplier:", error);
    return NextResponse.json(
      { error: "Failed to create supplier." },
      { status: 500 }
    );
  }
}
