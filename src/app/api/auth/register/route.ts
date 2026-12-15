import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/admin/password";
import { createAdminSessionCookie } from "@/lib/admin/session";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const email =
      typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const phone = typeof body?.phone === "string" ? body.phone.trim() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    if (!name || !email || !phone || password.length < 8) {
      return NextResponse.json(
        {
          error:
            "Full name, email, phone, and a password of at least 8 characters are required.",
        },
        { status: 400 }
      );
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });
    if (existingUser) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);

    const created = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name,
          email,
          passwordHash,
          role: "CUSTOMER",
          isActive: true,
        },
      });

      const existingCustomer = await tx.customer.findUnique({
        where: { email },
        select: { id: true, userId: true },
      });

      if (existingCustomer && !existingCustomer.userId) {
        await tx.customer.update({
          where: { id: existingCustomer.id },
          data: {
            userId: user.id,
            fullName: name,
            phone,
          },
        });
      } else {
        await tx.customer.create({
          data: {
            userId: user.id,
            fullName: name,
            email,
            phone,
          },
        });
      }

      return user;
    });

    await createAdminSessionCookie({
      sub: created.id,
      email: created.email,
      name: created.name,
      role: created.role,
    });

    return NextResponse.json(
      {
        user: {
          id: created.id,
          email: created.email,
          name: created.name,
          role: created.role,
        },
        redirectTo: "/account",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Customer registration failed:", error);
    return NextResponse.json(
      { error: "Failed to register account." },
      { status: 500 }
    );
  }
}
