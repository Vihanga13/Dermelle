import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/admin/password";
import {
  ADMIN_ONLY_ROLES,
  ADMIN_STAFF_ROLES,
  handleAuthError,
  requireRole,
} from "@/lib/admin-permissions";

export async function GET() {
  try {
    await requireRole(ADMIN_STAFF_ROLES);

    const doctors = await prisma.doctorProfile.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: { id: true, name: true, email: true, isActive: true },
        },
        _count: { select: { appointments: true } },
      },
    });

    return NextResponse.json({ doctors });
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error("Failed to fetch doctors:", error);
    return NextResponse.json(
      { error: "Failed to load doctors." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireRole(ADMIN_ONLY_ROLES);

    const body = await request.json();
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const email =
      typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body?.password === "string" ? body.password : "";
    const specialty =
      typeof body?.specialty === "string" ? body.specialty.trim() || null : null;
    const licenseNumber =
      typeof body?.licenseNumber === "string"
        ? body.licenseNumber.trim() || null
        : null;
    const bio =
      typeof body?.bio === "string" ? body.bio.trim() || null : null;

    if (!name || !email || password.length < 8) {
      return NextResponse.json(
        {
          error:
            "Doctor name, email, and a password of at least 8 characters are required.",
        },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });
    if (existing) {
      return NextResponse.json(
        { error: `A user with email "${email}" already exists.` },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: "DOCTOR",
        isActive: true,
        doctorProfile: {
          create: {
            specialty,
            licenseNumber,
            bio,
            isAvailable: true,
          },
        },
      },
      include: {
        doctorProfile: true,
      },
    });

    return NextResponse.json({ doctor: user.doctorProfile }, { status: 201 });
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error("Failed to create doctor:", error);
    return NextResponse.json(
      { error: "Failed to create doctor." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await requireRole(ADMIN_ONLY_ROLES);

    const body = await request.json();
    const id = typeof body?.id === "string" ? body.id.trim() : "";
    if (!id) {
      return NextResponse.json(
        { error: "Doctor profile id is required." },
        { status: 400 }
      );
    }

    const existing = await prisma.doctorProfile.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Doctor not found." }, { status: 404 });
    }

    const doctor = await prisma.doctorProfile.update({
      where: { id },
      data: {
        specialty:
          body?.specialty !== undefined
            ? typeof body.specialty === "string"
              ? body.specialty.trim() || null
              : null
            : existing.specialty,
        licenseNumber:
          body?.licenseNumber !== undefined
            ? typeof body.licenseNumber === "string"
              ? body.licenseNumber.trim() || null
              : null
            : existing.licenseNumber,
        bio:
          body?.bio !== undefined
            ? typeof body.bio === "string"
              ? body.bio.trim() || null
              : null
            : existing.bio,
        isAvailable:
          typeof body?.isAvailable === "boolean"
            ? body.isAvailable
            : existing.isAvailable,
      },
      include: {
        user: {
          select: { id: true, name: true, email: true, isActive: true },
        },
        _count: { select: { appointments: true } },
      },
    });

    return NextResponse.json({ doctor });
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error("Failed to update doctor:", error);
    return NextResponse.json(
      { error: "Failed to update doctor." },
      { status: 500 }
    );
  }
}
