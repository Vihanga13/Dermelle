import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { Prisma, ProductType } from "@/generated/prisma/client";
import { buildSkuCandidate, slugify } from "@/lib/admin/product-utils";
import {
  ADMIN_STAFF_ROLES,
  CLINICAL_MANAGER_ROLES,
  handleAuthError,
  requireRole,
} from "@/lib/admin-permissions";

const VALID_TYPES = new Set<ProductType>(["RETAIL", "CLINIC", "BOTH"]);

export async function GET(request: NextRequest) {
  try {
    await requireRole(ADMIN_STAFF_ROLES);
    const { searchParams } = request.nextUrl;
    const q = searchParams.get("q")?.trim() || "";
    const categoryId = searchParams.get("categoryId")?.trim() || "";
    const supplierId = searchParams.get("supplierId")?.trim() || "";
    const typeParam = searchParams.get("type")?.trim() || "";
    const statusParam = searchParams.get("status")?.trim() || "";
    const page = Math.max(1, Number(searchParams.get("page") || "1") || 1);
    const pageSize = Math.min(
      50,
      Math.max(1, Number(searchParams.get("pageSize") || "10") || 10)
    );

    const where: Prisma.ProductWhereInput = {};

    if (q) {
      where.OR = [
        { name: { contains: q, mode: "insensitive" } },
        { sku: { contains: q, mode: "insensitive" } },
      ];
    }
    if (categoryId) where.categoryId = categoryId;
    if (supplierId) where.supplierId = supplierId;
    if (typeParam && VALID_TYPES.has(typeParam as ProductType)) {
      where.type = typeParam as ProductType;
    }
    if (statusParam === "active") where.isActive = true;
    if (statusParam === "inactive") where.isActive = false;

    const [total, rawProducts] = await Promise.all([
      prisma.product.count({ where }),
      prisma.product.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: {
          category: { select: { id: true, name: true } },
          supplier: { select: { id: true, name: true } },
          batches: { select: { remainingQty: true } },
        },
      }),
    ]);

    const products = rawProducts.map((p) => {
      const stockQty = p.batches.reduce((sum, b) => sum + b.remainingQty, 0);
      return {
        id: p.id,
        sku: p.sku,
        name: p.name,
        slug: p.slug,
        description: p.description,
        type: p.type,
        unit: p.unit,
        costPrice: Number(p.costPrice),
        sellingPrice: Number(p.sellingPrice),
        reorderLevel: p.reorderLevel,
        imageUrl: p.imageUrl,
        isActive: p.isActive,
        categoryId: p.categoryId,
        supplierId: p.supplierId,
        category: p.category,
        supplier: p.supplier,
        stockQty,
        createdAt: p.createdAt,
        updatedAt: p.updatedAt,
      };
    });

    return NextResponse.json({
      products,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.max(1, Math.ceil(total / pageSize)),
      },
    });
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error("Failed to fetch products:", error);
    return NextResponse.json(
      { error: "Failed to load products." },
      { status: 500 }
    );
  }
}

async function generateUniqueSku(type: ProductType): Promise<string> {
  const count = await prisma.product.count({ where: { type } });
  let seq = count + 1;
  while (true) {
    const candidate = buildSkuCandidate(type, seq);
    const exists = await prisma.product.findUnique({
      where: { sku: candidate },
      select: { id: true },
    });
    if (!exists) return candidate;
    seq += 1;
  }
}

async function generateUniqueSlug(name: string): Promise<string> {
  const base = slugify(name) || `product-${Date.now()}`;
  let candidate = base;
  let suffix = 2;
  while (true) {
    const exists = await prisma.product.findUnique({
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
    const categoryId =
      typeof body?.categoryId === "string" ? body.categoryId.trim() : "";
    const supplierId =
      typeof body?.supplierId === "string" && body.supplierId.trim()
        ? body.supplierId.trim()
        : null;
    const type: ProductType = VALID_TYPES.has(body?.type)
      ? body.type
      : "RETAIL";
    const unit =
      typeof body?.unit === "string" && body.unit.trim()
        ? body.unit.trim()
        : "unit";
    const costPrice = Number(body?.costPrice);
    const sellingPrice = Number(body?.sellingPrice);
    const reorderLevel = Number.isFinite(Number(body?.reorderLevel))
      ? Math.max(0, Math.trunc(Number(body.reorderLevel)))
      : 5;
    const isActive =
      typeof body?.isActive === "boolean" ? body.isActive : true;
    const description =
      typeof body?.description === "string"
        ? body.description.trim() || null
        : null;

    if (!name || !categoryId) {
      return NextResponse.json(
        { error: "Product name and category are required." },
        { status: 400 }
      );
    }

    if (
      !Number.isFinite(costPrice) ||
      costPrice < 0 ||
      !Number.isFinite(sellingPrice) ||
      sellingPrice < 0
    ) {
      return NextResponse.json(
        { error: "Cost price and selling price must be valid non-negative numbers." },
        { status: 400 }
      );
    }

    const requestedSku =
      typeof body?.sku === "string" ? body.sku.trim().toUpperCase() : "";
    if (requestedSku) {
      const skuExists = await prisma.product.findUnique({
        where: { sku: requestedSku },
        select: { id: true },
      });
      if (skuExists) {
        return NextResponse.json(
          { error: `SKU "${requestedSku}" is already in use.` },
          { status: 409 }
        );
      }
    }

    const sku = requestedSku || (await generateUniqueSku(type));
    const slug = await generateUniqueSlug(name);

    const product = await prisma.product.create({
      data: {
        sku,
        name,
        slug,
        description,
        type,
        unit,
        costPrice,
        sellingPrice,
        reorderLevel,
        isActive,
        categoryId,
        supplierId,
      },
      include: {
        category: { select: { id: true, name: true } },
        supplier: { select: { id: true, name: true } },
      },
    });

    return NextResponse.json(
      {
        product: {
          ...product,
          costPrice: Number(product.costPrice),
          sellingPrice: Number(product.sellingPrice),
          stockQty: 0,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error("Failed to create product:", error);
    return NextResponse.json(
      { error: "Failed to create product." },
      { status: 500 }
    );
  }
}
