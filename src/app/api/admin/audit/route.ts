import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  ADMIN_ONLY_ROLES,
  handleAuthError,
  requireRole,
} from "@/lib/admin-permissions";

export async function GET(request: NextRequest) {
  try {
    await requireRole(ADMIN_ONLY_ROLES);
    const action = request.nextUrl.searchParams.get("action")?.trim() || "";

    const logs = await prisma.auditLog.findMany({
      where: action ? { action } : {},
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    return NextResponse.json({ logs });
  } catch (error) {
    const authRes = handleAuthError(error);
    if (authRes) return authRes;
    console.error("Failed to load audit logs:", error);
    return NextResponse.json(
      { error: "Failed to load audit logs." },
      { status: 500 }
    );
  }
}
