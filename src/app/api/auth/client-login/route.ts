import { NextResponse } from "next/server";
import { readInquiryJson } from "@/lib/inquiry-input";
import { clientIp, rateLimit } from "@/lib/api-rate-limit";
import { cloudClientCabinetLogin } from "@/lib/server/client-login-cloud";
import { isSupabaseConfigured } from "@/lib/server/supabase-config";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(req: Request) {
  // A bounded per-instance limit; infrastructure-level shared rate limiting
  // is still needed for a distributed attack.
  if (!rateLimit("client-login:" + clientIp(req), 30, 300_000)) {
    return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429, headers: { "Retry-After": "300", "Cache-Control": "no-store" } });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ ok: false, error: "cloud_disabled" }, { status: 503 });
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
  if (typeof body.phone !== "string" || typeof body.plate !== "string" || body.phone.length > 40 || body.plate.length > 40) {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }
  const phone = body.phone.trim();
  const plate = body.plate.trim();
  if (!phone || !plate) {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }

  const result = await cloudClientCabinetLogin(phone, plate);
  if (!result) {
    return NextResponse.json({ ok: false, error: "invalid_credentials" }, { status: 403 });
  }

  return NextResponse.json({
    ok: true,
    token: result.token,
    portal: result.portal,
    user: {
      id: result.user.id,
      phone: result.user.phone,
      name: result.user.name,
      role: result.user.role,
    },
  });
}
