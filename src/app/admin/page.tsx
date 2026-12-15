import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/admin/session";
import {
  getInventoryAlerts,
  InventoryAlertsData,
} from "@/lib/admin/inventory-alerts";
import {
  AdminDashboardShell,
  AdminDashboardStats,
} from "@/components/admin/AdminDashboardShell";

export default async function AdminDashboardPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  let dbReady = true;
  let stats: AdminDashboardStats = {
    products: 0,
    categories: 0,
    suppliers: 0,
    batches: 0,
    movements: 0,
    users: 0,
  };
  let alertsSummary: InventoryAlertsData["summary"] = {
    expiredBatchesCount: 0,
    expiring7Count: 0,
    expiring30Count: 0,
    expiring60Count: 0,
    nearExpiryCount: 0,
    lowStockCount: 0,
    totalQuarantinedQty: 0,
    totalDamagedQty: 0,
  };

  try {
    const [
      products,
      categories,
      suppliers,
      batches,
      movements,
      users,
      alertsData,
    ] = await Promise.all([
      prisma.product.count(),
      prisma.category.count(),
      prisma.supplier.count(),
      prisma.stockBatch.count(),
      prisma.stockMovement.count(),
      prisma.user.count(),
      getInventoryAlerts(),
    ]);

    stats = { products, categories, suppliers, batches, movements, users };
    alertsSummary = alertsData.summary;
  } catch {
    dbReady = false;
  }

  return (
    <AdminDashboardShell
      user={session}
      stats={stats}
      alerts={alertsSummary}
      dbReady={dbReady}
    />
  );
}
