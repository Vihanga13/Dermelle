import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/admin/session";
import { StockManager } from "@/components/admin/StockManager";

export default async function AdminStockPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const [rawProducts, suppliers] = await Promise.all([
    prisma.product.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        sku: true,
        unit: true,
        costPrice: true,
        supplierId: true,
      },
    }),
    prisma.supplier.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  const products = rawProducts.map((p) => ({
    ...p,
    costPrice: Number(p.costPrice),
  }));

  return (
    <StockManager user={session} products={products} suppliers={suppliers} />
  );
}
