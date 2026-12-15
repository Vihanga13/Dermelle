import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/admin/session";
import { AccountTopBar } from "@/components/account/AccountTopBar";
import { CustomerProfileForm } from "@/components/account/CustomerProfileForm";

export default async function CustomerProfilePage() {
  const session = await getAuthSession();
  if (!session) redirect("/login");
  if (session.role !== "CUSTOMER") redirect("/login");

  const customer = await prisma.customer.findUnique({
    where: { userId: session.sub },
    select: {
      fullName: true,
      phone: true,
      email: true,
      address: true,
      dateOfBirth: true,
    },
  });

  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <AccountTopBar user={session} />
      <main className="flex-1 py-10 lg:py-14">
        <div className="mx-auto max-w-[1440px] space-y-6 px-6 lg:px-10">
          <div className="border-b border-border-warm pb-5">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-taupe-dark">
              Personal Details
            </p>
            <h1 className="mt-1 font-serif text-3xl text-charcoal">
              My Profile
            </h1>
          </div>
          <CustomerProfileForm
            initial={{
              fullName: customer?.fullName ?? session.name,
              phone: customer?.phone ?? "",
              email: customer?.email ?? session.email,
              address: customer?.address ?? "",
              dateOfBirth: customer?.dateOfBirth
                ? customer.dateOfBirth.toISOString()
                : null,
            }}
          />
        </div>
      </main>
    </div>
  );
}
