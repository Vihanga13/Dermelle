"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Archive,
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  Plus,
  RotateCcw,
  Search,
} from "lucide-react";
import type { AdminSessionPayload } from "@/lib/admin/token";
import { AdminTopBar } from "./AdminTopBar";
import { AdminCustomerItem, CustomerFormModal } from "./CustomerFormModal";

interface CustomersManagerProps {
  user: AdminSessionPayload;
}

export function CustomersManager({ user }: CustomersManagerProps) {
  const [customers, setCustomers] = useState<AdminCustomerItem[]>([]);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminCustomerItem | null>(null);

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set("q", q.trim());
      if (status) params.set("status", status);
      params.set("page", String(page));
      params.set("pageSize", "10");

      const res = await fetch(`/api/admin/customers?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Failed to load customers.");
      } else {
        setCustomers(data.customers ?? []);
        setTotal(data.pagination?.total ?? 0);
        setTotalPages(data.pagination?.totalPages ?? 1);
      }
    } catch {
      setError("Network error loading customers.");
    } finally {
      setLoading(false);
    }
  }, [q, status, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadCustomers();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadCustomers]);

  const handleArchiveToggle = async (c: AdminCustomerItem) => {
    const actionLabel = c.isActive ? "archive" : "restore";
    if (
      !window.confirm(
        `${c.isActive ? "Archive" : "Restore"} "${c.fullName}"? Historical treatment and order records are preserved.`
      )
    ) {
      return;
    }

    const res = c.isActive
      ? await fetch(`/api/admin/customers/${c.id}`, { method: "DELETE" })
      : await fetch(`/api/admin/customers/${c.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isActive: true }),
        });

    if (!res.ok) {
      const data = await res.json();
      setError(data?.error || `Failed to ${actionLabel} customer.`);
    } else {
      loadCustomers();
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
                Clinic Operations · Client Profiles
              </p>
              <h1 className="mt-1 font-serif text-3xl font-light text-charcoal sm:text-4xl">
                Customer Management
              </h1>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setModalOpen(true);
              }}
              className="inline-flex cursor-pointer items-center gap-2 self-start rounded-full bg-deep-brown px-6 py-3 text-[11px] font-medium uppercase tracking-[0.14em] text-cream hover:bg-taupe-dark sm:self-auto"
            >
              <Plus className="h-4 w-4" strokeWidth={1.5} />
              Add Customer
            </button>
          </div>

          <div className="mb-6 grid grid-cols-1 gap-3 rounded-2xl border border-border-warm bg-white p-4 sm:grid-cols-3">
            <div className="relative sm:col-span-2">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-ink"
                strokeWidth={1.25}
              />
              <input
                type="search"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by full name, phone, or email..."
                className="w-full rounded-xl border border-border-warm bg-cream py-2.5 pl-10 pr-3.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter by customer status"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-brown focus:outline-none"
            >
              <option value="">All Customers</option>
              <option value="active">Active Only</option>
              <option value="inactive">Archived / Inactive</option>
            </select>
          </div>

          {error && (
            <div className="mb-6 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800">
              {error}
            </div>
          )}

          <div className="overflow-hidden rounded-2xl border border-border-warm bg-white">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border-warm bg-beige/60 text-[10px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                    <th className="px-5 py-3.5">Customer</th>
                    <th className="px-5 py-3.5">Phone</th>
                    <th className="px-5 py-3.5">Email</th>
                    <th className="px-5 py-3.5 text-right">Treatments</th>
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
                        Loading customers...
                      </td>
                    </tr>
                  ) : customers.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-5 py-14 text-center text-muted-ink"
                      >
                        No customers found. Click{" "}
                        <strong className="text-charcoal">Add Customer</strong>{" "}
                        to create a client profile.
                      </td>
                    </tr>
                  ) : (
                    customers.map((c) => (
                      <tr key={c.id} className="hover:bg-cream/60">
                        <td className="px-5 py-4">
                          <Link
                            href={`/admin/customers/${c.id}`}
                            className="font-medium text-charcoal hover:underline"
                          >
                            {c.fullName}
                          </Link>
                          {c.address && (
                            <p className="text-xs text-muted-ink">
                              {c.address}
                            </p>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-xs text-charcoal">
                          {c.phone}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-xs text-muted-ink">
                          {c.email ?? "—"}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-right text-xs font-medium text-charcoal">
                          {c._count.treatmentSessions}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em] ${
                              c.isActive
                                ? "bg-deep-brown text-cream"
                                : "bg-beige text-muted-ink"
                            }`}
                          >
                            {c.isActive ? "Active" : "Archived"}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <Link
                              href={`/admin/customers/${c.id}`}
                              aria-label={`View ${c.fullName}`}
                              className="rounded-full p-2 text-charcoal hover:bg-beige"
                            >
                              <Eye className="h-3.5 w-3.5" strokeWidth={1.25} />
                            </Link>
                            <button
                              type="button"
                              onClick={() => {
                                setEditing(c);
                                setModalOpen(true);
                              }}
                              aria-label={`Edit ${c.fullName}`}
                              className="cursor-pointer rounded-full p-2 text-charcoal hover:bg-beige"
                            >
                              <Pencil className="h-3.5 w-3.5" strokeWidth={1.25} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleArchiveToggle(c)}
                              aria-label={
                                c.isActive
                                  ? `Archive ${c.fullName}`
                                  : `Restore ${c.fullName}`
                              }
                              className="cursor-pointer rounded-full p-2 text-amber-800 hover:bg-amber-50"
                            >
                              {c.isActive ? (
                                <Archive
                                  className="h-3.5 w-3.5"
                                  strokeWidth={1.25}
                                />
                              ) : (
                                <RotateCcw
                                  className="h-3.5 w-3.5"
                                  strokeWidth={1.25}
                                />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col items-center justify-between gap-3 border-t border-border-warm bg-cream/60 px-5 py-3.5 text-xs text-muted-ink sm:flex-row">
              <span>
                Showing {customers.length} of {total} customer
                {total === 1 ? "" : "s"}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-border-warm bg-white px-3 py-1.5 text-charcoal hover:bg-beige disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </button>
                <span className="px-2 font-medium text-charcoal">
                  Page {page} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-border-warm bg-white px-3 py-1.5 text-charcoal hover:bg-beige disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {modalOpen && (
        <CustomerFormModal
          customer={editing}
          onSaved={() => {
            setModalOpen(false);
            setEditing(null);
            loadCustomers();
          }}
          onClose={() => {
            setModalOpen(false);
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}
