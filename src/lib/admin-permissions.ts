import { NextResponse } from "next/server";
import { getAuthSession } from "@/lib/admin/session";
import type { AdminSessionPayload } from "@/lib/admin/token";

export type AppRole = "ADMIN" | "MANAGER" | "STAFF" | "DOCTOR" | "CUSTOMER";
export type AdminRole = "ADMIN" | "MANAGER" | "STAFF";

export const ADMIN_STAFF_ROLES: AdminRole[] = ["ADMIN", "MANAGER", "STAFF"];
export const CLINICAL_MANAGER_ROLES: AdminRole[] = ["ADMIN", "MANAGER"];
export const ADMIN_ONLY_ROLES: AdminRole[] = ["ADMIN"];

export async function requireRole(
  allowedRoles: AppRole[]
): Promise<AdminSessionPayload> {
  const session = await getAuthSession();
  if (!session) {
    throw new Error("UNAUTHORIZED");
  }
  if (!allowedRoles.includes(session.role as AppRole)) {
    throw new Error("FORBIDDEN");
  }
  return session;
}

export function handleAuthError(error: unknown): NextResponse | null {
  if (error instanceof Error) {
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error.message === "FORBIDDEN") {
      return NextResponse.json(
        { error: "Forbidden: insufficient permissions." },
        { status: 403 }
      );
    }
  }
  return null;
}
