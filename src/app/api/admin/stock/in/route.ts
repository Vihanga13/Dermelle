import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  ADMIN_STAFF_ROLES,
  handleAuthError,
  requireRole,
} from "@/lib/admin-permissions";

function parseOptionalDate(value: unknown): Date | null {
  if (typeof value !== "string" || !value.trim()) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireRole(ADMIN_STAFF_ROLES);

    const body = await request.json();
    const productId =
      typeof body?.productId === "string" ? body.productId.trim() : "";
    const supplierId =
      typeof body?.supplierId === "string" && body.supplierId.trim()
        ? body.supplierId.trim()
        : null;
    const batchNumber =
      typeof body?.batchNumber === "string"
        ? body.batchNumber.trim().toUpperCase()
        : "";
    const quantity = Number(body?.quantity);
    const unitCost = Number(body?.unitCost);
    const manufacturedAt = parseOptionalDate(body?.manufacturedAt);
    const expiresAt = parseOptionalDate(body?.expiresAt);
    const reference =
      typeof body?.reference === "string"
        ? body.reference.trim() || null
        : null;
    const reason =
      typeof body?.reason === "string"
        ? body.reason.trim() || "Supplier stock receipt"
        : "Supplier stock receipt";

    if (!productId || !batchNumber) {
      return NextResponse.json(
        { error: "Product and batch number are required." },
        { status: 400 }
      );
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      return NextResponse.json(
        { error: "Quantity must be a positive whole number." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(unitCost) || unitCost < 0) {
      return NextResponse.json(
        { error: "Unit cost must be a valid non-negative number." },
        { status: 400 }
      );
    }

    if (manufacturedAt && expiresAt && expiresAt < manufacturedAt) {
      return NextResponse.json(
        { error: "Expiry date cannot be earlier than manufacturing date." },
        { status: 400 }
      );
    }

    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { id: true, name: true },
    });
    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const existingBatch = await prisma.stockBatch.findUnique({
      where: {
        productId_batchNumber: { productId, batchNumber },
      },
      select: { id: true },
    });
    if (existingBatch) {
      return NextResponse.json(
        {
          error: `Batch "${batchNumber}" already exists for "${product.name}".`,
        },
        { status: 409 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const batch = await tx.stockBatch.create({
        data: {
          batchNumber,
          productId,
          supplierId,
          initialQty: quantity,
          remainingQty: quantity,
          unitCost,
          manufacturedAt,
          expiresAt,
        },
        include: {
          product: { select: { id: true, name: true, sku: true, unit: true } },
          supplier: { select: { id: true, name: true } },
        },
      });

      const movement = await tx.stockMovement.create({
        data: {
          type: "STOCK_IN",
          quantity,
          reason,
          reference,
          productId,
          batchId: batch.id,
          performedById: session.sub,
        },
        include: {
          product: { select: { id: true, name: true, sku: true, unit: true } },
          batch: { select: { id: true, batchNumber: true } },
          performedBy: { select: { id: true, name: true, email: true } },
        },
      });

      return { batch, movement };
    });

    return NextResponse.json(
      {
        batch: {
          ...result.batch,
          unitCost: Number(result.batch.unitCost),
        },
        movement: result.movement,
      },
      { status: 201 }
    );
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error("Stock In transaction failed:", error);
    return NextResponse.json(
      { error: "Failed to record stock receipt." },
      { status: 500 }
    );
  }
}
