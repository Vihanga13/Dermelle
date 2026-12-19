import { NextResponse } from "next/server";
import { clearAdminSessionCookie, getAuthSession } from "@/lib/admin/session";
import { logAuthError } from "@/lib/admin/auth-logger";

export async function POST() {
  try {
    await clearAdminSessionCookie();
    return NextResponse.json({ ok: true });
  } catch (error) {
    logAuthError("POST /api/auth/logout", error);
    return NextResponse.json({ ok: true });
  }
}

export async function GET() {
  try {
    const session = await getAuthSession();
    return NextResponse.json({ user: session ?? null }, { status: 200 });
  } catch (error) {
    logAuthError("GET /api/auth/logout", error);
    return NextResponse.json({ user: null }, { status: 200 });
  }
}
