import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  ADMIN_STAFF_ROLES,
  CLINICAL_MANAGER_ROLES,
  handleAuthError,
  requireRole,
} from "@/lib/admin-permissions";
import { recordAuditLog } from "@/lib/admin/audit";

interface RouteContext {
  params: Promise<{ id: string }>;
}

function parseOptionalDate(val: unknown): Date | null {
  if (typeof val !== "string" || !val.trim()) return null;
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? null : d;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const session = await requireRole(ADMIN_STAFF_ROLES);

    const { id } = await context.params;
    const canViewClinical = CLINICAL_MANAGER_ROLES.includes(
      session.role as "ADMIN" | "MANAGER"
    );

    const customer = await prisma.customer.findUnique({
      where: { id },
      include: canViewClinical
        ? {
            treatmentSessions: {
              orderBy: { completedAt: "desc" },
              include: {
                treatment: { select: { id: true, name: true, category: true } },
                performedBy: { select: { id: true, name: true } },
                usages: {
                  include: {
                    product: { select: { id: true, name: true, unit: true } },
                  },
                },
              },
            },
          }
        : undefined,
    });

    if (!customer) {
      return NextResponse.json(
        { error: "Customer not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      customer,
      canViewClinical,
    });
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error("Failed to fetch customer:", error);
    return NextResponse.json(
      { error: "Failed to load customer." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const actor = await requireRole(ADMIN_STAFF_ROLES);
    const { id } = await context.params;
    const body = await request.json();

    const existing = await prisma.customer.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Customer not found." },
        { status: 404 }
      );
    }

    const fullName =
      typeof body?.fullName === "string"
        ? body.fullName.trim()
        : existing.fullName;
    const phone =
      typeof body?.phone === "string" ? body.phone.trim() : existing.phone;
    const email =
      body?.email !== undefined
        ? typeof body.email === "string" && body.email.trim()
          ? body.email.trim().toLowerCase()
          : null
        : existing.email;
    const dateOfBirth =
      body?.dateOfBirth !== undefined
        ? parseOptionalDate(body.dateOfBirth)
        : existing.dateOfBirth;
    const address =
      body?.address !== undefined
        ? typeof body.address === "string"
          ? body.address.trim() || null
          : null
        : existing.address;
    const notes =
      body?.notes !== undefined
        ? typeof body.notes === "string"
          ? body.notes.trim() || null
          : null
        : existing.notes;
    const isActive =
      typeof body?.isActive === "boolean" ? body.isActive : existing.isActive;

    if (!fullName || !phone) {
      return NextResponse.json(
        { error: "Full name and phone number are required." },
        { status: 400 }
      );
    }

    if (email && email !== existing.email) {
      const conflict = await prisma.customer.findUnique({
        where: { email },
        select: { id: true },
      });
      if (conflict && conflict.id !== id) {
        return NextResponse.json(
          { error: `Email "${email}" is already used by another customer.` },
          { status: 409 }
        );
      }
    }

    const customer = await prisma.customer.update({
      where: { id },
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

    const changedFields: string[] = [];
    if (fullName !== existing.fullName) changedFields.push("fullName");
    if (phone !== existing.phone) changedFields.push("phone");
    if (email !== existing.email) changedFields.push("email");
    if (address !== existing.address) changedFields.push("address");
    if (notes !== existing.notes) changedFields.push("notes");
    if (isActive !== existing.isActive) changedFields.push("isActive");
    if (changedFields.length > 0) {
      await recordAuditLog({
        actor,
        action: "CUSTOMER_UPDATED",
        entityType: "Customer",
        entityId: id,
        summary: `Updated customer ${customer.fullName} (${changedFields.join(", ")})`,
        metadata: { changedFields },
      });
    }

    return NextResponse.json({ customer });
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error("Failed to update customer:", error);
    return NextResponse.json(
      { error: "Failed to update customer." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    await requireRole(CLINICAL_MANAGER_ROLES);
    const { id } = await context.params;
    const existing = await prisma.customer.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Customer not found." },
        { status: 404 }
      );
    }

    // Archive instead of hard-deleting to preserve historical treatment & order records
    const archived = await prisma.customer.update({
      where: { id },
      data: { isActive: false },
    });

    return NextResponse.json({ ok: true, archived: true, customer: archived });
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error("Failed to archive customer:", error);
    return NextResponse.json(
      { error: "Failed to archive customer." },
      { status: 500 }
    );
  }
}
