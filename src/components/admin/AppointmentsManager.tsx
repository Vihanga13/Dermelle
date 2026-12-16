"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Calendar as CalendarIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  List,
  Plus,
  Search,
  Sparkles,
  XCircle,
} from "lucide-react";
import type { AdminSessionPayload } from "@/lib/admin/token";
import { AdminTopBar } from "./AdminTopBar";
import {
  AppointmentCustomerOption,
  AppointmentFormModal,
  AppointmentTreatmentOption,
} from "./AppointmentFormModal";
import { AppointmentCompleteTreatmentModal } from "./AppointmentCompleteTreatmentModal";
import type { ConsumableProductOption } from "./TreatmentFormModal";

interface AppointmentRow {
  id: string;
  customerId: string;
  treatmentId: string;
  doctorId: string | null;
  specialistName: string | null;
  startAt: string;
  endAt: string;
  status: "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED" | "NO_SHOW";
  customerNotes: string | null;
  adminNotes: string | null;
  source: string;
  customer: {
    id: string;
    fullName: string;
    phone: string;
    email: string | null;
  };
  treatment: {
    id: string;
    name: string;
    category: string;
    durationMinutes: number;
    price: number;
  };
  doctor: {
    id: string;
    user: { name: string };
  } | null;
  treatmentSession: { id: string; completedAt: string } | null;
}

interface DoctorOption {
  id: string;
  name: string;
  specialty: string | null;
}

interface AppointmentsManagerProps {
  user: AdminSessionPayload;
  customers: AppointmentCustomerOption[];
  treatments: AppointmentTreatmentOption[];
  products: ConsumableProductOption[];
  doctors: DoctorOption[];
}

const STATUS_STYLE: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-900",
  CONFIRMED: "bg-emerald-50 text-emerald-800",
  COMPLETED: "bg-deep-brown text-cream",
  CANCELLED: "bg-rose-50 text-rose-800",
  NO_SHOW: "bg-beige text-muted-ink",
};

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString("en-LK", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Colombo",
  });
}

function formatDay(iso: string) {
  return new Date(iso).toLocaleDateString("en-LK", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "Asia/Colombo",
  });
}

function shiftDate(dateStr: string, period: "day" | "week" | "month", delta: number) {
  const d = new Date(`${dateStr}T00:00:00Z`);
  if (period === "day") d.setUTCDate(d.getUTCDate() + delta);
  else if (period === "week") d.setUTCDate(d.getUTCDate() + delta * 7);
  else d.setUTCMonth(d.getUTCMonth() + delta);
  return d.toISOString().slice(0, 10);
}

export function AppointmentsManager({
  user,
  customers,
  treatments,
  products,
  doctors,
}: AppointmentsManagerProps) {
  const [displayMode, setDisplayMode] = useState<"list" | "calendar">("list");
  const [period, setPeriod] = useState<"day" | "week" | "month">("week");
  const [anchorDate, setAnchorDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [statusFilter, setStatusFilter] = useState("");
  const [q, setQ] = useState("");
  const [appointments, setAppointments] = useState<AppointmentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [rescheduleTarget, setRescheduleTarget] = useState<{
    id: string;
    customerName: string;
    treatmentId: string;
    treatmentName: string;
    startAt: string;
    adminNotes: string | null;
  } | null>(null);

  const [completeTxTarget, setCompleteTxTarget] = useState<{
    id: string;
    customerName: string;
    treatmentName: string;
    defaultFee: number;
    defaultConsumables: Array<{ productId: string; defaultQty: number }>;
  } | null>(null);

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        view: period,
        date: anchorDate,
      });
      if (statusFilter) params.set("status", statusFilter);
      if (q.trim()) params.set("q", q.trim());

      const res = await fetch(`/api/admin/appointments?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Failed to load appointments.");
      } else {
        setAppointments(data.appointments ?? []);
      }
    } catch {
      setError("Network error loading appointments.");
    } finally {
      setLoading(false);
    }
  }, [period, anchorDate, statusFilter, q]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadAppointments();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadAppointments]);

  const updateStatus = async (
    id: string,
    status: "CONFIRMED" | "COMPLETED" | "CANCELLED" | "NO_SHOW"
  ) => {
    setError(null);
    setNotice(null);
    const res = await fetch(`/api/admin/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data?.error || "Failed to update appointment status.");
    } else {
      loadAppointments();
    }
  };

  const assignDoctor = async (id: string, doctorId: string) => {
    setError(null);
    setNotice(null);
    const res = await fetch(`/api/admin/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ doctorId: doctorId || null }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data?.error || "Failed to assign doctor.");
    } else {
      setNotice("Doctor assignment updated.");
      loadAppointments();
    }
  };

  // Group by YYYY-MM-DD in Colombo timezone for Calendar view
  const groupedByDay = useMemo(() => {
    const map = new Map<string, AppointmentRow[]>();
    for (const a of appointments) {
      const key = new Date(a.startAt).toLocaleDateString("en-CA", {
        timeZone: "Asia/Colombo",
      });
      const list = map.get(key) ?? [];
      list.push(a);
      map.set(key, list);
    }
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [appointments]);

  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <AdminTopBar user={user} />

      <main className="flex-1 py-10 lg:py-14">
        <div className="mx-auto max-w-[1520px] px-6 lg:px-10">
          {/* Header */}
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-taupe-dark">
                Clinic Operations · Scheduling
              </p>
              <h1 className="mt-1 font-serif text-3xl font-light text-charcoal sm:text-4xl">
                Appointment Management
              </h1>
            </div>
            <button
              type="button"
              disabled={customers.length === 0 || treatments.length === 0}
              onClick={() => {
                setRescheduleTarget(null);
                setFormOpen(true);
              }}
              className="inline-flex cursor-pointer items-center gap-2 self-start rounded-full bg-deep-brown px-6 py-3 text-[11px] font-medium uppercase tracking-[0.14em] text-cream hover:bg-taupe-dark disabled:opacity-50 sm:self-auto"
            >
              <Plus className="h-4 w-4" strokeWidth={1.5} />
              New Appointment
            </button>
          </div>

          {/* Controls Bar */}
          <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-border-warm bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {/* Calendar vs List */}
              <div className="inline-flex rounded-full border border-border-warm bg-beige/70 p-1">
                <button
                  type="button"
                  onClick={() => setDisplayMode("list")}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.12em] ${
                    displayMode === "list"
                      ? "bg-deep-brown text-cream"
                      : "text-muted-ink"
                  }`}
                >
                  <List className="h-3.5 w-3.5" /> List
                </button>
                <button
                  type="button"
                  onClick={() => setDisplayMode("calendar")}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.12em] ${
                    displayMode === "calendar"
                      ? "bg-deep-brown text-cream"
                      : "text-muted-ink"
                  }`}
                >
                  <CalendarIcon className="h-3.5 w-3.5" /> Calendar
                </button>
              </div>

              {/* Day / Week / Month */}
              <div className="inline-flex rounded-full border border-border-warm bg-beige/70 p-1">
                {(["day", "week", "month"] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPeriod(p)}
                    className={`cursor-pointer rounded-full px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.12em] ${
                      period === p
                        ? "bg-deep-brown text-cream"
                        : "text-muted-ink"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>

              {/* Date Nav */}
              <div className="inline-flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    setAnchorDate((d) => shiftDate(d, period, -1))
                  }
                  aria-label="Previous period"
                  className="cursor-pointer rounded-full border border-border-warm p-2 hover:bg-beige"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <input
                  type="date"
                  value={anchorDate}
                  onChange={(e) => setAnchorDate(e.target.value)}
                  className="rounded-xl border border-border-warm bg-cream px-2.5 py-1.5 text-xs text-charcoal"
                />
                <button
                  type="button"
                  onClick={() => setAnchorDate((d) => shiftDate(d, period, 1))}
                  aria-label="Next period"
                  className="cursor-pointer rounded-full border border-border-warm p-2 hover:bg-beige"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-ink"
                  strokeWidth={1.25}
                />
                <input
                  type="search"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search client or treatment..."
                  className="rounded-xl border border-border-warm bg-cream py-2 pl-9 pr-3 text-xs text-charcoal focus:outline-none"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-border-warm bg-cream px-3 py-2 text-xs text-charcoal"
              >
                <option value="">All Statuses</option>
                <option value="PENDING">Pending</option>
                <option value="CONFIRMED">Confirmed</option>
                <option value="COMPLETED">Completed</option>
                <option value="CANCELLED">Cancelled</option>
                <option value="NO_SHOW">No-Show</option>
              </select>
            </div>
          </div>

          {notice && (
            <div className="mb-6 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs text-emerald-900">
              {notice}
            </div>
          )}
          {error && (
            <div className="mb-6 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800">
              {error}
            </div>
          )}

          {/* Calendar View */}
          {displayMode === "calendar" ? (
            loading ? (
              <div className="rounded-2xl border border-border-warm bg-white p-12 text-center text-sm text-muted-ink">
                Loading calendar...
              </div>
            ) : groupedByDay.length === 0 ? (
              <div className="rounded-2xl border border-border-warm bg-white p-14 text-center text-sm text-muted-ink">
                No appointments scheduled in this {period}.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {groupedByDay.map(([dayKey, items]) => (
                  <div
                    key={dayKey}
                    className="rounded-2xl border border-border-warm bg-white p-5"
                  >
                    <p className="mb-4 border-b border-border-warm pb-2 font-serif text-xl text-charcoal">
                      {formatDay(items[0].startAt)}
                    </p>
                    <div className="space-y-3">
                      {items.map((a) => (
                        <div
                          key={a.id}
                          className="rounded-xl border border-border-warm bg-cream/60 p-3.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-medium text-charcoal">
                              {formatTime(a.startAt)} – {formatTime(a.endAt)}
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-medium uppercase ${
                                STATUS_STYLE[a.status]
                              }`}
                            >
                              {a.status}
                            </span>
                          </div>
                          <p className="mt-1.5 font-medium text-charcoal">
                            {a.treatment.name}
                          </p>
                          <Link
                            href={`/admin/customers/${a.customer.id}`}
                            className="text-xs text-muted-ink hover:underline"
                          >
                            {a.customer.fullName} · {a.customer.phone}
                          </Link>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : (
            /* List View */
            <div className="overflow-hidden rounded-2xl border border-border-warm bg-white">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-border-warm bg-beige/60 text-[10px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                      <th className="px-5 py-3.5">Date &amp; Time</th>
                      <th className="px-5 py-3.5">Customer</th>
                      <th className="px-5 py-3.5">Treatment</th>
                      <th className="px-5 py-3.5">Notes</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-warm">
                    {loading ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="px-5 py-12 text-center text-muted-ink"
                        >
                          Loading appointments...
                        </td>
                      </tr>
                    ) : appointments.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="px-5 py-14 text-center text-muted-ink"
                        >
                          No appointments found for this {period}.
                        </td>
                      </tr>
                    ) : (
                      appointments.map((a) => {
                        const matchedTreatment = treatments.find(
                          (t) => t.id === a.treatmentId
                        );
                        return (
                          <tr key={a.id} className="hover:bg-cream/60">
                            <td className="whitespace-nowrap px-5 py-4 text-xs">
                              <p className="font-medium text-charcoal">
                                {formatDay(a.startAt)}
                              </p>
                              <p className="text-muted-ink">
                                {formatTime(a.startAt)} – {formatTime(a.endAt)}
                              </p>
                            </td>
                            <td className="px-5 py-4">
                              <Link
                                href={`/admin/customers/${a.customer.id}`}
                                className="font-medium text-charcoal hover:underline"
                              >
                                {a.customer.fullName}
                              </Link>
                              <p className="text-xs text-muted-ink">
                                {a.customer.phone} · {a.source}
                              </p>
                            </td>
                            <td className="px-5 py-4">
                              <p className="font-medium text-charcoal">
                                {a.treatment.name}
                              </p>
                              <p className="text-xs text-muted-ink">
                                {a.treatment.durationMinutes} min
                              </p>
                              <div className="mt-1.5">
                                <select
                                  aria-label="Assign doctor"
                                  value={a.doctorId ?? ""}
                                  disabled={
                                    a.status === "CANCELLED" ||
                                    a.status === "COMPLETED"
                                  }
                                  onChange={(e) =>
                                    assignDoctor(a.id, e.target.value)
                                  }
                                  className="rounded-lg border border-border-warm bg-cream px-2 py-1 text-[11px] text-charcoal disabled:opacity-60"
                                >
                                  <option value="">Unassigned doctor</option>
                                  {doctors.map((d) => (
                                    <option key={d.id} value={d.id}>
                                      {d.name}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </td>
                            <td className="px-5 py-4 text-xs text-muted-ink">
                              {a.customerNotes && (
                                <p>Client: {a.customerNotes}</p>
                              )}
                              {a.adminNotes && (
                                <p className="text-charcoal">
                                  Admin: {a.adminNotes}
                                </p>
                              )}
                              {!a.customerNotes && !a.adminNotes && "—"}
                            </td>
                            <td className="whitespace-nowrap px-5 py-4">
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em] ${
                                  STATUS_STYLE[a.status]
                                }`}
                              >
                                {a.status}
                              </span>
                              {a.treatmentSession && (
                                <span className="mt-1 block text-[10px] text-emerald-800">
                                  Treatment Recorded
                                </span>
                              )}
                            </td>
                            <td className="whitespace-nowrap px-5 py-4 text-right">
                              <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                                {a.status === "PENDING" && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateStatus(a.id, "CONFIRMED")
                                    }
                                    className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-emerald-700 px-3 py-1 text-[10px] font-medium uppercase text-white hover:bg-emerald-800"
                                  >
                                    <Check className="h-3 w-3" /> Confirm
                                  </button>
                                )}

                                {(a.status === "PENDING" ||
                                  a.status === "CONFIRMED") && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setRescheduleTarget({
                                          id: a.id,
                                          customerName: a.customer.fullName,
                                          treatmentId: a.treatmentId,
                                          treatmentName: a.treatment.name,
                                          startAt: a.startAt,
                                          adminNotes: a.adminNotes,
                                        });
                                        setFormOpen(true);
                                      }}
                                      className="cursor-pointer rounded-full border border-border-warm px-3 py-1 text-[10px] font-medium uppercase text-charcoal hover:bg-beige"
                                    >
                                      Reschedule
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateStatus(a.id, "COMPLETED")
                                      }
                                      className="cursor-pointer rounded-full border border-border-warm px-3 py-1 text-[10px] font-medium uppercase text-charcoal hover:bg-beige"
                                    >
                                      Mark Done
                                    </button>
                                  </>
                                )}

                                {!a.treatmentSession &&
                                  a.status !== "CANCELLED" &&
                                  a.status !== "NO_SHOW" && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setCompleteTxTarget({
                                          id: a.id,
                                          customerName: a.customer.fullName,
                                          treatmentName: a.treatment.name,
                                          defaultFee: a.treatment.price,
                                          defaultConsumables:
                                            matchedTreatment?.consumables ?? [],
                                        })
                                      }
                                      className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-deep-brown px-3 py-1 text-[10px] font-medium uppercase text-cream hover:bg-taupe-dark"
                                    >
                                      <Sparkles className="h-3 w-3" /> Record
                                      Treatment
                                    </button>
                                  )}

                                {(a.status === "PENDING" ||
                                  a.status === "CONFIRMED") && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateStatus(a.id, "CANCELLED")
                                    }
                                    aria-label="Cancel appointment"
                                    className="cursor-pointer rounded-full p-1.5 text-rose-700 hover:bg-rose-50"
                                  >
                                    <XCircle className="h-4 w-4" strokeWidth={1.25} />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>

      {formOpen && (
        <AppointmentFormModal
          customers={customers}
          treatments={treatments}
          rescheduleTarget={rescheduleTarget}
          onSaved={() => {
            setFormOpen(false);
            setRescheduleTarget(null);
            loadAppointments();
          }}
          onClose={() => {
            setFormOpen(false);
            setRescheduleTarget(null);
          }}
        />
      )}

      {completeTxTarget && (
        <AppointmentCompleteTreatmentModal
          appointment={completeTxTarget}
          products={products}
          onCompleted={() => {
            setCompleteTxTarget(null);
            setNotice(
              "Treatment session recorded and consumables deducted via FEFO."
            );
            loadAppointments();
          }}
          onClose={() => setCompleteTxTarget(null)}
        />
      )}
    </div>
  );
}
