import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/admin/session";
import { AppointmentsManager } from "@/components/admin/AppointmentsManager";

export default async function AdminAppointmentsPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const now = new Date();
  const [customers, rawTreatments, rawProducts, rawDoctors] = await Promise.all([
    prisma.customer.findMany({
      where: { isActive: true },
      orderBy: { fullName: "asc" },
      select: { id: true, fullName: true, phone: true },
    }),
    prisma.treatment.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      include: {
        consumables: {
          select: { productId: true, defaultQty: true },
        },
      },
    }),
    prisma.product.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      include: {
        batches: {
          where: {
            remainingQty: { gt: 0 },
            OR: [{ expiresAt: null }, { expiresAt: { gte: now } }],
          },
          select: { remainingQty: true },
        },
      },
    }),
    prisma.doctorProfile.findMany({
      where: { isAvailable: true, user: { isActive: true } },
      orderBy: { createdAt: "asc" },
      include: { user: { select: { name: true } } },
    }),
  ]);

  const treatments = rawTreatments.map((t) => ({
    id: t.id,
    name: t.name,
    category: t.category,
    durationMinutes: t.durationMinutes,
    price: Number(t.price),
    consumables: t.consumables,
  }));

  const products = rawProducts.map((p) => ({
    id: p.id,
    name: p.name,
    sku: p.sku,
    unit: p.unit,
    type: p.type,
    usableStock: p.batches.reduce((sum, b) => sum + b.remainingQty, 0),
  }));

  const doctors = rawDoctors.map((d) => ({
    id: d.id,
    name: d.user.name,
    specialty: d.specialty,
  }));

  return (
    <AppointmentsManager
      user={session}
      customers={customers}
      treatments={treatments}
      products={products}
      doctors={doctors}
    />
  );
}
