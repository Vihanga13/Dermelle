import { NextRequest, NextResponse } from "next/server";
import {
  CLINICAL_MANAGER_ROLES,
  handleAuthError,
  requireRole,
} from "@/lib/admin-permissions";
import {
  getBusinessReports,
  type BusinessReportPeriod,
} from "@/lib/admin/business-reports";

const VALID_PERIODS = new Set<BusinessReportPeriod>(["day", "week", "month"]);

export async function GET(request: NextRequest) {
  try {
    await requireRole(CLINICAL_MANAGER_ROLES);

    const { searchParams } = new URL(request.url);
    const periodParam = searchParams.get("period") || "month";
    const period: BusinessReportPeriod = VALID_PERIODS.has(
      periodParam as BusinessReportPeriod
    )
      ? (periodParam as BusinessReportPeriod)
      : "month";
    const dateParam = searchParams.get("date") || undefined;

    const data = await getBusinessReports(period, dateParam);
    return NextResponse.json(data);
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error("Failed to generate business reports:", error);
    return NextResponse.json(
      { error: "Failed to generate business reports." },
      { status: 500 }
    );
  }
}
