import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/admin/password";
import {
  ADMIN_ONLY_ROLES,
  handleAuthError,
  requireRole,
} from "@/lib/admin-permissions";
import type { UserRole } from "@/generated/prisma/client";

const CREATABLE_ROLES = new Set<UserRole>([
  "ADMIN",
  "MANAGER",
  "STAFF",
  "DOCTOR",
]);

export async function GET() {
  try {
    await requireRole(ADMIN_ONLY_ROLES);

    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        createdAt: true,
        doctorProfile: {
          select: { id: true, specialty: true, isAvailable: true },
        },
        customerProfile: {
          select: { id: true, phone: true },
        },
      },
    });

    return NextResponse.json({ users });
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error("Failed to fetch users:", error);
    return NextResponse.json(
      { error: "Failed to load users." },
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
    const role = body?.role as UserRole;
    const specialty =
      typeof body?.specialty === "string" ? body.specialty.trim() || null : null;
    const licenseNumber =
      typeof body?.licenseNumber === "string"
        ? body.licenseNumber.trim() || null
        : null;

    if (!name || !email || password.length < 8) {
      return NextResponse.json(
        {
          error:
            "Name, email, and a password of at least 8 characters are required.",
        },
        { status: 400 }
      );
    }

    if (!CREATABLE_ROLES.has(role)) {
      return NextResponse.json({ error: "Invalid role." }, { status: 400 });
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
        role,
        isActive: true,
        ...(role === "DOCTOR"
          ? {
              doctorProfile: {
                create: {
                  specialty,
                  licenseNumber,
                  isAvailable: true,
                },
              },
            }
          : {}),
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        createdAt: true,
        doctorProfile: {
          select: { id: true, specialty: true, isAvailable: true },
        },
      },
    });

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error("Failed to create user:", error);
    return NextResponse.json(
      { error: "Failed to create user." },
      { status: 500 }
    );
  }
}
