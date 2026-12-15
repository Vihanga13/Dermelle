"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  ClipboardList,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import type { AdminSessionPayload } from "@/lib/admin/token";
import { formatLkr } from "@/lib/admin/product-utils";
import { AdminTopBar } from "./AdminTopBar";
import {
  AdminTreatmentItem,
  ConsumableProductOption,
  TreatmentFormModal,
} from "./TreatmentFormModal";
import { CompleteTreatmentModal } from "./CompleteTreatmentModal";

interface TreatmentSessionRow {
  id: string;
  patientName: string;
  patientPhone: string | null;
  totalFee: number;
  completedAt: string;
  treatment: { id: string; name: string; category: string };
  performedBy: { id: string; name: string } | null;
  usages: Array<{
    id: string;
    quantity: number;
    product: { id: string; name: string; sku: string; unit: string };
  }>;
}

interface TreatmentsManagerProps {
  user: AdminSessionPayload;
  products: ConsumableProductOption[];
}

export function TreatmentsManager({ user, products }: TreatmentsManagerProps) {
  const [tab, setTab] = useState<"catalogue" | "sessions">("catalogue");
  const [treatments, setTreatments] = useState<AdminTreatmentItem[]>([]);
  const [sessions, setSessions] = useState<TreatmentSessionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AdminTreatmentItem | null>(null);
  const [completeOpen, setCompleteOpen] = useState(false);
  const [completeTargetId, setCompleteTargetId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/treatments");
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Failed to load treatments.");
      } else {
        setTreatments(data.treatments ?? []);
        setSessions(data.sessions ?? []);
      }
    } catch {
      setError("Network error loading treatments.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleDelete = async (t: AdminTreatmentItem) => {
    if (!window.confirm(`Delete or deactivate "${t.name}"?`)) return;
    setNotice(null);
    const res = await fetch(`/api/admin/treatments/${t.id}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data?.error || "Failed to delete treatment.");
    } else {
      if (data?.archived && data?.message) setNotice(data.message);
      loadData();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <AdminTopBar user={user} />

      <main className="flex-1 py-10 lg:py-14">
        <div className="mx-auto max-w-[1520px] px-6 lg:px-10">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-taupe-dark">
                Clinic Operations · Protocols &amp; Consumption
              </p>
              <h1 className="mt-1 font-serif text-3xl font-light text-charcoal sm:text-4xl">
                Treatment Management
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
              <button
                type="button"
                disabled={treatments.filter((t) => t.isActive).length === 0}
                onClick={() => {
                  setCompleteTargetId(null);
                  setCompleteOpen(true);
                }}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border-warm bg-white px-5 py-3 text-[11px] font-medium uppercase tracking-[0.14em] text-charcoal hover:bg-beige disabled:opacity-50"
              >
                <CheckCircle2 className="h-4 w-4" strokeWidth={1.5} />
                Complete Session
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setFormOpen(true);
                }}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-deep-brown px-6 py-3 text-[11px] font-medium uppercase tracking-[0.14em] text-cream hover:bg-taupe-dark"
              >
                <Plus className="h-4 w-4" strokeWidth={1.5} />
                Add Treatment
              </button>
            </div>
          </div>

          <div className="mb-6 inline-flex rounded-full border border-border-warm bg-beige/70 p-1">
            <button
              type="button"
              onClick={() => setTab("catalogue")}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-[11px] font-medium uppercase tracking-[0.12em] ${
                tab === "catalogue"
                  ? "bg-deep-brown text-cream"
                  : "text-muted-ink hover:text-charcoal"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" strokeWidth={1.25} />
              Catalogue · {treatments.length}
            </button>
            <button
              type="button"
              onClick={() => setTab("sessions")}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-[11px] font-medium uppercase tracking-[0.12em] ${
                tab === "sessions"
                  ? "bg-deep-brown text-cream"
                  : "text-muted-ink hover:text-charcoal"
              }`}
            >
              <ClipboardList className="h-3.5 w-3.5" strokeWidth={1.25} />
              Completed Sessions · {sessions.length}
            </button>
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

          <div className="overflow-hidden rounded-2xl border border-border-warm bg-white">
            <div className="overflow-x-auto">
              {tab === "catalogue" ? (
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-border-warm bg-beige/60 text-[10px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                      <th className="px-5 py-3.5">Treatment</th>
                      <th className="px-5 py-3.5">Category</th>
                      <th className="px-5 py-3.5">Duration</th>
                      <th className="px-5 py-3.5 text-right">Fee</th>
                      <th className="px-5 py-3.5">Default Consumables</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-warm">
                    {loading ? (
                      <tr>
                        <td
                          colSpan={7}
                          className="px-5 py-12 text-center text-muted-ink"
                        >
                          Loading treatments...
                        </td>
                      </tr>
                    ) : treatments.length === 0 ? (
                      <tr>
                        <td
                          colSpan={7}
                          className="px-5 py-14 text-center text-muted-ink"
                        >
                          No treatments in catalog yet. Click{" "}
                          <strong className="text-charcoal">
                            Add Treatment
                          </strong>{" "}
                          to create one.
                        </td>
                      </tr>
                    ) : (
                      treatments.map((t) => (
                        <tr key={t.id} className="hover:bg-cream/60">
                          <td className="px-5 py-4 font-medium text-charcoal">
                            {t.name}
                          </td>
                          <td className="whitespace-nowrap px-5 py-4 text-xs">
                            {t.category}
                          </td>
                          <td className="whitespace-nowrap px-5 py-4 text-xs text-muted-ink">
                            {t.durationMinutes} MIN
                          </td>
                          <td className="whitespace-nowrap px-5 py-4 text-right font-medium text-charcoal">
                            {formatLkr(t.price)}
                          </td>
                          <td className="px-5 py-4 text-xs text-muted-ink">
                            {t.consumables.length === 0
                              ? "—"
                              : t.consumables
                                  .map(
                                    (c) =>
                                      `${c.product.name} ×${c.defaultQty}`
                                  )
                                  .join(", ")}
                          </td>
                          <td className="whitespace-nowrap px-5 py-4">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em] ${
                                t.isActive
                                  ? "bg-deep-brown text-cream"
                                  : "bg-beige text-muted-ink"
                              }`}
                            >
                              {t.isActive ? "Active" : "Inactive"}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-5 py-4 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              {t.isActive && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setCompleteTargetId(t.id);
                                    setCompleteOpen(true);
                                  }}
                                  className="cursor-pointer rounded-full border border-border-warm px-3 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-charcoal hover:bg-beige"
                                >
                                  Complete
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  setEditing(t);
                                  setFormOpen(true);
                                }}
                                aria-label={`Edit ${t.name}`}
                                className="cursor-pointer rounded-full p-2 text-charcoal hover:bg-beige"
                              >
                                <Pencil className="h-3.5 w-3.5" strokeWidth={1.25} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(t)}
                                aria-label={`Delete ${t.name}`}
                                className="cursor-pointer rounded-full p-2 text-red-700 hover:bg-red-50"
                              >
                                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.25} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              ) : (
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-border-warm bg-beige/60 text-[10px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                      <th className="px-5 py-3.5">Date</th>
                      <th className="px-5 py-3.5">Treatment</th>
                      <th className="px-5 py-3.5">Patient</th>
                      <th className="px-5 py-3.5 text-right">Fee</th>
                      <th className="px-5 py-3.5">Consumables Deducted</th>
                      <th className="px-5 py-3.5">Staff</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-warm">
                    {sessions.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="px-5 py-12 text-center text-muted-ink"
                        >
                          No completed treatment sessions yet.
                        </td>
                      </tr>
                    ) : (
                      sessions.map((s) => (
                        <tr key={s.id} className="hover:bg-cream/60">
                          <td className="whitespace-nowrap px-5 py-4 text-xs text-muted-ink">
                            {new Date(s.completedAt).toLocaleDateString(
                              "en-LK",
                              {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                              }
                            )}
                          </td>
                          <td className="px-5 py-4 font-medium text-charcoal">
                            {s.treatment.name}
                          </td>
                          <td className="px-5 py-4 text-xs">
                            <p className="font-medium text-charcoal">
                              {s.patientName}
                            </p>
                            {s.patientPhone && (
                              <p className="text-muted-ink">{s.patientPhone}</p>
                            )}
                          </td>
                          <td className="whitespace-nowrap px-5 py-4 text-right font-medium text-charcoal">
                            {formatLkr(s.totalFee)}
                          </td>
                          <td className="px-5 py-4 text-xs text-muted-ink">
                            {s.usages.length === 0
                              ? "None"
                              : s.usages
                                  .map(
                                    (u) => `${u.product.name} ×${u.quantity}`
                                  )
                                  .join(", ")}
                          </td>
                          <td className="whitespace-nowrap px-5 py-4 text-xs text-muted-ink">
                            {s.performedBy?.name ?? "Staff"}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </main>

      {formOpen && (
        <TreatmentFormModal
          treatment={editing}
          products={products}
          onSaved={() => {
            setFormOpen(false);
            setEditing(null);
            loadData();
          }}
          onClose={() => {
            setFormOpen(false);
            setEditing(null);
          }}
        />
      )}

      {completeOpen && (
        <CompleteTreatmentModal
          treatments={treatments.filter((t) => t.isActive)}
          products={products}
          initialTreatmentId={completeTargetId}
          onCompleted={() => {
            setCompleteOpen(false);
            setCompleteTargetId(null);
            setNotice(
              "Treatment completed and consumables deducted via FEFO."
            );
            loadData();
          }}
          onClose={() => {
            setCompleteOpen(false);
            setCompleteTargetId(null);
          }}
        />
      )}
    </div>
  );
}
