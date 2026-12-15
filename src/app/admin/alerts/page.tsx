import React from "react";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin/session";
import { getInventoryAlerts } from "@/lib/admin/inventory-alerts";
import { AlertsManager } from "@/components/admin/AlertsManager";

export default async function AdminAlertsPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const data = await getInventoryAlerts();
  return <AlertsManager user={session} data={data} />;
}
