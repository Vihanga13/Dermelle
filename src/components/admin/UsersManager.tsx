"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Shield, UserPlus } from "lucide-react";
import type { UserRole } from "@/generated/prisma/client";

interface UserRow {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  doctorProfile: { id: string; specialty: string | null; isAvailable: boolean } | null;
  customerProfile: { id: string; phone: string } | null;
}

const ASSIGNABLE_ROLES: UserRole[] = ["ADMIN", "MANAGER", "STAFF", "DOCTOR"];

export function UsersManager({ currentUserId }: { currentUserId: string }) {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("STAFF");
  const [specialty, setSpecialty] = useState("");
  const [creating, setCreating] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/users");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load users");
      setUsers(data.users ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error loading users");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          password,
          role,
          specialty: role === "DOCTOR" ? specialty : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create user");
      setName("");
      setEmail("");
      setPassword("");
      setSpecialty("");
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create user");
    } finally {
      setCreating(false);
    }
  };

  const handleToggleActive = async (u: UserRow) => {
    setError(null);
    const res = await fetch(`/api/admin/users/${u.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !u.isActive }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to update user status");
      return;
    }
    loadUsers();
  };

  const handleRoleChange = async (u: UserRow, nextRole: UserRole) => {
    setError(null);
    const res = await fetch(`/api/admin/users/${u.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: nextRole }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to update user role");
      return;
    }
    loadUsers();
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-border-warm pb-6">
        <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-taupe-dark">
          Access Control (Admin Only)
        </p>
        <h1 className="mt-1 font-serif text-3xl text-charcoal lg:text-4xl">
          Users &amp; Staff Accounts
        </h1>
        <p className="mt-1.5 text-sm text-muted-ink">
          Create staff, manager, doctor, and admin accounts, manage role
          permissions, and deactivate access immediately when needed.
        </p>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-xs text-red-800">
          {error}
        </div>
      )}

      {/* Create Staff / Doctor Account */}
      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-border-warm bg-white p-6 space-y-4"
      >
        <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
          <UserPlus className="h-3.5 w-3.5" strokeWidth={1.5} />
          Add Staff / Doctor / Admin Account
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full Name"
            className="rounded-xl border border-border-warm bg-cream px-3.5 py-2 text-sm text-charcoal focus:border-taupe focus:outline-none"
          />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email Address"
            className="rounded-xl border border-border-warm bg-cream px-3.5 py-2 text-sm text-charcoal focus:border-taupe focus:outline-none"
          />
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password (min. 8 chars)"
            className="rounded-xl border border-border-warm bg-cream px-3.5 py-2 text-sm text-charcoal focus:border-taupe focus:outline-none"
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            className="rounded-xl border border-border-warm bg-cream px-3.5 py-2 text-sm text-charcoal focus:border-taupe focus:outline-none"
          >
            {ASSIGNABLE_ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        {role === "DOCTOR" && (
          <input
            type="text"
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value)}
            placeholder="Doctor Specialty (e.g., Aesthetic Dermatology)"
            className="w-full max-w-md rounded-xl border border-border-warm bg-cream px-3.5 py-2 text-sm text-charcoal focus:border-taupe focus:outline-none"
          />
        )}

        <div>
          <button
            type="submit"
            disabled={creating}
            className="cursor-pointer rounded-full bg-deep-brown px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-cream hover:bg-taupe-dark disabled:opacity-50"
          >
            {creating ? "Creating..." : "Create Account"}
          </button>
        </div>
      </form>

      {/* Users Table */}
      <div className="overflow-x-auto rounded-2xl border border-border-warm bg-white">
        {loading ? (
          <div className="p-8 text-center text-xs text-muted-ink">
            Loading users...
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border-warm bg-cream/70 text-[11px] font-medium uppercase tracking-[0.12em] text-muted-ink">
              <tr>
                <th className="px-5 py-3.5">User</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5">Profile</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-warm">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-cream/50">
                  <td className="px-5 py-4">
                    <p className="font-medium text-charcoal">{u.name}</p>
                    <p className="text-xs text-muted-ink">{u.email}</p>
                  </td>
                  <td className="px-5 py-4">
                    {u.role === "CUSTOMER" ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-beige px-2.5 py-1 text-[10px] font-medium uppercase text-charcoal">
                        CUSTOMER
                      </span>
                    ) : (
                      <select
                        value={u.role}
                        disabled={u.id === currentUserId}
                        onChange={(e) =>
                          handleRoleChange(u, e.target.value as UserRole)
                        }
                        className="rounded-lg border border-border-warm bg-cream px-2.5 py-1 text-xs text-charcoal disabled:opacity-60"
                      >
                        {ASSIGNABLE_ROLES.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    )}
                  </td>
                  <td className="px-5 py-4 text-xs text-muted-ink">
                    {u.doctorProfile ? (
                      <span className="inline-flex items-center gap-1 text-charcoal">
                        <Shield className="h-3 w-3 text-taupe-dark" />
                        {u.doctorProfile.specialty || "Doctor Profile"}
                      </span>
                    ) : u.customerProfile ? (
                      `Patient (${u.customerProfile.phone})`
                    ) : (
                      "Clinic Staff"
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-medium uppercase ${
                        u.isActive
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      {u.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    {u.id !== currentUserId && (
                      <button
                        type="button"
                        onClick={() => handleToggleActive(u)}
                        className="cursor-pointer rounded-full border border-border-warm px-3.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-charcoal hover:bg-cream"
                      >
                        {u.isActive ? "Deactivate" : "Reactivate"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
