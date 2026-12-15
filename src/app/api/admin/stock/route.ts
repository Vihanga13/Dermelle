import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  ADMIN_STAFF_ROLES,
  handleAuthError,
  requireRole,
} from "@/lib/admin-permissions";

export async function GET(request: NextRequest) {
  try {
    await requireRole(ADMIN_STAFF_ROLES);
    const q = request.nextUrl.searchParams.get("q")?.trim() || "";

    const batchWhere = q
      ? {
          OR: [
            { batchNumber: { contains: q, mode: "insensitive" as const } },
            {
              product: {
                OR: [
                  { name: { contains: q, mode: "insensitive" as const } },
                  { sku: { contains: q, mode: "insensitive" as const } },
                ],
              },
            },
          ],
        }
      : {};

    const now = new Date();
    const [batches, movements, usableGrouped, expiredGrouped] =
      await Promise.all([
        prisma.stockBatch.findMany({
          where: batchWhere,
          orderBy: [{ expiresAt: "asc" }, { receivedAt: "desc" }],
          take: 50,
          include: {
            product: { select: { id: true, name: true, sku: true, unit: true } },
            supplier: { select: { id: true, name: true } },
          },
        }),
        prisma.stockMovement.findMany({
          orderBy: { createdAt: "desc" },
          take: 50,
          include: {
            product: { select: { id: true, name: true, sku: true, unit: true } },
            batch: { select: { id: true, batchNumber: true } },
            performedBy: { select: { id: true, name: true, email: true } },
          },
        }),
        prisma.stockBatch.groupBy({
          by: ["productId"],
          where: {
            remainingQty: { gt: 0 },
            OR: [{ expiresAt: null }, { expiresAt: { gte: now } }],
          },
          _sum: { remainingQty: true },
        }),
        prisma.stockBatch.groupBy({
          by: ["productId"],
          where: {
            remainingQty: { gt: 0 },
            expiresAt: { lt: now },
          },
          _sum: { remainingQty: true },
        }),
      ]);

    const productStocks: Record<string, number> = {};
    for (const row of usableGrouped) {
      productStocks[row.productId] = row._sum.remainingQty ?? 0;
    }

    const expiredStocks: Record<string, number> = {};
    for (const row of expiredGrouped) {
      expiredStocks[row.productId] = row._sum.remainingQty ?? 0;
    }

    return NextResponse.json({
      batches: batches.map((b) => ({
        ...b,
        unitCost: Number(b.unitCost),
      })),
      movements,
      productStocks,
      expiredStocks,
    });
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error("Failed to fetch stock overview:", error);
    return NextResponse.json(
      { error: "Failed to load stock data." },
      { status: 500 }
    );
  }
}
