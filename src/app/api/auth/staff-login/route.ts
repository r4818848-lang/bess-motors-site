import { NextResponse } from "next/server";
import { readInquiryJson } from "@/lib/inquiry-input";
import { clientIp, rateLimit } from "@/lib/api-rate-limit";
import { SignJWT } from "jose";
import { createHash, timingSafeEqual } from "node:crypto";
import { normalizePhone, phoneDigitsMatch } from "@/lib/server/normalize-phone";
import { getJwtSecretBytes } from "@/lib/server/jwt-secret";
import { verifyPassword } from "@/lib/crypto";
import { cloudGetCrmStore } from "@/lib/server/crm-cloud";
import type { Database, User } from "@/lib/store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function stripEnvQuotes(value: string): string {
  const s = value.trim();
  if (
    (s.startsWith('"') && s.endsWith('"')) ||
    (s.startsWith("'") && s.endsWith("'"))
  ) {
    return s.slice(1, -1).trim();
  }
  return s;
}

function equalSecret(left: string, right: string): boolean {
  return timingSafeEqual(createHash("sha256").update(left).digest(), createHash("sha256").update(right).digest());
}

function adminCredentials(): { phone: string; password: string } | null {
  const phone = process.env.ADMIN_PHONE?.trim();
  const password = process.env.ADMIN_PASSWORD?.trim();
  if (!phone || !password) return null;
  return { phone: stripEnvQuotes(phone), password: stripEnvQuotes(password) };
}

async function issueStaffToken(
  userId: string,
  role: "admin" | "mechanic",
  phone?: string
): Promise<string> {
  const claims: { role: "admin" | "mechanic"; phone?: string } = { role };
  if (phone) claims.phone = normalizePhone(phone);
  return new SignJWT(claims)
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(getJwtSecretBytes());
}

async function verifyMechanicPassword(
  user: User,
  passwordInput: string
): Promise<boolean> {
  if (user.passwordHash) {
    return verifyPassword(passwordInput, user.passwordHash);
  }
  if (user.password) {
    return equalSecret(user.password, passwordInput);
  }
  return false;
}

export async function POST(req: Request) {
  // A bounded per-instance limit; infrastructure-level shared rate limiting
  // is still needed for a distributed attack.
  if (!rateLimit("staff-login:" + clientIp(req), 30, 300_000)) {
    return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429, headers: { "Retry-After": "300", "Cache-Control": "no-store" } });
  }
  let raw: unknown;
  try {
    raw = await readInquiryJson(req, 4096);
  } catch (error) {
    const tooLarge = error instanceof Error && error.message === "too_large";
    return NextResponse.json({ ok: false, error: tooLarge ? "too_large" : "invalid" }, { status: tooLarge ? 413 : 400 });
  }
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }
  const body = raw as Record<string, unknown>;
  if (typeof body.phone !== "string" || typeof body.password !== "string" || body.phone.length > 40 || body.password.length > 256) {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }
  const phone = stripEnvQuotes(body.phone).trim();
  const password = stripEnvQuotes(body.password).trim();
  if (!phone || !password) {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }

  const normalized = normalizePhone(phone);
  if (!normalized) {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }

  const admin = adminCredentials();
  if (!admin) {
    return NextResponse.json(
      { ok: false, error: "admin_not_configured" },
      { status: 503 }
    );
  }

  const adminPassword = admin.password.trim();
  if (phoneDigitsMatch(admin.phone, phone) && equalSecret(password, adminPassword)) {
    const token = await issueStaffToken("admin-1", "admin", admin.phone);
    return NextResponse.json({
      ok: true,
      role: "admin" as const,
      token,
      user: {
        id: "admin-1",
        phone: admin.phone,
        name: "Administrator BESS MOTORS",
        role: "admin",
      },
    });
  }

  const snap = await cloudGetCrmStore();
  if (!snap?.doc) {
    return NextResponse.json({ ok: false, error: "cloud_unavailable" }, { status: 503 });
  }

  const db = snap.doc as Database;
  const mechanic = db.users.find(
    (u) => u.role === "mechanic" && normalizePhone(u.phone) === normalized
  );
  if (!mechanic) {
    return NextResponse.json({ ok: false, error: "invalid_credentials" }, { status: 401 });
  }

  const valid = await verifyMechanicPassword(mechanic, password);
  if (!valid) {
    return NextResponse.json({ ok: false, error: "invalid_credentials" }, { status: 401 });
  }

  const token = await issueStaffToken(mechanic.id, "mechanic", mechanic.phone);
  return NextResponse.json({
    ok: true,
    role: "mechanic" as const,
    token,
    user: {
      id: mechanic.id,
      phone: mechanic.phone,
      name: mechanic.name,
      role: "mechanic",
    },
  });
}
