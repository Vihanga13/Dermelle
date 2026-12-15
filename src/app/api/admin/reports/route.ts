import { NextRequest, NextResponse } from "next/server";
import { getInventoryReports } from "@/lib/admin/inventory-reports";
import {
  CLINICAL_MANAGER_ROLES,
  handleAuthError,
  requireRole,
} from "@/lib/admin-permissions";

export async function GET(request: NextRequest) {
  try {
    await requireRole(CLINICAL_MANAGER_ROLES);
    const sp = request.nextUrl.searchParams;
    const data = await getInventoryReports({
      from: sp.get("from") || undefined,
      to: sp.get("to") || undefined,
      productId: sp.get("productId") || undefined,
      categoryId: sp.get("categoryId") || undefined,
      movementType: sp.get("movementType") || undefined,
    });
    return NextResponse.json(data);
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error("Failed to generate inventory reports:", error);
    return NextResponse.json(
      { error: "Failed to generate inventory reports." },
      { status: 500 }
    );
  }
}
