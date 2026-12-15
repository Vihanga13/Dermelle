import { NextResponse } from "next/server";
import { getInventoryAlerts } from "@/lib/admin/inventory-alerts";

export async function GET() {
  try {
    const alerts = await getInventoryAlerts();
    return NextResponse.json(alerts);
  } catch (error) {
    console.error("Failed to compute inventory alerts:", error);
    return NextResponse.json(
      { error: "Failed to load inventory alerts." },
      { status: 500 }
    );
  }
}
