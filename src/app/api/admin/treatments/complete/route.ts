import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { allocateFefoStockOut } from "@/lib/admin/fefo-stock-out";
import {
  CLINICAL_MANAGER_ROLES,
  handleAuthError,
  requireRole,
} from "@/lib/admin-permissions";

export async function POST(request: NextRequest) {
  try {
    const session = await requireRole(CLINICAL_MANAGER_ROLES);

    const body = await request.json();
    const treatmentId =
      typeof body?.treatmentId === "string" ? body.treatmentId.trim() : "";
    const customerId =
      typeof body?.customerId === "string" && body.customerId.trim()
        ? body.customerId.trim()
        : null;
    const patientName =
      typeof body?.patientName === "string" ? body.patientName.trim() : "";
    const patientPhone =
      typeof body?.patientPhone === "string"
        ? body.patientPhone.trim() || null
        : null;
    const notes =
      typeof body?.notes === "string" ? body.notes.trim() || null : null;

    if (!treatmentId || !patientName) {
      return NextResponse.json(
        { error: "Treatment and patient name are required." },
        { status: 400 }
      );
    }

    const treatment = await prisma.treatment.findUnique({
      where: { id: treatmentId },
      select: { id: true, name: true, price: true },
    });
    if (!treatment) {
      return NextResponse.json(
        { error: "Treatment not found." },
        { status: 404 }
      );
    }

    const totalFee =
      body?.totalFee !== undefined && Number.isFinite(Number(body.totalFee))
        ? Math.max(0, Number(body.totalFee))
        : Number(treatment.price);

    // Aggregate quantities per productId in case a product appears twice
    const usageMap = new Map<string, number>();
    if (Array.isArray(body?.usages)) {
      for (const item of body.usages) {
        const pid =
          typeof item?.productId === "string" ? item.productId.trim() : "";
        const qty = Number(item?.quantity);
        if (!pid) continue;
        if (!Number.isInteger(qty) || qty <= 0) {
          return NextResponse.json(
            { error: "Each consumed product quantity must be a positive whole number." },
            { status: 400 }
          );
        }
        usageMap.set(pid, (usageMap.get(pid) ?? 0) + qty);
      }
    }

    const usageEntries = Array.from(usageMap.entries());
    const productLookup =
      usageEntries.length > 0
        ? await prisma.product.findMany({
            where: { id: { in: usageEntries.map(([pid]) => pid) } },
            select: { id: true, name: true },
          })
        : [];
    const nameById = new Map(productLookup.map((p) => [p.id, p.name]));

    const result = await prisma.$transaction(async (tx) => {
      const completedSession = await tx.treatmentSession.create({
        data: {
          treatmentId: treatment.id,
          customerId,
          patientName,
          patientPhone,
          notes,
          totalFee,
          performedById: session.sub,
          usages:
            usageEntries.length > 0
              ? {
                  create: usageEntries.map(([productId, quantity]) => ({
                    productId,
                    quantity,
                  })),
                }
              : undefined,
        },
        include: {
          treatment: { select: { id: true, name: true, category: true } },
          performedBy: { select: { id: true, name: true } },
          usages: {
            include: {
              product: {
                select: { id: true, name: true, sku: true, unit: true },
              },
            },
          },
        },
      });

      const allocations: Array<{
        productId: string;
        productName: string;
        batches: Array<{ batchNumber: string; quantity: number }>;
      }> = [];

      for (const [productId, quantity] of usageEntries) {
        const productName = nameById.get(productId) ?? "Unknown product";
        const alloc = await allocateFefoStockOut(tx, {
          productId,
          productName,
          quantity,
          reason: `Clinic treatment usage: ${treatment.name}`,
          reference: `TX-${completedSession.id.slice(-6).toUpperCase()}`,
          performedById: session.sub,
        });
        allocations.push({
          productId,
          productName,
          batches: alloc.allocations.map((b) => ({
            batchNumber: b.batchNumber,
            quantity: b.quantity,
          })),
        });
      }

      return { session: completedSession, allocations };
    });

    return NextResponse.json(
      {
        session: {
          ...result.session,
          totalFee: Number(result.session.totalFee),
        },
        allocations: result.allocations,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Error) {
      if (error.message.startsWith("INSUFFICIENT_STOCK:")) {
        const [, avail, name] = error.message.split(":");
        return NextResponse.json(
          {
            error: `Cannot complete treatment: insufficient usable stock for "${name}" (Available: ${avail}).`,
          },
          { status: 409 }
        );
      }
      if (error.message === "CONCURRENCY_CONFLICT") {
        return NextResponse.json(
          { error: "Stock changed concurrently. Please retry." },
          { status: 409 }
        );
      }
    }
    const authRes = handleAuthError(error);
    if (authRes) return authRes;

    console.error("Treatment completion failed:", error);
    return NextResponse.json(
      { error: "Failed to complete treatment session." },
      { status: 500 }
    );
  }
}
