import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, CalendarCheck, ClipboardCheck, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/admin/session";
import { getColomboDayBounds, getColomboTodayStr } from "@/lib/admin/payments";
import { DoctorTopBar } from "@/components/doctor/DoctorTopBar";

export default async function DoctorDashboardPage() {
  const session = await getAuthSession();
  if (!session) redirect("/doctor/login");
  if (session.role !== "DOCTOR") {
    redirect(session.role === "CUSTOMER" ? "/account" : "/admin");
  }

  const doctorProfile = await prisma.doctorProfile.findUnique({
    where: { userId: session.sub },
    select: { id: true, specialty: true, isAvailable: true },
  });

  const { start: dayStart, end: dayEnd } = getColomboDayBounds(
    getColomboTodayStr()
  );

  const whereScope = doctorProfile ? { doctorId: doctorProfile.id } : {};

  const [todayCount, upcomingCount, completedCount, todayAppointments] =
    await Promise.all([
      prisma.appointment.count({
        where: { ...whereScope, startAt: { gte: dayStart, lt: dayEnd } },
      }),
      prisma.appointment.count({
        where: {
          ...whereScope,
          status: { in: ["PENDING", "CONFIRMED"] },
          startAt: { gte: dayStart },
        },
      }),
      prisma.treatmentSession.count({
        where: { performedById: session.sub },
      }),
      prisma.appointment.findMany({
        where: { ...whereScope, startAt: { gte: dayStart, lt: dayEnd } },
        orderBy: { startAt: "asc" },
        include: {
          customer: { select: { fullName: true, phone: true } },
          treatment: { select: { name: true, durationMinutes: true } },
        },
      }),
    ]);

  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <DoctorTopBar user={session} />
      <main className="flex-1 py-10 lg:py-14">
        <div className="mx-auto max-w-[1440px] space-y-8 px-6 lg:px-10">
          <div className="flex flex-col justify-between gap-4 border-b border-border-warm pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-taupe-dark">
                {doctorProfile?.specialty || "Clinical Practice"}
              </p>
              <h1 className="mt-1 font-serif text-3xl text-charcoal sm:text-4xl">
                Welcome, {session.name}
              </h1>
            </div>
            <Link
              href="/doctor/appointments"
              className="inline-flex items-center gap-2 rounded-full bg-deep-brown px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-cream hover:bg-taupe-dark"
            >
              Open Full Schedule
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div className="rounded-2xl border border-border-warm bg-white p-6">
              <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                <span>Today&apos;s Assigned</span>
                <CalendarCheck className="h-4 w-4 text-taupe-dark" />
              </div>
              <p className="mt-3 font-serif text-4xl text-charcoal">
                {todayCount}
              </p>
            </div>
            <div className="rounded-2xl border border-border-warm bg-white p-6">
              <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                <span>Upcoming Visits</span>
                <Users className="h-4 w-4 text-taupe-dark" />
              </div>
              <p className="mt-3 font-serif text-4xl text-charcoal">
                {upcomingCount}
              </p>
            </div>
            <div className="rounded-2xl border border-border-warm bg-white p-6">
              <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                <span>Sessions Completed</span>
                <ClipboardCheck className="h-4 w-4 text-emerald-700" />
              </div>
              <p className="mt-3 font-serif text-4xl text-charcoal">
                {completedCount}
              </p>
            </div>
          </div>

          <section className="rounded-2xl border border-border-warm bg-white p-6">
            <h2 className="mb-4 font-serif text-2xl text-charcoal">
              Today&apos;s Assigned Schedule
            </h2>
            {todayAppointments.length === 0 ? (
              <p className="text-xs text-muted-ink">
                No appointments assigned to you for today.
              </p>
            ) : (
              <div className="divide-y divide-border-warm">
                {todayAppointments.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center justify-between py-3 text-xs"
                  >
                    <div>
                      <p className="font-medium text-charcoal">
                        {new Date(a.startAt).toLocaleTimeString("en-LK", {
                          hour: "2-digit",
                          minute: "2-digit",
                          timeZone: "Asia/Colombo",
                        })}{" "}
                        — {a.customer.fullName}
                      </p>
                      <p className="text-muted-ink">
                        {a.treatment.name} ({a.treatment.durationMinutes} min) ·{" "}
                        {a.customer.phone}
                      </p>
                    </div>
                    <span className="rounded-full bg-beige px-2.5 py-0.5 text-[10px] font-medium uppercase text-charcoal">
                      {a.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
