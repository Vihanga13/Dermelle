import React from "react";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getAdminSession } from "@/lib/admin/session";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

interface AdminLoginPageProps {
  searchParams: Promise<{ from?: string }>;
}

export default async function AdminLoginPage({
  searchParams,
}: AdminLoginPageProps) {
  const session = await getAdminSession();
  if (session) {
    redirect("/admin");
  }

  const params = await searchParams;

  return (
    <div className="min-h-screen flex flex-col justify-between bg-beige px-6 py-10">
      <div className="mx-auto w-full max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-muted-ink transition-colors hover:text-charcoal"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.25} />
          Back to DERMELLE
        </Link>
      </div>

      <main className="mx-auto my-10 w-full max-w-md">
        <div className="rounded-3xl border border-border-warm bg-white p-8 sm:p-10 shadow-sm">
          <div className="mb-8 flex flex-col items-center text-center">
            <Image
              src="/images/dermelle-navbar-logo.png"
              alt="DERMELLE"
              width={793}
              height={750}
              priority
              className="h-20 w-auto object-contain"
            />
            <p className="mt-5 text-[11px] font-medium uppercase tracking-[0.16em] text-taupe-dark">
              Clinic Administration
            </p>
            <h1 className="mt-2 font-serif text-3xl font-light text-charcoal">
              Admin Sign In
            </h1>
            <p className="mt-2 text-xs leading-[1.6] text-muted-ink">
              Sign in with your authorized DERMELLE staff credentials to manage
              products, batches, and clinic inventory.
            </p>
          </div>

          <AdminLoginForm redirectTo={params?.from} />
        </div>
      </main>

      <footer className="mx-auto w-full max-w-md text-center text-[11px] uppercase tracking-[0.12em] text-muted-ink">
        © 2026 DERMELLE Clinic · Protected Area
      </footer>
    </div>
  );
}
