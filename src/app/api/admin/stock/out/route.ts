import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { allocateFefoStockOut } from "@/lib/admin/fefo-stock-out";
import {
  ADMIN_STAFF_ROLES,
  handleAuthError,
  requireRole,
} from "@/lib/admin-permissions";

const REASON_LABELS: Record<string, string> = {
  RETAIL_SALE: "Retail sale",
  CLINIC_USAGE: "Clinic treatment usage",
  DAMAGED: "Damaged stock",
  INTERNAL_USE: "Internal use",
  OTHER: "Other",
};

export async function POST(request: NextRequest) {
  try {
    const session = await requireRole(ADMIN_STAFF_ROLES);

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

    const result = await prisma.$transaction((tx) =>
      allocateFefoStockOut(tx, {
        productId,
        productName: product.name,
        quantity,
        reason,
        reference,
        performedById: session.sub,
      })
    );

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
    const authRes = handleAuthError(error);
    if (authRes) return authRes;

    console.error("Stock Out transaction failed:", error);
    return NextResponse.json(
      { error: "Failed to record stock issue." },
      { status: 500 }
    );
  }
}
