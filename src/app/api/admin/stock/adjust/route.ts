import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  CLINICAL_MANAGER_ROLES,
  handleAuthError,
  requireRole,
} from "@/lib/admin-permissions";
import { recordAuditLog } from "@/lib/admin/audit";

interface LockedBatchRow {
  id: string;
  batchNumber: string;
  productId: string;
  remainingQty: number;
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireRole(CLINICAL_MANAGER_ROLES);

    const body = await request.json();
    const batchId =
      typeof body?.batchId === "string" ? body.batchId.trim() : "";
    const newQuantity = Number(body?.newQuantity);
    const kind =
      body?.kind === "EXPIRED" ? ("EXPIRED" as const) : ("ADJUSTMENT" as const);
    const reasonInput =
      typeof body?.reason === "string" ? body.reason.trim() : "";
    const reference =
      typeof body?.reference === "string"
        ? body.reference.trim() || null
        : null;

    if (!batchId) {
      return NextResponse.json(
        { error: "Batch is required." },
        { status: 400 }
      );
    }

    if (!Number.isInteger(newQuantity) || newQuantity < 0) {
      return NextResponse.json(
        { error: "New quantity must be a whole number (0 or greater)." },
        { status: 400 }
      );
    }

    if (!reasonInput) {
      return NextResponse.json(
        { error: "A reason is required for every stock adjustment." },
        { status: 400 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const rows = await tx.$queryRaw<LockedBatchRow[]>`
        SELECT id, "batchNumber", "productId", "remainingQty"
        FROM "StockBatch"
        WHERE id = ${batchId}
        FOR UPDATE
      `;

      const batch = rows[0];
      if (!batch) {
        throw new Error("BATCH_NOT_FOUND");
      }

      const previousQty = Number(batch.remainingQty);
      if (newQuantity === previousQty) {
        throw new Error("NO_CHANGE");
      }

      if (kind === "EXPIRED" && newQuantity > previousQty) {
        throw new Error("EXPIRED_CANNOT_INCREASE");
      }

      const delta = newQuantity - previousQty;
      const absDelta = Math.abs(delta);
      const directionLabel = delta > 0 ? `+${delta}` : `${delta}`;
      const formattedReason = `${reasonInput} (${previousQty} → ${newQuantity}, ${directionLabel})`;

      const updated = await tx.stockBatch.updateMany({
        where: {
          id: batch.id,
          remainingQty: previousQty,
        },
        data: {
          remainingQty: newQuantity,
        },
      });

      if (updated.count !== 1) {
        throw new Error("CONCURRENCY_CONFLICT");
      }

      const movement = await tx.stockMovement.create({
        data: {
          type: kind,
          quantity: absDelta,
          reason: formattedReason,
          reference,
          productId: batch.productId,
          batchId: batch.id,
          performedById: session.sub,
        },
        include: {
          product: { select: { id: true, name: true, sku: true, unit: true } },
          batch: { select: { id: true, batchNumber: true } },
          performedBy: { select: { id: true, name: true, email: true } },
        },
      });

      await recordAuditLog(
        {
          actor: session,
          action: kind === "EXPIRED" ? "STOCK_EXPIRED_WRITEOFF" : "STOCK_ADJUSTED",
          entityType: "StockBatch",
          entityId: batch.id,
          summary: `Batch ${batch.batchNumber} adjusted from ${previousQty} to ${newQuantity} (${reasonInput})`,
          metadata: {
            batchNumber: batch.batchNumber,
            productId: batch.productId,
            previousQty,
            newQuantity,
            reason: reasonInput,
          },
        },
        tx
      );

      return {
        batchId: batch.id,
        batchNumber: batch.batchNumber,
        previousQty,
        newQuantity,
        movement,
      };
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "BATCH_NOT_FOUND") {
        return NextResponse.json({ error: "Batch not found." }, { status: 404 });
      }
      if (error.message === "NO_CHANGE") {
        return NextResponse.json(
          { error: "New quantity matches current system quantity." },
          { status: 400 }
        );
      }
      if (error.message === "EXPIRED_CANNOT_INCREASE") {
        return NextResponse.json(
          { error: "Expired write-off cannot increase batch quantity." },
          { status: 400 }
        );
      }
      if (error.message === "CONCURRENCY_CONFLICT") {
        return NextResponse.json(
          { error: "Batch was modified concurrently. Please retry." },
          { status: 409 }
        );
      }
    }
    const authRes = handleAuthError(error);
    if (authRes) return authRes;

    console.error("Stock adjustment transaction failed:", error);
    return NextResponse.json(
      { error: "Failed to record stock adjustment." },
      { status: 500 }
    );
  }
}
