"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Boxes,
  FolderTree,
  LogOut,
  Package,
  ShieldCheck,
  Truck,
  ArrowLeftRight,
  Users,
} from "lucide-react";
import type { AdminSessionPayload } from "@/lib/admin/token";

export interface AdminDashboardStats {
  products: number;
  categories: number;
  suppliers: number;
  batches: number;
  movements: number;
  users: number;
}

interface AdminDashboardShellProps {
  user: AdminSessionPayload;
  stats: AdminDashboardStats;
  dbReady: boolean;
}

export function AdminDashboardShell({
  user,
  stats,
  dbReady,
}: AdminDashboardShellProps) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  const handleLogout = async () => {
    setSigningOut(true);
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const statCards = [
    { label: "Products", value: stats.products, icon: Package },
    { label: "Categories", value: stats.categories, icon: FolderTree },
    { label: "Suppliers", value: stats.suppliers, icon: Truck },
    { label: "Stock Batches", value: stats.batches, icon: Boxes },
    { label: "Stock Movements", value: stats.movements, icon: ArrowLeftRight },
    { label: "Admin Users", value: stats.users, icon: Users },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-cream">
      {/* Admin Top Bar */}
      <header className="border-b border-border-warm bg-deep-brown text-cream">
        <div className="mx-auto flex h-20 max-w-[1520px] items-center justify-between px-6 lg:px-10">
          <div className="flex items-center gap-4">
            <Link href="/" aria-label="DERMELLE Home">
              <Image
                src="/images/dermelle-logo-light.png"
                alt="DERMELLE"
                width={793}
                height={750}
                className="h-12 w-auto object-contain"
              />
            </Link>
            <span className="hidden sm:inline-block h-6 w-px bg-taupe/30" />
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-sand">
              <ShieldCheck className="h-3.5 w-3.5 text-taupe" strokeWidth={1.25} />
              Admin Portal
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden text-right sm:block">
              <p className="text-xs font-medium text-beige">{user.name}</p>
              <p className="text-[10px] uppercase tracking-[0.12em] text-taupe-light">
                {user.role} · {user.email}
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              disabled={signingOut}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-cream/25 bg-espresso px-4 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-cream transition-colors hover:bg-taupe-dark disabled:opacity-60"
            >
              <LogOut className="h-3.5 w-3.5" strokeWidth={1.25} />
              {signingOut ? "Signing out..." : "Sign out"}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 py-12 lg:py-16">
        <div className="mx-auto max-w-[1520px] px-6 lg:px-10">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-taupe-dark">
                Overview
              </p>
              <h1 className="mt-1 font-serif text-3xl font-light text-charcoal sm:text-4xl">
                Welcome back, {user.name}
              </h1>
            </div>
            <Link
              href="/"
              className="text-[11px] font-medium uppercase tracking-[0.14em] text-charcoal underline underline-offset-8 decoration-taupe hover:text-taupe-dark"
            >
              View Public Website
            </Link>
          </div>

          {!dbReady && (
            <div className="mb-8 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4 text-xs text-amber-900">
              Database tables are not migrated yet. Run{" "}
              <code className="font-mono font-semibold">
                npx prisma migrate dev --name init
              </code>{" "}
              to create the inventory tables in Supabase.
            </div>
          )}

          {/* Stats Grid */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {statCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.label}
                  className="rounded-2xl border border-border-warm bg-white p-6 transition-colors hover:border-taupe"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                      {card.label}
                    </span>
                    <span className="flex h-10 w-10 items-center justify-center rounded-full border border-border-warm bg-beige text-taupe-dark">
                      <Icon className="h-4 w-4" strokeWidth={1.25} />
                    </span>
                  </div>
                  <p className="mt-4 font-serif text-4xl font-light text-charcoal">
                    {card.value}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
