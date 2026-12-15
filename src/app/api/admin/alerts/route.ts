import { NextResponse } from "next/server";
import { getInventoryAlerts } from "@/lib/admin/inventory-alerts";
import {
  ADMIN_STAFF_ROLES,
  handleAuthError,
  requireRole,
} from "@/lib/admin-permissions";

export async function GET() {
  try {
    await requireRole(ADMIN_STAFF_ROLES);
    const alerts = await getInventoryAlerts();
    return NextResponse.json(alerts);
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error("Failed to compute inventory alerts:", error);
    return NextResponse.json(
      { error: "Failed to load inventory alerts." },
      { status: 500 }
    );
  }
}
