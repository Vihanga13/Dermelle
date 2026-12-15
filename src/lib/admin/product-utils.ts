import type { ProductType } from "@/generated/prisma/client";

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const TYPE_PREFIX: Record<ProductType, string> = {
  RETAIL: "RET",
  CLINIC: "CLN",
  BOTH: "SHR",
};

export function buildSkuCandidate(type: ProductType, seq: number): string {
  const prefix = TYPE_PREFIX[type] ?? "PRD";
  return `DRM-${prefix}-${String(seq).padStart(4, "0")}`;
}

export function formatLkr(value: number | string): string {
  const num = typeof value === "string" ? Number(value) : value;
  if (!Number.isFinite(num)) return "Rs. 0.00";
  return `Rs. ${num.toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
