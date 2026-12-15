import React from "react";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin/session";
import { AdminTopBar } from "@/components/admin/AdminTopBar";
import { DoctorsManager } from "@/components/admin/DoctorsManager";

export default async function AdminDoctorsPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <AdminTopBar user={session} />
      <main className="flex-1 py-8 lg:py-10">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
          <DoctorsManager isAdmin={session.role === "ADMIN"} />
        </div>
      </main>
    </div>
  );
}
