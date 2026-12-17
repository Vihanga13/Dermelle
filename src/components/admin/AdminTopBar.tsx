"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AlertTriangle,
  BarChart3,
  Boxes,
  CalendarCheck,
  CreditCard,
  FileClock,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  UserCog,
  Users,
  X,
} from "lucide-react";
import type { AdminSessionPayload } from "@/lib/admin/token";

const adminNav = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Appointments", href: "/admin/appointments", icon: CalendarCheck },
  { label: "Customers", href: "/admin/customers", icon: Users },
  { label: "Treatments", href: "/admin/treatments", icon: Sparkles },
  { label: "Payments", href: "/admin/payments", icon: CreditCard },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Stock", href: "/admin/stock", icon: Boxes },
  { label: "Doctors", href: "/admin/doctors", icon: Stethoscope },
  { label: "Users", href: "/admin/users", icon: UserCog, adminOnly: true },
  { label: "Audit Log", href: "/admin/audit", icon: FileClock, adminOnly: true },
  { label: "Alerts", href: "/admin/alerts", icon: AlertTriangle },
  {
    label: "Reports",
    href: "/admin/reports",
    icon: BarChart3,
    managerOrAdmin: true,
  },
];

interface AdminTopBarProps {
  user: AdminSessionPayload;
}

export function AdminTopBar({ user }: AdminTopBarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleNav = adminNav.filter((item) => {
    if (item.adminOnly && user.role !== "ADMIN") return false;
    if (
      item.managerOrAdmin &&
      user.role !== "ADMIN" &&
      user.role !== "MANAGER"
    ) {
      return false;
    }
    return true;
  });

  const handleLogout = async () => {
    setSigningOut(true);
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const renderSidebarContent = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col justify-between bg-deep-brown text-cream">
      {/* Brand Header */}
      <div className="flex flex-col border-b border-taupe/20 px-6 py-5">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            aria-label="DERMELLE Home"
            onClick={onNavigate}
            className="shrink-0"
          >
            <Image
              src="/images/dermelle-logo-light.png"
              alt="DERMELLE"
              width={793}
              height={750}
              className="h-11 w-auto object-contain"
            />
          </Link>
          {onNavigate && (
            <button
              type="button"
              onClick={onNavigate}
              aria-label="Close navigation"
              className="cursor-pointer rounded-full p-1.5 text-taupe-light hover:bg-espresso hover:text-cream lg:hidden"
            >
              <X className="h-5 w-5" strokeWidth={1.5} />
            </button>
          )}
        </div>
        <div className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-sand">
          <ShieldCheck className="h-3.5 w-3.5 text-taupe" strokeWidth={1.25} />
          Admin Portal
        </div>
      </div>

      {/* Navigation Links */}
      <nav
        aria-label="Admin Sidebar Navigation"
        className="flex-1 space-y-1 overflow-y-auto px-3 py-4"
      >
        {visibleNav.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[11px] font-medium uppercase tracking-[0.13em] transition-colors ${
                active
                  ? "bg-beige text-deep-brown"
                  : "text-taupe-light hover:bg-espresso hover:text-cream"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" strokeWidth={1.5} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* User & Sign Out Footer */}
      <div className="border-t border-taupe/20 p-4 space-y-3">
        <div className="px-1">
          <p className="truncate text-xs font-medium text-beige">{user.name}</p>
          <p className="truncate text-[10px] uppercase tracking-[0.12em] text-taupe-light">
            {user.role} · {user.email}
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          disabled={signingOut}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-cream/25 bg-espresso px-4 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-cream transition-colors hover:bg-taupe-dark disabled:opacity-60"
        >
          <LogOut className="h-3.5 w-3.5" strokeWidth={1.25} />
          {signingOut ? "Signing out..." : "Sign out"}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <style>{`
        @media (min-width: 1024px) {
          body { padding-left: 16rem; }
        }
        @media print {
          body { padding-left: 0 !important; }
        }
      `}</style>

      {/* Desktop Fixed Side Navbar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-taupe/20 lg:block print:hidden">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Compact Header */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-taupe/20 bg-deep-brown px-4 text-cream lg:hidden print:hidden">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open admin menu"
            className="cursor-pointer rounded-lg p-2 text-cream hover:bg-espresso"
          >
            <Menu className="h-5 w-5" strokeWidth={1.5} />
          </button>
          <Link href="/admin" className="shrink-0">
            <Image
              src="/images/dermelle-logo-light.png"
              alt="DERMELLE"
              width={793}
              height={750}
              className="h-9 w-auto object-contain"
            />
          </Link>
        </div>
        <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-sand">
          {user.role}
        </span>
      </header>

      {/* Mobile Slide-Out Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden print:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-64 shadow-2xl">
            {renderSidebarContent(() => setMobileOpen(false))}
          </aside>
        </div>
      )}
    </>
  );
}
