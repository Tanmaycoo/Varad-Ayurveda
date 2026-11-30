import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";

export async function POST(req: Request) {
  const { user, errorResponse } = await requireAdminApi(req);
  if (errorResponse || !user) return errorResponse;

  try {
    const body = await req.json();
    const currentPassword = String(body.currentPassword || "");
    const newPassword = String(body.newPassword || "");

    if (!currentPassword || newPassword.length < 8) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Current password is required and new password must be at least 8 characters.",
        },
        { status: 400 }
      );
    }

    const dbUser = await prisma.user.findUnique({ where: { id: user.id } });
    if (!dbUser) {
      return NextResponse.json(
        { success: false, message: "Account not found." },
        { status: 404 }
      );
    }

    const valid = await bcrypt.compare(currentPassword, dbUser.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { success: false, message: "Current password is incorrect." },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    });

    return NextResponse.json({
      success: true,
      message: "Admin password updated successfully.",
    });
  } catch (err) {
    console.error("Password change error:", err);
    return NextResponse.json(
      { success: false, message: "Could not update password." },
      { status: 500 }
    );
  }
}
