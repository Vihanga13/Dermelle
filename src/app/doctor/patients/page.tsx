import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/admin/session";
import { DoctorTopBar } from "@/components/doctor/DoctorTopBar";

export default async function DoctorPatientsPage() {
  const session = await getAuthSession();
  if (!session) redirect("/doctor/login");
  if (session.role !== "DOCTOR") {
    redirect(session.role === "CUSTOMER" ? "/account" : "/admin");
  }

  const doctorProfile = await prisma.doctorProfile.findUnique({
    where: { userId: session.sub },
    select: { id: true },
  });

  const patients = await prisma.customer.findMany({
    where: doctorProfile
      ? { appointments: { some: { doctorId: doctorProfile.id } } }
      : {},
    orderBy: { fullName: "asc" },
    include: {
      treatmentSessions: {
        orderBy: { completedAt: "desc" },
        take: 5,
        include: {
          treatment: { select: { name: true } },
        },
      },
    },
  });

  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <DoctorTopBar user={session} />
      <main className="flex-1 py-10 lg:py-14">
        <div className="mx-auto max-w-[1440px] space-y-6 px-6 lg:px-10">
          <div className="border-b border-border-warm pb-5">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-taupe-dark">
              Authorized Patient Records
            </p>
            <h1 className="mt-1 font-serif text-3xl text-charcoal">
              My Patients
            </h1>
          </div>

          {patients.length === 0 ? (
            <div className="rounded-2xl border border-border-warm bg-white p-8 text-center text-sm text-muted-ink">
              No patients assigned to you yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {patients.map((p) => (
                <div
                  key={p.id}
                  className="rounded-2xl border border-border-warm bg-white p-6 space-y-3"
                >
                  <div>
                    <h2 className="font-serif text-xl text-charcoal">
                      {p.fullName}
                    </h2>
                    <p className="text-xs text-muted-ink">
                      {p.phone} {p.email ? `· ${p.email}` : ""}
                    </p>
                  </div>

                  <div className="border-t border-border-warm pt-3">
                    <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.12em] text-taupe-dark">
                      Recent Treatments
                    </p>
                    {p.treatmentSessions.length === 0 ? (
                      <p className="text-xs text-muted-ink">
                        No completed sessions recorded yet.
                      </p>
                    ) : (
                      <ul className="space-y-1.5 text-xs">
                        {p.treatmentSessions.map((s) => (
                          <li key={s.id} className="text-charcoal">
                            <span className="font-medium">
                              {s.treatment.name}
                            </span>{" "}
                            ·{" "}
                            <span className="text-muted-ink">
                              {s.completedAt.toLocaleDateString("en-LK", {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                                timeZone: "Asia/Colombo",
                              })}
                            </span>
                            {s.notes && (
                              <p className="text-muted-ink">{s.notes}</p>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
