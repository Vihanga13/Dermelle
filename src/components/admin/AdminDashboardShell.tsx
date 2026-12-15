"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Boxes,
  FolderTree,
  Package,
  Truck,
  ArrowLeftRight,
  Users,
} from "lucide-react";
import type { AdminSessionPayload } from "@/lib/admin/token";
import { AdminTopBar } from "./AdminTopBar";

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
  const statCards = [
    {
      label: "Products",
      value: stats.products,
      icon: Package,
      href: "/admin/products",
    },
    { label: "Categories", value: stats.categories, icon: FolderTree },
    { label: "Suppliers", value: stats.suppliers, icon: Truck },
    {
      label: "Stock Batches",
      value: stats.batches,
      icon: Boxes,
      href: "/admin/stock",
    },
    {
      label: "Stock Movements",
      value: stats.movements,
      icon: ArrowLeftRight,
      href: "/admin/stock",
    },
    { label: "Admin Users", value: stats.users, icon: Users },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <AdminTopBar user={user} />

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
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/admin/products"
                className="inline-flex items-center gap-2 rounded-full bg-deep-brown px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-cream transition-colors hover:bg-taupe-dark"
              >
                Manage Products
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.25} />
              </Link>
              <Link
                href="/"
                className="text-[11px] font-medium uppercase tracking-[0.14em] text-charcoal underline underline-offset-8 decoration-taupe hover:text-taupe-dark"
              >
                View Public Website
              </Link>
            </div>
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

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {statCards.map((card) => {
              const Icon = card.icon;
              const content = (
                <div className="rounded-2xl border border-border-warm bg-white p-6 transition-colors hover:border-taupe">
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

              return card.href ? (
                <Link key={card.label} href={card.href} className="block">
                  {content}
                </Link>
              ) : (
                <div key={card.label}>{content}</div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
