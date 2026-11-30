import { NextResponse } from "next/server";

// --- 1. Safe Image URL & Magic Byte Validation ---

const SAFE_DATA_IMAGE_RE =
  /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/;

export function isSafeImageUrl(raw: string): boolean {
  const url = raw.trim();
  if (!url) return false;

  if (url.startsWith("/") && !url.startsWith("//")) {
    return !/[\r\n<>"]/.test(url);
  }

  if (SAFE_DATA_IMAGE_RE.test(url)) {
    return url.length <= 2 * 1024 * 1024;
  }

  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function detectSafeImageMime(
  bytes: Buffer
): "image/jpeg" | "image/png" | "image/webp" | null {
  if (bytes.length < 12) return null;

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }

  // WEBP: "RIFF" ... "WEBP"
  if (
    bytes.subarray(0, 4).toString("ascii") === "RIFF" &&
    bytes.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }

  return null;
}

// --- 2. CSV / Excel Formula Injection Sanitizer (CWE-1236) ---

export function sanitizeSpreadsheetCell(
  value: string | number | null | undefined
): string | number {
  if (value === null || value === undefined) return "";
  if (typeof value === "number") return value;
  const str = String(value);
  if (/^[\s\t\r]*[=+\-@]/.test(str)) {
    return `'${str}`;
  }
  return str;
}

// --- 3. Same-Origin CSRF Guard for Mutating API Requests ---

export function verifySameOrigin(req: Request): NextResponse | null {
  const method = req.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return null;
  }

  const origin = req.headers.get("origin");
  if (!origin) {
    return null;
  }

  const forwardedHost = req.headers.get("x-forwarded-host");
  const host = (forwardedHost || req.headers.get("host") || "").split(",")[0].trim().toLowerCase();
  if (!host) return null;

  try {
    const originHost = new URL(origin).host.toLowerCase();
    if (originHost !== host) {
      return NextResponse.json(
        { success: false, message: "Cross-origin request blocked." },
        { status: 403 }
      );
    }
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid origin header." },
      { status: 403 }
    );
  }
  return null;
}

// --- 4. Login Brute-Force Rate Limiter ---

interface AttemptRecord {
  count: number;
  resetAt: number;
}

const MAX_LOGIN_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes

const globalForRateLimit = globalThis as unknown as {
  loginAttempts?: Map<string, AttemptRecord>;
};
const attemptsMap =
  globalForRateLimit.loginAttempts ?? new Map<string, AttemptRecord>();
globalForRateLimit.loginAttempts = attemptsMap;

export function getClientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    return xff.split(",")[0].trim();
  }
  return req.headers.get("x-real-ip") || "local";
}

export function checkLoginRateLimit(key: string): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  const rec = attemptsMap.get(key);
  if (!rec) return { allowed: true, retryAfterSeconds: 0 };
  if (now >= rec.resetAt) {
    attemptsMap.delete(key);
    return { allowed: true, retryAfterSeconds: 0 };
  }
  if (rec.count >= MAX_LOGIN_ATTEMPTS) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((rec.resetAt - now) / 1000)),
    };
  }
  return { allowed: true, retryAfterSeconds: 0 };
}

export function recordFailedLogin(key: string) {
  const now = Date.now();
  const rec = attemptsMap.get(key);
  if (!rec || now >= rec.resetAt) {
    attemptsMap.set(key, { count: 1, resetAt: now + WINDOW_MS });
  } else {
    rec.count += 1;
  }
}

export function clearFailedLogins(key: string) {
  attemptsMap.delete(key);
}
