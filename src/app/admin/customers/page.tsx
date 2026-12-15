import React from "react";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin/session";
import { CustomersManager } from "@/components/admin/CustomersManager";

export default async function AdminCustomersPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  return <CustomersManager user={session} />;
}
