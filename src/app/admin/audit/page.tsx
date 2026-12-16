import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/admin/session";
import { AdminTopBar } from "@/components/admin/AdminTopBar";

export default async function AdminAuditPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  if (session.role !== "ADMIN") redirect("/admin");

  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <AdminTopBar user={session} />
      <main className="flex-1 py-8 lg:py-10">
        <div className="mx-auto max-w-[1440px] space-y-6 px-6 lg:px-10">
          <div className="border-b border-border-warm pb-5">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-taupe-dark">
              Compliance &amp; Traceability
            </p>
            <h1 className="mt-1 font-serif text-3xl text-charcoal lg:text-4xl">
              Clinic Audit Log
            </h1>
            <p className="mt-1.5 text-sm text-muted-ink">
              Immutable trail of sensitive clinic actions: appointment
              reassignments, treatment completions, payments, stock adjustments,
              and customer updates.
            </p>
          </div>

          {logs.length === 0 ? (
            <div className="rounded-2xl border border-border-warm bg-white p-10 text-center text-sm text-muted-ink">
              No audit events recorded yet.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-border-warm bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border-warm bg-cream/70 text-[11px] font-medium uppercase tracking-[0.12em] text-muted-ink">
                  <tr>
                    <th className="px-5 py-3.5">Timestamp</th>
                    <th className="px-5 py-3.5">Actor</th>
                    <th className="px-5 py-3.5">Action</th>
                    <th className="px-5 py-3.5">Entity</th>
                    <th className="px-5 py-3.5">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-warm text-xs">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-cream/50">
                      <td className="whitespace-nowrap px-5 py-3.5 text-muted-ink">
                        {log.createdAt.toLocaleString("en-LK", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                          timeZone: "Asia/Colombo",
                        })}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-charcoal">
                          {log.actorEmail ?? "System"}
                        </p>
                        {log.actorRole && (
                          <p className="text-[10px] uppercase text-muted-ink">
                            {log.actorRole}
                          </p>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5">
                        <span className="rounded-full bg-beige px-2.5 py-0.5 text-[10px] font-medium uppercase text-charcoal">
                          {log.action}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-muted-ink">
                        {log.entityType}
                      </td>
                      <td className="px-5 py-3.5 text-charcoal">
                        {log.summary}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
