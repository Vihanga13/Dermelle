import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/admin/password";
import {
  ADMIN_ONLY_ROLES,
  handleAuthError,
  requireRole,
} from "@/lib/admin-permissions";
import type { UserRole } from "@/generated/prisma/client";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const VALID_ROLES = new Set<UserRole>([
  "ADMIN",
  "MANAGER",
  "STAFF",
  "DOCTOR",
  "CUSTOMER",
]);

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const admin = await requireRole(ADMIN_ONLY_ROLES);
    const { id } = await context.params;
    const body = await request.json();

    const existing = await prisma.user.findUnique({
      where: { id },
      include: { doctorProfile: { select: { id: true } } },
    });
    if (!existing) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    if (id === admin.sub && body?.isActive === false) {
      return NextResponse.json(
        { error: "You cannot deactivate your own active admin account." },
        { status: 400 }
      );
    }

    const nextRole = VALID_ROLES.has(body?.role) ? (body.role as UserRole) : existing.role;
    const nextActive =
      typeof body?.isActive === "boolean" ? body.isActive : existing.isActive;
    const nextName =
      typeof body?.name === "string" && body.name.trim()
        ? body.name.trim()
        : existing.name;

    let passwordHash: string | undefined;
    if (typeof body?.password === "string" && body.password.trim()) {
      if (body.password.length < 8) {
        return NextResponse.json(
          { error: "New password must be at least 8 characters." },
          { status: 400 }
        );
      }
      passwordHash = await hashPassword(body.password);
    }

    const updated = await prisma.user.update({
      where: { id },
      data: {
        name: nextName,
        role: nextRole,
        isActive: nextActive,
        ...(passwordHash ? { passwordHash } : {}),
        ...(nextRole === "DOCTOR" && !existing.doctorProfile
          ? { doctorProfile: { create: { isAvailable: true } } }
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

    return NextResponse.json({ user: updated });
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error("Failed to update user:", error);
    return NextResponse.json(
      { error: "Failed to update user." },
      { status: 500 }
    );
  }
}
