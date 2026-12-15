import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/admin/session";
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

  try {
    const [products, categories, suppliers, batches, movements, users] =
      await Promise.all([
        prisma.product.count(),
        prisma.category.count(),
        prisma.supplier.count(),
        prisma.stockBatch.count(),
        prisma.stockMovement.count(),
        prisma.user.count(),
      ]);

    stats = { products, categories, suppliers, batches, movements, users };
  } catch {
    dbReady = false;
  }

  return <AdminDashboardShell user={session} stats={stats} dbReady={dbReady} />;
}
