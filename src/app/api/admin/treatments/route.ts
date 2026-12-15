import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/admin/product-utils";
import {
  ADMIN_STAFF_ROLES,
  CLINICAL_MANAGER_ROLES,
  handleAuthError,
  requireRole,
} from "@/lib/admin-permissions";

export async function GET() {
  try {
    const session = await requireRole(ADMIN_STAFF_ROLES);
    const canViewSessions = CLINICAL_MANAGER_ROLES.includes(
      session.role as "ADMIN" | "MANAGER"
    );
    const [treatments, sessions] = await Promise.all([
      prisma.treatment.findMany({
        orderBy: { name: "asc" },
        include: {
          consumables: {
            include: {
              product: {
                select: { id: true, name: true, sku: true, unit: true },
              },
            },
          },
          _count: { select: { sessions: true } },
        },
      }),
      canViewSessions
        ? prisma.treatmentSession.findMany({
            orderBy: { completedAt: "desc" },
            take: 30,
            include: {
              treatment: { select: { id: true, name: true, category: true } },
              performedBy: { select: { id: true, name: true } },
              usages: {
                include: {
                  product: {
                    select: { id: true, name: true, sku: true, unit: true },
                  },
                },
              },
            },
          })
        : Promise.resolve([]),
    ]);

    return NextResponse.json({
      treatments: treatments.map((t) => ({
        ...t,
        price: Number(t.price),
      })),
      sessions: sessions.map((s) => ({
        ...s,
        totalFee: Number(s.totalFee),
      })),
    });
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error("Failed to fetch treatments:", error);
    return NextResponse.json(
      { error: "Failed to load treatments." },
      { status: 500 }
    );
  }
}

async function generateUniqueTreatmentSlug(name: string): Promise<string> {
  const base = slugify(name) || `treatment-${Date.now()}`;
  let candidate = base;
  let suffix = 2;
  while (true) {
    const exists = await prisma.treatment.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!exists) return candidate;
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireRole(CLINICAL_MANAGER_ROLES);
    const body = await request.json();
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const category =
      typeof body?.category === "string" && body.category.trim()
        ? body.category.trim()
        : "Facials & Peels";
    const durationMinutes = Number.isFinite(Number(body?.durationMinutes))
      ? Math.max(5, Math.trunc(Number(body.durationMinutes)))
      : 45;
    const price = Number(body?.price);
    const description =
      typeof body?.description === "string"
        ? body.description.trim() || null
        : null;
    const isActive =
      typeof body?.isActive === "boolean" ? body.isActive : true;

    const rawConsumables: Array<{ productId: string; defaultQty: number }> =
      Array.isArray(body?.consumables)
        ? body.consumables
            .filter(
              (c: { productId?: unknown; defaultQty?: unknown }) =>
                typeof c?.productId === "string" &&
                c.productId.trim() &&
                Number.isInteger(Number(c.defaultQty)) &&
                Number(c.defaultQty) > 0
            )
            .map((c: { productId: string; defaultQty: number }) => ({
              productId: c.productId.trim(),
              defaultQty: Number(c.defaultQty),
            }))
        : [];

    if (!name) {
      return NextResponse.json(
        { error: "Treatment name is required." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(price) || price < 0) {
      return NextResponse.json(
        { error: "Price must be a valid non-negative number." },
        { status: 400 }
      );
    }

    const slug = await generateUniqueTreatmentSlug(name);

    const treatment = await prisma.treatment.create({
      data: {
        name,
        slug,
        category,
        durationMinutes,
        price,
        description,
        isActive,
        consumables:
          rawConsumables.length > 0
            ? { create: rawConsumables }
            : undefined,
      },
      include: {
        consumables: {
          include: {
            product: { select: { id: true, name: true, sku: true, unit: true } },
          },
        },
        _count: { select: { sessions: true } },
      },
    });

    return NextResponse.json(
      { treatment: { ...treatment, price: Number(treatment.price) } },
      { status: 201 }
    );
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error("Failed to create treatment:", error);
    return NextResponse.json(
      { error: "Failed to create treatment." },
      { status: 500 }
    );
  }
}
