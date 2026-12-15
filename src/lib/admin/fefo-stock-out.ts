import type { Prisma } from "@/generated/prisma/client";

interface LockedBatchRow {
  id: string;
  batchNumber: string;
  remainingQty: number;
  expiresAt: Date | null;
}

export interface FefoAllocationResult {
  allocations: Array<{
    batchId: string;
    batchNumber: string;
    quantity: number;
    expiresAt: Date | null;
  }>;
  remainingStock: number;
}

export async function allocateFefoStockOut(
  tx: Prisma.TransactionClient,
  params: {
    productId: string;
    productName: string;
    quantity: number;
    reason: string;
    reference: string | null;
    performedById: string;
  }
): Promise<FefoAllocationResult> {
  const { productId, productName, quantity, reason, reference, performedById } =
    params;

  // Row-level FOR UPDATE lock in FEFO order; exclude expired batches
  const batches = await tx.$queryRaw<LockedBatchRow[]>`
    SELECT id, "batchNumber", "remainingQty", "expiresAt"
    FROM "StockBatch"
    WHERE "productId" = ${productId}
      AND "remainingQty" > 0
      AND ("expiresAt" IS NULL OR "expiresAt" >= NOW())
    ORDER BY "expiresAt" ASC NULLS LAST, "receivedAt" ASC, "createdAt" ASC
    FOR UPDATE
  `;

  const totalAvailable = batches.reduce(
    (sum, b) => sum + Number(b.remainingQty),
    0
  );

  if (totalAvailable < quantity) {
    throw new Error(`INSUFFICIENT_STOCK:${totalAvailable}:${productName}`);
  }

  let remainingToIssue = quantity;
  const allocations: FefoAllocationResult["allocations"] = [];

  for (const batch of batches) {
    if (remainingToIssue <= 0) break;
    const availableInBatch = Number(batch.remainingQty);
    const take = Math.min(remainingToIssue, availableInBatch);
    if (take <= 0) continue;

    const updated = await tx.stockBatch.updateMany({
      where: {
        id: batch.id,
        remainingQty: { gte: take },
      },
      data: {
        remainingQty: { decrement: take },
      },
    });

    if (updated.count !== 1) {
      throw new Error("CONCURRENCY_CONFLICT");
    }

    await tx.stockMovement.create({
      data: {
        type: "STOCK_OUT",
        quantity: take,
        reason,
        reference,
        productId,
        batchId: batch.id,
        performedById,
      },
    });

    allocations.push({
      batchId: batch.id,
      batchNumber: batch.batchNumber,
      quantity: take,
      expiresAt: batch.expiresAt,
    });

    remainingToIssue -= take;
  }

  return {
    allocations,
    remainingStock: totalAvailable - quantity,
  };
}
