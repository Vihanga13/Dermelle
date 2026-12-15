import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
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

    const [batches, movements] = await Promise.all([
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
    ]);

    return NextResponse.json({
      batches: batches.map((b) => ({
        ...b,
        unitCost: Number(b.unitCost),
      })),
      movements,
    });
  } catch (error) {
    console.error("Failed to fetch stock overview:", error);
    return NextResponse.json(
      { error: "Failed to load stock data." },
      { status: 500 }
    );
  }
}
