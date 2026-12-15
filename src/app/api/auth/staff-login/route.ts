import { NextResponse } from "next/server";
import { readInquiryJson } from "@/lib/inquiry-input";
import { clientIp, rateLimit } from "@/lib/api-rate-limit";
import { SignJWT } from "jose";
import { createHash, timingSafeEqual } from "node:crypto";
import { normalizePhone, phoneDigitsMatch } from "@/lib/server/normalize-phone";
import { getJwtSecretBytes } from "@/lib/server/jwt-secret";
import { adminStaffBinding, configuredAdminCredentials, mechanicStaffBinding } from "@/lib/server/staff-session-binding";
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

async function issueStaffToken(
  userId: string,
  role: "admin" | "mechanic",
  phone: string,
  staffBinding: string
): Promise<string> {
  const claims: { role: "admin" | "mechanic"; phone?: string; staffBinding:string } = { role,staffBinding };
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

  const admin = configuredAdminCredentials();
  if (!admin) {
    return NextResponse.json(
      { ok: false, error: "admin_not_configured" },
      { status: 503 }
    );
  }

  const adminPassword = admin.password.trim();
  if (phoneDigitsMatch(admin.phone, phone) && equalSecret(password, adminPassword)) {
    const token = await issueStaffToken("admin-1", "admin", admin.phone, await adminStaffBinding(admin));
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
  const matches = db.users.filter(
    (u) => u.role === "mechanic" && normalizePhone(u.phone) === normalized
  );
  const mechanic=matches.length===1?matches[0]:null;
  if (!mechanic || db.users.filter(u=>u.id===mechanic.id).length!==1) {
    return NextResponse.json({ ok: false, error: "invalid_credentials" }, { status: 401 });
  }

  const valid = await verifyMechanicPassword(mechanic, password);
  if (!valid) {
    return NextResponse.json({ ok: false, error: "invalid_credentials" }, { status: 401 });
  }

  const binding=await mechanicStaffBinding(mechanic);
  if(!binding)return NextResponse.json({ok:false,error:"invalid_credentials"},{status:401,headers:{"Cache-Control":"no-store"}});
  const token = await issueStaffToken(mechanic.id, "mechanic", mechanic.phone,binding);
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
