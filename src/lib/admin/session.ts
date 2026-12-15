import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import {
  AdminSessionPayload,
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  signAdminToken,
  verifyAdminToken,
} from "./token";

const ADMIN_PORTAL_ROLES = new Set(["ADMIN", "MANAGER", "STAFF"]);

/**
 * Verifies the signed session cookie AND confirms the user still exists and is active in DB.
 * Uses the live role from DB so role changes or deactivations take effect immediately.
 */
export async function getAuthSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const decoded = await verifyAdminToken(token);
  if (!decoded) return null;

  const user = await prisma.user.findUnique({
    where: { id: decoded.sub },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      isActive: true,
    },
  });

  if (!user || !user.isActive) {
    return null;
  }

  return {
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  };
}

/**
 * Returns the verified active session only if the user belongs to the Admin portal (ADMIN, MANAGER, STAFF).
 */
export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const session = await getAuthSession();
  if (!session || !ADMIN_PORTAL_ROLES.has(session.role)) {
    return null;
  }
  return session;
}

export async function createAdminSessionCookie(payload: AdminSessionPayload) {
  const token = await signAdminToken(payload);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearAdminSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}
