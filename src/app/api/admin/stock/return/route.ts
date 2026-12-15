import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  CLINICAL_MANAGER_ROLES,
  handleAuthError,
  requireRole,
} from "@/lib/admin-permissions";

const REASON_LABELS: Record<string, string> = {
  CUSTOMER_RETURN: "Customer return",
  SUPPLIER_RETURN: "Supplier return",
  TREATMENT_CANCELLATION: "Treatment cancellation",
  OTHER: "Other",
};

const CONDITION_LABELS: Record<string, string> = {
  SELLABLE: "Sellable",
  DAMAGED: "Damaged",
  QUARANTINED: "Quarantined",
};

interface LockedBatchRow {
  id: string;
  batchNumber: string;
  productId: string;
  remainingQty: number;
  quarantinedQty: number;
  damagedQty: number;
  expiresAt: Date | null;
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireRole(CLINICAL_MANAGER_ROLES);

    const body = await request.json();
    const productId =
      typeof body?.productId === "string" ? body.productId.trim() : "";
    const batchId =
      typeof body?.batchId === "string" ? body.batchId.trim() : "";
    const quantity = Number(body?.quantity);
    const reasonCode =
      typeof body?.reasonCode === "string" ? body.reasonCode.trim() : "";
    const condition =
      typeof body?.condition === "string" ? body.condition.trim() : "";
    const note = typeof body?.note === "string" ? body.note.trim() : "";
    const reference =
      typeof body?.reference === "string"
        ? body.reference.trim() || null
        : null;

    if (!productId || !batchId) {
      return NextResponse.json(
        { error: "Product and original stock batch are required." },
        { status: 400 }
      );
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      return NextResponse.json(
        { error: "Returned quantity must be a positive whole number." },
        { status: 400 }
      );
    }

    const reasonLabel = REASON_LABELS[reasonCode];
    const conditionLabel = CONDITION_LABELS[condition];

    if (!reasonLabel) {
      return NextResponse.json(
        { error: "Please select a valid return reason." },
        { status: 400 }
      );
    }

    if (!conditionLabel) {
      return NextResponse.json(
        { error: "Please select a valid return condition." },
        { status: 400 }
      );
    }

    if (reasonCode === "OTHER" && !note) {
      return NextResponse.json(
        { error: "Please provide details for 'Other' return reason." },
        { status: 400 }
      );
    }

    // Customer-returned products must be quarantined or marked damaged until inspected
    if (reasonCode === "CUSTOMER_RETURN" && condition === "SELLABLE") {
      return NextResponse.json(
        {
          error:
            "Customer-returned products cannot go directly to sellable stock. Choose Quarantined or Damaged.",
        },
        { status: 400 }
      );
    }

    const fullReason = note
      ? `${reasonLabel} · Condition: ${conditionLabel} (${note})`
      : `${reasonLabel} · Condition: ${conditionLabel}`;

    const result = await prisma.$transaction(async (tx) => {
      const rows = await tx.$queryRaw<LockedBatchRow[]>`
        SELECT id, "batchNumber", "productId", "remainingQty", "quarantinedQty", "damagedQty", "expiresAt"
        FROM "StockBatch"
        WHERE id = ${batchId} AND "productId" = ${productId}
        FOR UPDATE
      `;

      const batch = rows[0];
      if (!batch) {
        throw new Error("BATCH_NOT_FOUND");
      }

      if (reasonCode === "SUPPLIER_RETURN") {
        // Returning stock back to supplier reduces usable remainingQty
        if (Number(batch.remainingQty) < quantity) {
          throw new Error(
            `INSUFFICIENT_FOR_SUPPLIER_RETURN:${batch.remainingQty}`
          );
        }
        const updated = await tx.stockBatch.updateMany({
          where: { id: batch.id, remainingQty: { gte: quantity } },
          data: { remainingQty: { decrement: quantity } },
        });
        if (updated.count !== 1) throw new Error("CONCURRENCY_CONFLICT");
      } else if (condition === "SELLABLE") {
        if (batch.expiresAt && new Date(batch.expiresAt) < new Date()) {
          throw new Error("EXPIRED_CANNOT_BE_SELLABLE");
        }
        await tx.stockBatch.update({
          where: { id: batch.id },
          data: { remainingQty: { increment: quantity } },
        });
      } else if (condition === "QUARANTINED") {
        await tx.stockBatch.update({
          where: { id: batch.id },
          data: { quarantinedQty: { increment: quantity } },
        });
      } else {
        await tx.stockBatch.update({
          where: { id: batch.id },
          data: { damagedQty: { increment: quantity } },
        });
      }

      const movement = await tx.stockMovement.create({
        data: {
          type: "RETURN",
          quantity,
          reason: fullReason,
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

      return { batchId: batch.id, batchNumber: batch.batchNumber, movement };
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "BATCH_NOT_FOUND") {
        return NextResponse.json(
          { error: "Selected batch was not found for this product." },
          { status: 404 }
        );
      }
      if (error.message === "EXPIRED_CANNOT_BE_SELLABLE") {
        return NextResponse.json(
          {
            error:
              "Expired batches cannot be returned as sellable stock. Choose Quarantined or Damaged.",
          },
          { status: 400 }
        );
      }
      if (error.message.startsWith("INSUFFICIENT_FOR_SUPPLIER_RETURN:")) {
        const [, avail] = error.message.split(":");
        return NextResponse.json(
          {
            error: `Cannot return ${avail ? `more than ${avail} available` : "more"} units to supplier.`,
          },
          { status: 409 }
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

    console.error("Stock return transaction failed:", error);
    return NextResponse.json(
      { error: "Failed to record stock return." },
      { status: 500 }
    );
  }
}
