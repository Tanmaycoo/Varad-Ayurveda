import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSessionToken, setSessionCookie } from "@/lib/auth";
import {
  checkLoginRateLimit,
  clearFailedLogins,
  getClientIp,
  recordFailedLogin,
  verifySameOrigin,
} from "@/lib/security";

export async function POST(req: Request) {
  const originErr = verifySameOrigin(req);
  if (originErr) return originErr;

  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!email || !password) {
      return NextResponse.json(
        { success: false, message: "Email and password are required." },
        { status: 400 }
      );
    }

    const rateKey = `${getClientIp(req)}:${email}`;
    const rate = checkLoginRateLimit(rateKey);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          message: `Too many failed login attempts. Try again in ${Math.ceil(rate.retryAfterSeconds / 60)} minute(s).`,
        },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        }
      );
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.isActive) {
      recordFailedLogin(rateKey);
      return NextResponse.json(
        { success: false, message: "Invalid email or password." },
        { status: 401 }
      );
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      recordFailedLogin(rateKey);
      return NextResponse.json(
        { success: false, message: "Invalid email or password." },
        { status: 401 }
      );
    }

    clearFailedLogins(rateKey);
    const token = createSessionToken({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
    setSessionCookie(response, token);
    return response;
  } catch (err) {
    console.error("Admin login error:", err);
    const msg = err instanceof Error ? err.message : "";
    if (msg.includes("ADMIN_JWT_SECRET_INVALID")) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Server configuration error: set ADMIN_JWT_SECRET (16+ characters) in Vercel Environment Variables and redeploy.",
        },
        { status: 500 }
      );
    }
    if (
      msg.includes("EMAXCONNSESSION") ||
      msg.includes("max clients reached") ||
      msg.includes("Can't reach database server")
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Database connection unavailable or busy. Switch Vercel DATABASE_URL to Supabase Transaction Pooler (port 6543) and redeploy.",
        },
        { status: 500 }
      );
    }
    return NextResponse.json(
      { success: false, message: "Login failed due to a server error." },
      { status: 500 }
    );
  }
}
