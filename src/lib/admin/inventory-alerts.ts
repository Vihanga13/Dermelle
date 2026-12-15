import { prisma } from "@/lib/prisma";

export interface AlertBatchItem {
  id: string;
  batchNumber: string;
  remainingQty: number;
  quarantinedQty: number;
  damagedQty: number;
  unitCost: number;
  expiresAt: string | null;
  daysUntilExpiry: number | null;
  product: {
    id: string;
    name: string;
    sku: string;
    unit: string;
  };
  supplier: {
    id: string;
    name: string;
  } | null;
}

export interface LowStockProductItem {
  id: string;
  sku: string;
  name: string;
  type: string;
  unit: string;
  usableQty: number;
  expiredQty: number;
  quarantinedQty: number;
  damagedQty: number;
  reorderLevel: number;
  shortfall: number;
  category: { id: string; name: string };
  supplier: {
    id: string;
    name: string;
    contactName: string | null;
    email: string | null;
    phone: string | null;
  } | null;
}

export interface InventoryAlertsData {
  summary: {
    expiredBatchesCount: number;
    expiring7Count: number;
    expiring30Count: number;
    expiring60Count: number;
    nearExpiryCount: number;
    lowStockCount: number;
    totalQuarantinedQty: number;
    totalDamagedQty: number;
  };
  expiry: {
    expired: AlertBatchItem[];
    within7Days: AlertBatchItem[];
    within30Days: AlertBatchItem[];
    within60Days: AlertBatchItem[];
    quarantinedOrDamaged: AlertBatchItem[];
  };
  lowStock: LowStockProductItem[];
}

const MS_PER_DAY = 1000 * 60 * 60 * 24;

export async function getInventoryAlerts(): Promise<InventoryAlertsData> {
  const now = new Date();
  const nowMs = now.getTime();
  const in60Days = new Date(nowMs + 60 * MS_PER_DAY);

  const [batchesWithExpiryOrHold, activeProducts] = await Promise.all([
    prisma.stockBatch.findMany({
      where: {
        OR: [
          {
            expiresAt: { lte: in60Days },
            remainingQty: { gt: 0 },
          },
          { quarantinedQty: { gt: 0 } },
          { damagedQty: { gt: 0 } },
        ],
      },
      orderBy: [{ expiresAt: "asc" }, { receivedAt: "asc" }],
      include: {
        product: { select: { id: true, name: true, sku: true, unit: true } },
        supplier: { select: { id: true, name: true } },
      },
    }),
    prisma.product.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      include: {
        category: { select: { id: true, name: true } },
        supplier: {
          select: {
            id: true,
            name: true,
            contactName: true,
            email: true,
            phone: true,
          },
        },
        batches: {
          where: {
            OR: [
              { remainingQty: { gt: 0 } },
              { quarantinedQty: { gt: 0 } },
              { damagedQty: { gt: 0 } },
            ],
          },
          select: {
            remainingQty: true,
            quarantinedQty: true,
            damagedQty: true,
            expiresAt: true,
          },
        },
      },
    }),
  ]);

  const expired: AlertBatchItem[] = [];
  const within7Days: AlertBatchItem[] = [];
  const within30Days: AlertBatchItem[] = [];
  const within60Days: AlertBatchItem[] = [];
  const quarantinedOrDamaged: AlertBatchItem[] = [];

  let totalQuarantinedQty = 0;
  let totalDamagedQty = 0;

  for (const b of batchesWithExpiryOrHold) {
    const expMs = b.expiresAt ? b.expiresAt.getTime() : null;
    const daysUntilExpiry =
      expMs !== null ? Math.ceil((expMs - nowMs) / MS_PER_DAY) : null;

    const item: AlertBatchItem = {
      id: b.id,
      batchNumber: b.batchNumber,
      remainingQty: b.remainingQty,
      quarantinedQty: b.quarantinedQty,
      damagedQty: b.damagedQty,
      unitCost: Number(b.unitCost),
      expiresAt: b.expiresAt ? b.expiresAt.toISOString() : null,
      daysUntilExpiry,
      product: b.product,
      supplier: b.supplier,
    };

    totalQuarantinedQty += b.quarantinedQty;
    totalDamagedQty += b.damagedQty;

    if (b.quarantinedQty > 0 || b.damagedQty > 0) {
      quarantinedOrDamaged.push(item);
    }

    if (b.remainingQty > 0 && expMs !== null) {
      if (expMs < nowMs) {
        expired.push(item);
      } else if (daysUntilExpiry !== null && daysUntilExpiry <= 7) {
        within7Days.push(item);
      } else if (daysUntilExpiry !== null && daysUntilExpiry <= 30) {
        within30Days.push(item);
      } else if (daysUntilExpiry !== null && daysUntilExpiry <= 60) {
        within60Days.push(item);
      }
    }
  }

  const lowStock: LowStockProductItem[] = [];

  for (const p of activeProducts) {
    let usableQty = 0;
    let expiredQty = 0;
    let quarantinedQty = 0;
    let damagedQty = 0;

    for (const b of p.batches) {
      quarantinedQty += b.quarantinedQty;
      damagedQty += b.damagedQty;
      const isExpired = b.expiresAt !== null && b.expiresAt.getTime() < nowMs;
      if (isExpired) {
        expiredQty += b.remainingQty;
      } else {
        usableQty += b.remainingQty;
      }
    }

    if (usableQty <= p.reorderLevel) {
      lowStock.push({
        id: p.id,
        sku: p.sku,
        name: p.name,
        type: p.type,
        unit: p.unit,
        usableQty,
        expiredQty,
        quarantinedQty,
        damagedQty,
        reorderLevel: p.reorderLevel,
        shortfall: Math.max(0, p.reorderLevel - usableQty),
        category: p.category,
        supplier: p.supplier,
      });
    }
  }

  lowStock.sort((a, b) => a.usableQty - a.reorderLevel - (b.usableQty - b.reorderLevel));

  return {
    summary: {
      expiredBatchesCount: expired.length,
      expiring7Count: within7Days.length,
      expiring30Count: within7Days.length + within30Days.length,
      expiring60Count:
        within7Days.length + within30Days.length + within60Days.length,
      nearExpiryCount: within7Days.length + within30Days.length,
      lowStockCount: lowStock.length,
      totalQuarantinedQty,
      totalDamagedQty,
    },
    expiry: {
      expired,
      within7Days,
      within30Days,
      within60Days,
      quarantinedOrDamaged,
    },
    lowStock,
  };
}
