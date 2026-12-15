import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  CLINICAL_MANAGER_ROLES,
  handleAuthError,
  requireRole,
} from "@/lib/admin-permissions";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    await requireRole(CLINICAL_MANAGER_ROLES);
    const { id } = await context.params;
    const body = await request.json();

    const existing = await prisma.treatment.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Treatment not found." },
        { status: 404 }
      );
    }

    const name =
      typeof body?.name === "string" ? body.name.trim() : existing.name;
    const category =
      typeof body?.category === "string" && body.category.trim()
        ? body.category.trim()
        : existing.category;
    const durationMinutes =
      body?.durationMinutes !== undefined
        ? Math.max(5, Math.trunc(Number(body.durationMinutes)))
        : existing.durationMinutes;
    const price =
      body?.price !== undefined ? Number(body.price) : Number(existing.price);
    const description =
      body?.description !== undefined
        ? typeof body.description === "string"
          ? body.description.trim() || null
          : null
        : existing.description;
    const isActive =
      typeof body?.isActive === "boolean" ? body.isActive : existing.isActive;

    const rawConsumables: Array<{ productId: string; defaultQty: number }> | null =
      Array.isArray(body?.consumables)
        ? body.consumables
            .filter(
              (c: { productId?: unknown; defaultQty?: unknown }) =>
                typeof c?.productId === "string" &&
                c.productId.trim() &&
                Number.isInteger(Number(c.defaultQty)) &&
                Number(c.defaultQty) > 0
            )
            .map((c: { productId: string; defaultQty: number }) => ({
              productId: c.productId.trim(),
              defaultQty: Number(c.defaultQty),
            }))
        : null;

    if (!name || !Number.isFinite(price) || price < 0) {
      return NextResponse.json(
        { error: "Valid name and non-negative price are required." },
        { status: 400 }
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (rawConsumables !== null) {
        await tx.treatmentConsumable.deleteMany({ where: { treatmentId: id } });
      }
      return tx.treatment.update({
        where: { id },
        data: {
          name,
          category,
          durationMinutes,
          price,
          description,
          isActive,
          consumables:
            rawConsumables !== null && rawConsumables.length > 0
              ? { create: rawConsumables }
              : undefined,
        },
        include: {
          consumables: {
            include: {
              product: {
                select: { id: true, name: true, sku: true, unit: true },
              },
            },
          },
          _count: { select: { sessions: true } },
        },
      });
    });

    return NextResponse.json({
      treatment: { ...updated, price: Number(updated.price) },
    });
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error("Failed to update treatment:", error);
    return NextResponse.json(
      { error: "Failed to update treatment." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    await requireRole(CLINICAL_MANAGER_ROLES);
    const { id } = await context.params;
    const existing = await prisma.treatment.findUnique({
      where: { id },
      include: { _count: { select: { sessions: true } } },
    });
    if (!existing) {
      return NextResponse.json(
        { error: "Treatment not found." },
        { status: 404 }
      );
    }

    if (existing._count.sessions > 0) {
      await prisma.treatment.update({
        where: { id },
        data: { isActive: false },
      });
      return NextResponse.json({
        ok: true,
        archived: true,
        message: `"${existing.name}" has completed sessions and was deactivated instead of deleted.`,
      });
    }

    await prisma.treatment.delete({ where: { id } });
    return NextResponse.json({ ok: true, archived: false });
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error("Failed to delete treatment:", error);
    return NextResponse.json(
      { error: "Failed to delete treatment." },
      { status: 500 }
    );
  }
}
