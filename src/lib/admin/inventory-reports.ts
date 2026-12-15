import { prisma } from "@/lib/prisma";
import type { MovementType, Prisma } from "@/generated/prisma/client";

export interface ReportFilters {
  from?: string;
  to?: string;
  productId?: string;
  categoryId?: string;
  movementType?: string;
}

export interface StockSummaryRow {
  productId: string;
  sku: string;
  name: string;
  type: string;
  unit: string;
  categoryName: string;
  supplierName: string;
  usableQty: number;
  expiredQty: number;
  quarantinedQty: number;
  damagedQty: number;
  reorderLevel: number;
}

export interface MovementReportRow {
  id: string;
  createdAt: string;
  type: string;
  quantity: number;
  reason: string | null;
  reference: string | null;
  productName: string;
  productSku: string;
  categoryName: string;
  batchNumber: string | null;
  performedBy: string;
}

export interface ExpiryReportRow {
  batchId: string;
  batchNumber: string;
  productName: string;
  productSku: string;
  categoryName: string;
  supplierName: string;
  usableQty: number;
  quarantinedQty: number;
  damagedQty: number;
  expiresAt: string | null;
  daysUntilExpiry: number | null;
  status: string;
}

export interface LowStockReportRow {
  productId: string;
  sku: string;
  name: string;
  categoryName: string;
  usableQty: number;
  reorderLevel: number;
  shortfall: number;
  supplierName: string;
  supplierContact: string;
}

export interface ValuationRow {
  batchId: string;
  batchNumber: string;
  productName: string;
  productSku: string;
  categoryName: string;
  unitCost: number;
  usableQty: number;
  usableValue: number;
  expiredQty: number;
  expiredValue: number;
  quarantinedQty: number;
  quarantinedValue: number;
  damagedQty: number;
  damagedValue: number;
}

export interface SupplierReportRow {
  supplierId: string;
  name: string;
  contactName: string | null;
  phone: string | null;
  email: string | null;
  productCount: number;
  batchCount: number;
  usableQty: number;
  quarantinedQty: number;
  damagedQty: number;
  usableValue: number;
}

export interface InventoryReportsData {
  generatedAt: string;
  stockSummary: StockSummaryRow[];
  stockTotals: {
    usableQty: number;
    expiredQty: number;
    quarantinedQty: number;
    damagedQty: number;
  };
  movements: MovementReportRow[];
  movementBreakdown: {
    STOCK_IN: number;
    STOCK_OUT: number;
    ADJUSTMENT: number;
    RETURN: number;
    EXPIRED: number;
    stockOutByReason: Record<string, number>;
  };
  expiryBatches: ExpiryReportRow[];
  lowStockProducts: LowStockReportRow[];
  valuationRows: ValuationRow[];
  valuationTotals: {
    usableValue: number;
    expiredValue: number;
    quarantinedValue: number;
    damagedValue: number;
  };
  suppliers: SupplierReportRow[];
}

const MS_PER_DAY = 1000 * 60 * 60 * 24;
const VALID_MOVEMENT_TYPES = new Set<MovementType>([
  "STOCK_IN",
  "STOCK_OUT",
  "ADJUSTMENT",
  "EXPIRED",
  "RETURN",
]);

export async function getInventoryReports(
  filters: ReportFilters = {}
): Promise<InventoryReportsData> {
  const now = new Date();
  const nowMs = now.getTime();

  const productWhere: Prisma.ProductWhereInput = {};
  if (filters.productId) productWhere.id = filters.productId;
  if (filters.categoryId) productWhere.categoryId = filters.categoryId;

  const movementWhere: Prisma.StockMovementWhereInput = {};
  if (filters.productId) movementWhere.productId = filters.productId;
  if (filters.categoryId) {
    movementWhere.product = { categoryId: filters.categoryId };
  }
  if (
    filters.movementType &&
    VALID_MOVEMENT_TYPES.has(filters.movementType as MovementType)
  ) {
    movementWhere.type = filters.movementType as MovementType;
  }
  if (filters.from || filters.to) {
    const createdAt: Prisma.DateTimeFilter = {};
    if (filters.from) createdAt.gte = new Date(`${filters.from}T00:00:00.000Z`);
    if (filters.to) createdAt.lte = new Date(`${filters.to}T23:59:59.999Z`);
    movementWhere.createdAt = createdAt;
  }

  const batchWhere: Prisma.StockBatchWhereInput = {};
  if (filters.productId) batchWhere.productId = filters.productId;
  if (filters.categoryId) {
    batchWhere.product = { categoryId: filters.categoryId };
  }
  if (filters.from || filters.to) {
    const receivedAt: Prisma.DateTimeFilter = {};
    if (filters.from) receivedAt.gte = new Date(`${filters.from}T00:00:00.000Z`);
    if (filters.to) receivedAt.lte = new Date(`${filters.to}T23:59:59.999Z`);
    batchWhere.receivedAt = receivedAt;
  }

  const [products, batches, movements, suppliers] = await Promise.all([
    prisma.product.findMany({
      where: productWhere,
      orderBy: { name: "asc" },
      include: {
        category: { select: { name: true } },
        supplier: {
          select: { name: true, contactName: true, phone: true, email: true },
        },
        batches: {
          select: {
            remainingQty: true,
            quarantinedQty: true,
            damagedQty: true,
            expiresAt: true,
          },
        },
      },
    }),
    prisma.stockBatch.findMany({
      where: batchWhere,
      orderBy: [{ expiresAt: "asc" }, { receivedAt: "desc" }],
      include: {
        product: {
          select: {
            id: true,
            name: true,
            sku: true,
            category: { select: { name: true } },
          },
        },
        supplier: { select: { id: true, name: true } },
      },
    }),
    prisma.stockMovement.findMany({
      where: movementWhere,
      orderBy: { createdAt: "desc" },
      take: 250,
      include: {
        product: {
          select: {
            name: true,
            sku: true,
            category: { select: { name: true } },
          },
        },
        batch: { select: { batchNumber: true } },
        performedBy: { select: { name: true, email: true } },
      },
    }),
    prisma.supplier.findMany({
      orderBy: { name: "asc" },
      include: {
        products: {
          where: productWhere,
          select: { id: true },
        },
        batches: {
          where: batchWhere,
          select: {
            remainingQty: true,
            quarantinedQty: true,
            damagedQty: true,
            unitCost: true,
            expiresAt: true,
          },
        },
      },
    }),
  ]);

  // 1. Stock Summary & 4. Low-Stock
  const stockTotals = {
    usableQty: 0,
    expiredQty: 0,
    quarantinedQty: 0,
    damagedQty: 0,
  };
  const stockSummary: StockSummaryRow[] = [];
  const lowStockProducts: LowStockReportRow[] = [];

  for (const p of products) {
    let usableQty = 0;
    let expiredQty = 0;
    let quarantinedQty = 0;
    let damagedQty = 0;

    for (const b of p.batches) {
      quarantinedQty += b.quarantinedQty;
      damagedQty += b.damagedQty;
      const isExp = b.expiresAt !== null && b.expiresAt.getTime() < nowMs;
      if (isExp) expiredQty += b.remainingQty;
      else usableQty += b.remainingQty;
    }

    stockTotals.usableQty += usableQty;
    stockTotals.expiredQty += expiredQty;
    stockTotals.quarantinedQty += quarantinedQty;
    stockTotals.damagedQty += damagedQty;

    stockSummary.push({
      productId: p.id,
      sku: p.sku,
      name: p.name,
      type: p.type,
      unit: p.unit,
      categoryName: p.category.name,
      supplierName: p.supplier?.name ?? "—",
      usableQty,
      expiredQty,
      quarantinedQty,
      damagedQty,
      reorderLevel: p.reorderLevel,
    });

    if (p.isActive && usableQty <= p.reorderLevel) {
      const contactParts = [
        p.supplier?.contactName,
        p.supplier?.phone,
        p.supplier?.email,
      ].filter(Boolean);
      lowStockProducts.push({
        productId: p.id,
        sku: p.sku,
        name: p.name,
        categoryName: p.category.name,
        usableQty,
        reorderLevel: p.reorderLevel,
        shortfall: Math.max(0, p.reorderLevel - usableQty),
        supplierName: p.supplier?.name ?? "Unassigned",
        supplierContact: contactParts.join(" · ") || "—",
      });
    }
  }

  // 2. Stock Movements
  const movementBreakdown = {
    STOCK_IN: 0,
    STOCK_OUT: 0,
    ADJUSTMENT: 0,
    RETURN: 0,
    EXPIRED: 0,
    stockOutByReason: {} as Record<string, number>,
  };

  const movementRows: MovementReportRow[] = movements.map((m) => {
    movementBreakdown[m.type] = (movementBreakdown[m.type] ?? 0) + m.quantity;
    if (m.type === "STOCK_OUT") {
      const reasonKey = (m.reason || "Unspecified").split(":")[0].trim();
      movementBreakdown.stockOutByReason[reasonKey] =
        (movementBreakdown.stockOutByReason[reasonKey] ?? 0) + m.quantity;
    }

    return {
      id: m.id,
      createdAt: m.createdAt.toISOString(),
      type: m.type,
      quantity: m.quantity,
      reason: m.reason,
      reference: m.reference,
      productName: m.product.name,
      productSku: m.product.sku,
      categoryName: m.product.category.name,
      batchNumber: m.batch?.batchNumber ?? null,
      performedBy: m.performedBy?.name ?? m.performedBy?.email ?? "System",
    };
  });

  // 3. Expiry Report & 5. Inventory Valuation
  const expiryBatches: ExpiryReportRow[] = [];
  const valuationRows: ValuationRow[] = [];
  const valuationTotals = {
    usableValue: 0,
    expiredValue: 0,
    quarantinedValue: 0,
    damagedValue: 0,
  };

  for (const b of batches) {
    const unitCost = Number(b.unitCost);
    const expMs = b.expiresAt ? b.expiresAt.getTime() : null;
    const isExpired = expMs !== null && expMs < nowMs;
    const daysUntilExpiry =
      expMs !== null ? Math.ceil((expMs - nowMs) / MS_PER_DAY) : null;

    let status = "No Expiry";
    if (daysUntilExpiry !== null) {
      if (daysUntilExpiry < 0) status = "Expired";
      else if (daysUntilExpiry <= 7) status = "≤ 7 Days";
      else if (daysUntilExpiry <= 30) status = "≤ 30 Days";
      else if (daysUntilExpiry <= 60) status = "≤ 60 Days";
      else status = "Valid";
    }

    const usableQty = isExpired ? 0 : b.remainingQty;
    const expiredQty = isExpired ? b.remainingQty : 0;

    if (
      b.remainingQty > 0 ||
      b.quarantinedQty > 0 ||
      b.damagedQty > 0
    ) {
      expiryBatches.push({
        batchId: b.id,
        batchNumber: b.batchNumber,
        productName: b.product.name,
        productSku: b.product.sku,
        categoryName: b.product.category.name,
        supplierName: b.supplier?.name ?? "—",
        usableQty,
        quarantinedQty: b.quarantinedQty,
        damagedQty: b.damagedQty,
        expiresAt: b.expiresAt ? b.expiresAt.toISOString() : null,
        daysUntilExpiry,
        status,
      });

      const usableValue = usableQty * unitCost;
      const expiredValue = expiredQty * unitCost;
      const quarantinedValue = b.quarantinedQty * unitCost;
      const damagedValue = b.damagedQty * unitCost;

      valuationTotals.usableValue += usableValue;
      valuationTotals.expiredValue += expiredValue;
      valuationTotals.quarantinedValue += quarantinedValue;
      valuationTotals.damagedValue += damagedValue;

      valuationRows.push({
        batchId: b.id,
        batchNumber: b.batchNumber,
        productName: b.product.name,
        productSku: b.product.sku,
        categoryName: b.product.category.name,
        unitCost,
        usableQty,
        usableValue,
        expiredQty,
        expiredValue,
        quarantinedQty: b.quarantinedQty,
        quarantinedValue,
        damagedQty: b.damagedQty,
        damagedValue,
      });
    }
  }

  // 6. Supplier Report
  const supplierRows: SupplierReportRow[] = suppliers.map((s) => {
    let usableQty = 0;
    let quarantinedQty = 0;
    let damagedQty = 0;
    let usableValue = 0;

    for (const b of s.batches) {
      const isExp = b.expiresAt !== null && b.expiresAt.getTime() < nowMs;
      quarantinedQty += b.quarantinedQty;
      damagedQty += b.damagedQty;
      if (!isExp) {
        usableQty += b.remainingQty;
        usableValue += b.remainingQty * Number(b.unitCost);
      }
    }

    return {
      supplierId: s.id,
      name: s.name,
      contactName: s.contactName,
      phone: s.phone,
      email: s.email,
      productCount: s.products.length,
      batchCount: s.batches.length,
      usableQty,
      quarantinedQty,
      damagedQty,
      usableValue,
    };
  });

  return {
    generatedAt: now.toISOString(),
    stockSummary,
    stockTotals,
    movements: movementRows,
    movementBreakdown,
    expiryBatches,
    lowStockProducts,
    valuationRows,
    valuationTotals,
    suppliers: supplierRows,
  };
}
