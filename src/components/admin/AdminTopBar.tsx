"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, ShieldCheck } from "lucide-react";
import type { AdminSessionPayload } from "@/lib/admin/token";

const adminNav = [
  { label: "Overview", href: "/admin" },
  { label: "Products", href: "/admin/products" },
  { label: "Stock", href: "/admin/stock" },
  { label: "Treatments", href: "/admin/treatments" },
  { label: "Customers", href: "/admin/customers" },
  { label: "Appointments", href: "/admin/appointments" },
  { label: "Payments", href: "/admin/payments" },
  { label: "Doctors", href: "/admin/doctors" },
  { label: "Users", href: "/admin/users", adminOnly: true },
  { label: "Audit", href: "/admin/audit", adminOnly: true },
  { label: "Alerts", href: "/admin/alerts" },
  { label: "Reports", href: "/admin/reports", managerOrAdmin: true },
];

interface AdminTopBarProps {
  user: AdminSessionPayload;
}

export function AdminTopBar({ user }: AdminTopBarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  const handleLogout = async () => {
    setSigningOut(true);
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <header className="border-b border-border-warm bg-deep-brown text-cream">
      <div className="mx-auto flex h-20 max-w-[1520px] items-center justify-between gap-6 px-6 lg:px-10">
        <div className="flex items-center gap-5">
          <Link href="/" aria-label="DERMELLE Home" className="shrink-0">
            <Image
              src="/images/dermelle-logo-light.png"
              alt="DERMELLE"
              width={793}
              height={750}
              className="h-12 w-auto object-contain"
            />
          </Link>
          <span className="hidden h-6 w-px bg-taupe/30 sm:inline-block" />
          <span className="hidden items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-sand md:inline-flex">
            <ShieldCheck className="h-3.5 w-3.5 text-taupe" strokeWidth={1.25} />
            Admin Portal
          </span>

          <nav aria-label="Admin Navigation" className="ml-2 flex items-center gap-1.5 overflow-x-auto">
            {adminNav
              .filter((item) => {
                if (item.adminOnly && user.role !== "ADMIN") return false;
                if (
                  item.managerOrAdmin &&
                  user.role !== "ADMIN" &&
                  user.role !== "MANAGER"
                ) {
                  return false;
                }
                return true;
              })
              .map((item) => {
              const active =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-full px-4 py-2 text-[11px] font-medium uppercase tracking-[0.13em] transition-colors ${
                    active
                      ? "bg-beige text-deep-brown"
                      : "text-taupe-light hover:bg-espresso hover:text-cream"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden text-right lg:block">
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
  );
}
