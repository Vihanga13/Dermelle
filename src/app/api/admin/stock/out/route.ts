import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/admin/session";

const REASON_LABELS: Record<string, string> = {
  RETAIL_SALE: "Retail sale",
  CLINIC_USAGE: "Clinic treatment usage",
  DAMAGED: "Damaged stock",
  INTERNAL_USE: "Internal use",
  OTHER: "Other",
};

interface LockedBatchRow {
  id: string;
  batchNumber: string;
  remainingQty: number;
  expiresAt: Date | null;
}

export async function POST(request: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const productId =
      typeof body?.productId === "string" ? body.productId.trim() : "";
    const quantity = Number(body?.quantity);
    const reasonCode =
      typeof body?.reasonCode === "string" ? body.reasonCode.trim() : "";
    const customNote =
      typeof body?.note === "string" ? body.note.trim() : "";
    const reference =
      typeof body?.reference === "string"
        ? body.reference.trim() || null
        : null;

    if (!productId) {
      return NextResponse.json(
        { error: "Product is required." },
        { status: 400 }
      );
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      return NextResponse.json(
        { error: "Quantity to issue must be a positive whole number." },
        { status: 400 }
      );
    }

    const baseLabel = REASON_LABELS[reasonCode];
    if (!baseLabel) {
      return NextResponse.json(
        { error: "Please select a valid Stock Out reason." },
        { status: 400 }
      );
    }

    if (reasonCode === "OTHER" && !customNote) {
      return NextResponse.json(
        { error: "Please provide details for 'Other' reason." },
        { status: 400 }
      );
    }

    const reason = customNote ? `${baseLabel}: ${customNote}` : baseLabel;

    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { id: true, name: true },
    });
    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const result = await prisma.$transaction(async (tx) => {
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
        throw new Error(
          `INSUFFICIENT_STOCK:${totalAvailable}:${product.name}`
        );
      }

      let remainingToIssue = quantity;
      const allocations: Array<{
        batchId: string;
        batchNumber: string;
        quantity: number;
        expiresAt: Date | null;
      }> = [];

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
            performedById: session.sub,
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
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message.startsWith("INSUFFICIENT_STOCK:")) {
        const [, avail, name] = error.message.split(":");
        return NextResponse.json(
          {
            error: `Insufficient stock for "${name}". Available: ${avail}.`,
          },
          { status: 409 }
        );
      }
      if (error.message === "CONCURRENCY_CONFLICT") {
        return NextResponse.json(
          {
            error:
              "Stock was modified concurrently by another operation. Please retry.",
          },
          { status: 409 }
        );
      }
    }

    console.error("Stock Out transaction failed:", error);
    return NextResponse.json(
      { error: "Failed to record stock issue." },
      { status: 500 }
    );
  }
}
