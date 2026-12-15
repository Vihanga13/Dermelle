import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import {
  ADMIN_STAFF_ROLES,
  handleAuthError,
  requireRole,
} from "@/lib/admin-permissions";

function parseOptionalDate(val: unknown): Date | null {
  if (typeof val !== "string" || !val.trim()) return null;
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? null : d;
}

export async function GET(request: NextRequest) {
  try {
    await requireRole(ADMIN_STAFF_ROLES);
    const sp = request.nextUrl.searchParams;
    const q = sp.get("q")?.trim() || "";
    const status = sp.get("status")?.trim() || "";
    const page = Math.max(1, Number(sp.get("page") || "1") || 1);
    const pageSize = Math.min(
      50,
      Math.max(1, Number(sp.get("pageSize") || "10") || 10)
    );

    const where: Prisma.CustomerWhereInput = {};
    if (q) {
      where.OR = [
        { fullName: { contains: q, mode: "insensitive" } },
        { phone: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } },
      ];
    }
    if (status === "active") where.isActive = true;
    if (status === "inactive") where.isActive = false;

    const [total, customers] = await Promise.all([
      prisma.customer.count({ where }),
      prisma.customer.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: {
          _count: { select: { treatmentSessions: true } },
        },
      }),
    ]);

    return NextResponse.json({
      customers,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.max(1, Math.ceil(total / pageSize)),
      },
    });
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error("Failed to fetch customers:", error);
    return NextResponse.json(
      { error: "Failed to load customers." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireRole(ADMIN_STAFF_ROLES);
    const body = await request.json();
    const fullName =
      typeof body?.fullName === "string" ? body.fullName.trim() : "";
    const phone = typeof body?.phone === "string" ? body.phone.trim() : "";
    const email =
      typeof body?.email === "string" && body.email.trim()
        ? body.email.trim().toLowerCase()
        : null;
    const dateOfBirth = parseOptionalDate(body?.dateOfBirth);
    const address =
      typeof body?.address === "string" ? body.address.trim() || null : null;
    const notes =
      typeof body?.notes === "string" ? body.notes.trim() || null : null;
    const isActive =
      typeof body?.isActive === "boolean" ? body.isActive : true;

    if (!fullName || !phone) {
      return NextResponse.json(
        { error: "Full name and phone number are required." },
        { status: 400 }
      );
    }

    if (email) {
      const existing = await prisma.customer.findUnique({
        where: { email },
        select: { id: true },
      });
      if (existing) {
        return NextResponse.json(
          { error: `A customer with email "${email}" already exists.` },
          { status: 409 }
        );
      }
    }

    const customer = await prisma.customer.create({
      data: {
        fullName,
        phone,
        email,
        dateOfBirth,
        address,
        notes,
        isActive,
      },
      include: {
        _count: { select: { treatmentSessions: true } },
      },
    });

    return NextResponse.json({ customer }, { status: 201 });
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error("Failed to create customer:", error);
    return NextResponse.json(
      { error: "Failed to create customer." },
      { status: 500 }
    );
  }
}
