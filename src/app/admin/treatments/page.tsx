import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/admin/session";
import { TreatmentsManager } from "@/components/admin/TreatmentsManager";

export default async function AdminTreatmentsPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const now = new Date();
  const rawProducts = await prisma.product.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    include: {
      batches: {
        where: {
          remainingQty: { gt: 0 },
          OR: [{ expiresAt: null }, { expiresAt: { gte: now } }],
        },
        select: { remainingQty: true },
      },
    },
  });

  const products = rawProducts.map((p) => ({
    id: p.id,
    name: p.name,
    sku: p.sku,
    unit: p.unit,
    type: p.type,
    usableStock: p.batches.reduce((sum, b) => sum + b.remainingQty, 0),
  }));

  return <TreatmentsManager user={session} products={products} />;
}
