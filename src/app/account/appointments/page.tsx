import React from "react";
import { redirect } from "next/navigation";
import { getAuthSession } from "@/lib/admin/session";
import { AccountTopBar } from "@/components/account/AccountTopBar";
import { CustomerAppointmentsView } from "@/components/account/CustomerAppointmentsView";

export default async function CustomerAppointmentsPage() {
  const session = await getAuthSession();
  if (!session) redirect("/login");
  if (session.role !== "CUSTOMER") redirect("/login");

  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <AccountTopBar user={session} />
      <main className="flex-1 py-10 lg:py-14">
        <div className="mx-auto max-w-[1440px] space-y-6 px-6 lg:px-10">
          <div className="border-b border-border-warm pb-5">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-taupe-dark">
              Appointments
            </p>
            <h1 className="mt-1 font-serif text-3xl text-charcoal">
              My Clinic Appointments
            </h1>
          </div>
          <CustomerAppointmentsView />
        </div>
      </main>
    </div>
  );
}
