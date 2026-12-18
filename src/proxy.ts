import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, verifyAdminToken } from "@/lib/admin/token";

const ADMIN_ROLES = new Set(["ADMIN", "MANAGER", "STAFF"]);

function getDashboardForRole(role: string): string {
  if (role === "DOCTOR") return "/doctor";
  if (role === "CUSTOMER") return "/account";
  return "/admin";
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = token ? await verifyAdminToken(token) : null;

  if (
    pathname === "/api/admin/login" ||
    pathname === "/api/admin/logout" ||
    pathname === "/api/doctor/login" ||
    pathname.startsWith("/api/auth/")
  ) {
    return NextResponse.next();
  }

  // API protections
  if (pathname.startsWith("/api/admin")) {
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!ADMIN_ROLES.has(session.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/api/doctor")) {
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (session.role !== "DOCTOR") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/api/account")) {
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (session.role !== "CUSTOMER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.next();
  }

  // Auth pages redirect only if already signed in for that portal
  if (pathname === "/login" || pathname === "/register") {
    if (session?.role === "CUSTOMER") {
      return NextResponse.redirect(new URL("/account", request.url));
    }
    return NextResponse.next();
  }

  if (pathname === "/doctor/login") {
    if (session?.role === "DOCTOR") {
      return NextResponse.redirect(new URL("/doctor", request.url));
    }
    return NextResponse.next();
  }

  if (pathname === "/admin/login") {
    if (session && ADMIN_ROLES.has(session.role)) {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
    return NextResponse.next();
  }

  // Admin portal pages
  if (pathname.startsWith("/admin")) {
    if (!session) {
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (!ADMIN_ROLES.has(session.role)) {
      return NextResponse.redirect(
        new URL(getDashboardForRole(session.role), request.url)
      );
    }
    return NextResponse.next();
  }

  // Doctor portal pages (DOCTOR only)
  if (pathname.startsWith("/doctor")) {
    if (!session) {
      const loginUrl = new URL("/doctor/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (session.role !== "DOCTOR") {
      return NextResponse.redirect(
        new URL(getDashboardForRole(session.role), request.url)
      );
    }
    return NextResponse.next();
  }

  // Customer portal pages (CUSTOMER only)
  if (pathname.startsWith("/account")) {
    if (!session) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (session.role !== "CUSTOMER") {
      return NextResponse.redirect(
        new URL(getDashboardForRole(session.role), request.url)
      );
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/login",
    "/register",
    "/admin/:path*",
    "/api/admin/:path*",
    "/doctor/:path*",
    "/api/doctor/:path*",
    "/account/:path*",
    "/api/account/:path*",
  ],
};
