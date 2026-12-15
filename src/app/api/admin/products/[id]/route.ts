import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { ProductType } from "@/generated/prisma/client";
import {
  CLINICAL_MANAGER_ROLES,
  handleAuthError,
  requireRole,
} from "@/lib/admin-permissions";

const VALID_TYPES = new Set<ProductType>(["RETAIL", "CLINIC", "BOTH"]);

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    await requireRole(CLINICAL_MANAGER_ROLES);
    const { id } = await context.params;
    const body = await request.json();

    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const name =
      typeof body?.name === "string" ? body.name.trim() : existing.name;
    const sku =
      typeof body?.sku === "string" && body.sku.trim()
        ? body.sku.trim().toUpperCase()
        : existing.sku;
    const categoryId =
      typeof body?.categoryId === "string" && body.categoryId.trim()
        ? body.categoryId.trim()
        : existing.categoryId;
    const supplierId =
      body?.supplierId === null
        ? null
        : typeof body?.supplierId === "string"
        ? body.supplierId.trim() || null
        : existing.supplierId;
    const type: ProductType = VALID_TYPES.has(body?.type)
      ? body.type
      : existing.type;
    const unit =
      typeof body?.unit === "string" && body.unit.trim()
        ? body.unit.trim()
        : existing.unit;
    const costPrice =
      body?.costPrice !== undefined
        ? Number(body.costPrice)
        : Number(existing.costPrice);
    const sellingPrice =
      body?.sellingPrice !== undefined
        ? Number(body.sellingPrice)
        : Number(existing.sellingPrice);
    const reorderLevel =
      body?.reorderLevel !== undefined
        ? Math.max(0, Math.trunc(Number(body.reorderLevel)))
        : existing.reorderLevel;
    const isActive =
      typeof body?.isActive === "boolean" ? body.isActive : existing.isActive;
    const description =
      body?.description !== undefined
        ? typeof body.description === "string"
          ? body.description.trim() || null
          : null
        : existing.description;

    if (!name || !categoryId) {
      return NextResponse.json(
        { error: "Product name and category are required." },
        { status: 400 }
      );
    }

    if (
      !Number.isFinite(costPrice) ||
      costPrice < 0 ||
      !Number.isFinite(sellingPrice) ||
      sellingPrice < 0
    ) {
      return NextResponse.json(
        { error: "Cost price and selling price must be valid non-negative numbers." },
        { status: 400 }
      );
    }

    if (sku !== existing.sku) {
      const conflict = await prisma.product.findUnique({
        where: { sku },
        select: { id: true },
      });
      if (conflict && conflict.id !== id) {
        return NextResponse.json(
          { error: `SKU "${sku}" is already in use.` },
          { status: 409 }
        );
      }
    }

    const updated = await prisma.product.update({
      where: { id },
      data: {
        name,
        sku,
        categoryId,
        supplierId,
        type,
        unit,
        costPrice,
        sellingPrice,
        reorderLevel,
        isActive,
        description,
      },
      include: {
        category: { select: { id: true, name: true } },
        supplier: { select: { id: true, name: true } },
        batches: { select: { remainingQty: true } },
      },
    });

    const stockQty = updated.batches.reduce((sum, b) => sum + b.remainingQty, 0);

    return NextResponse.json({
      product: {
        ...updated,
        costPrice: Number(updated.costPrice),
        sellingPrice: Number(updated.sellingPrice),
        stockQty,
      },
    });
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error("Failed to update product:", error);
    return NextResponse.json(
      { error: "Failed to update product." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    await requireRole(CLINICAL_MANAGER_ROLES);
    const { id } = await context.params;
    const existing = await prisma.product.findUnique({
      where: { id },
      include: {
        _count: { select: { batches: true, movements: true } },
      },
    });
    if (!existing) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const hasHistory =
      existing._count.batches > 0 || existing._count.movements > 0;

    if (hasHistory) {
      await prisma.product.update({
        where: { id },
        data: { isActive: false },
      });
      return NextResponse.json({
        ok: true,
        archived: true,
        message: `"${existing.name}" has existing stock history and was deactivated instead of deleted.`,
      });
    }

    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ ok: true, archived: false });
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error("Failed to delete product:", error);
    return NextResponse.json(
      { error: "Failed to delete product." },
      { status: 500 }
    );
  }
}
