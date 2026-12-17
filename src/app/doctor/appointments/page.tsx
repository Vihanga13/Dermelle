import React from "react";
import { redirect } from "next/navigation";
import { getAuthSession } from "@/lib/admin/session";
import { DoctorTopBar } from "@/components/doctor/DoctorTopBar";
import { DoctorAppointmentsView } from "@/components/doctor/DoctorAppointmentsView";

export default async function DoctorAppointmentsPage() {
  const session = await getAuthSession();
  if (!session) redirect("/doctor/login");
  if (session.role !== "DOCTOR") {
    redirect(session.role === "CUSTOMER" ? "/account" : "/admin");
  }

  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <DoctorTopBar user={session} />
      <main className="flex-1 py-10 lg:py-14">
        <div className="mx-auto max-w-[1440px] space-y-6 px-6 lg:px-10">
          <div className="border-b border-border-warm pb-5">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-taupe-dark">
              Assigned Schedule
            </p>
            <h1 className="mt-1 font-serif text-3xl text-charcoal">
              Doctor Appointments
            </h1>
          </div>
          <DoctorAppointmentsView />
        </div>
      </main>
    </div>
  );
}
