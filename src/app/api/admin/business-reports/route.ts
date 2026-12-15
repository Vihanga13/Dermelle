import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin/session";
import {
  getBusinessReports,
  type BusinessReportPeriod,
} from "@/lib/admin/business-reports";

const VALID_PERIODS = new Set<BusinessReportPeriod>(["day", "week", "month"]);

export async function GET(request: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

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
    console.error("Failed to generate business reports:", error);
    return NextResponse.json(
      { error: "Failed to generate business reports." },
      { status: 500 }
    );
  }
}
