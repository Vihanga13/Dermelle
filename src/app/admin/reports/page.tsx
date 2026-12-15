import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/admin/session";
import { getInventoryReports } from "@/lib/admin/inventory-reports";
import { getBusinessReports } from "@/lib/admin/business-reports";
import { ReportsManager } from "@/components/admin/ReportsManager";

export default async function AdminReportsPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const [initialData, initialBusinessData, categories, products] =
    await Promise.all([
      getInventoryReports(),
      getBusinessReports("month"),
      prisma.category.findMany({
        orderBy: { name: "asc" },
        select: { id: true, name: true },
      }),
      prisma.product.findMany({
        orderBy: { name: "asc" },
        select: { id: true, name: true, sku: true },
      }),
    ]);

  return (
    <ReportsManager
      user={session}
      initialData={initialData}
      initialBusinessData={initialBusinessData}
      categories={categories}
      products={products}
    />
  );
}
