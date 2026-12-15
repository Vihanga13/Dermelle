import { NextRequest, NextResponse } from "next/server";
import { getInventoryReports } from "@/lib/admin/inventory-reports";

export async function GET(request: NextRequest) {
  try {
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
    console.error("Failed to generate inventory reports:", error);
    return NextResponse.json(
      { error: "Failed to generate inventory reports." },
      { status: 500 }
    );
  }
}
