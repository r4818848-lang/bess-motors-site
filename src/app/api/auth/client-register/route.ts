import { NextResponse } from "next/server";
import { sliceForClient } from "@/lib/client-sign";
import { normalizePhone, normalizePlateKey } from "@/lib/server/normalize-phone";
import { cloudGetCrmStore, patchCrmIfUnchanged, isSupabaseConfigured } from "@/lib/server/crm-cloud";
import { readInquiryJson } from "@/lib/inquiry-input";
import { clientIp, rateLimit } from "@/lib/api-rate-limit";
import { hashPassword } from "@/lib/crypto";
import { randomUUID } from "node:crypto";
import { issueClientToken } from "@/lib/server/issue-client-token";
import type { Database } from "@/lib/store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function adminPhoneBlocked(normalized: string): boolean {
  const admin = process.env.ADMIN_PHONE?.trim();
  if (!admin) return false;
  return normalizePhone(admin) === normalized;
}

export async function POST(req: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ ok: false, error: "cloud_disabled" }, { status: 503 });
  }

  if(!rateLimit("client-register:"+clientIp(req),15,300_000))return NextResponse.json({ok:false,error:"rate_limited"},{status:429,headers:{"Retry-After":"300"}});
  let raw:unknown;
  try {raw=await readInquiryJson(req,4096);}catch{return NextResponse.json({ok:false,error:"invalid"},{status:400});}
  if(!raw||typeof raw!=="object"||Array.isArray(raw))return NextResponse.json({ok:false,error:"invalid"},{status:400});
  const body=raw as Record<string,unknown>;
  if(typeof body.phone!=="string"||typeof body.plate!=="string"||body.phone.length>40||body.plate.length>40)return NextResponse.json({ok:false,error:"invalid"},{status:400});
  const phone=body.phone.trim(),plate=body.plate.trim();
  const normalized = normalizePhone(phone);
  const plateKey = normalizePlateKey(plate);
  if (!normalized || plateKey.length < 2) {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }
  if (adminPhoneBlocked(normalized)) {
    return NextResponse.json({ ok: false, error: "invalid_credentials" }, { status: 403 });
  }

  const snap = await cloudGetCrmStore();
  if (!snap?.doc) {
    return NextResponse.json({ ok: false, error: "cloud_empty" }, { status: 503 });
  }

  const db = structuredClone(snap.doc) as Database;
  const exists = db.users.some(
    (u) => normalizePhone(u.phone) === normalized
  );
  // An existing booking or identity must be resolved by the workshop, not claimed by public registration.
  if (exists || db.appointments.some(a=>normalizePhone(a.clientPhone??"")===normalized)) {
    return NextResponse.json({ ok: false, error: "phone_exists" }, { status: 409 });
  }

  const plateTaken = db.vehicles.some((v) => normalizePlateKey(v.plate) === plateKey);
  if (plateTaken) {
    return NextResponse.json({ ok: false, error: "phone_exists" }, { status: 409 });
  }

  try {
    const user:Database["users"][number]={id:"client-"+randomUUID(),phone:normalized,name:"Client "+normalized.slice(-4),role:"client",createdAt:new Date().toISOString(),passwordHash:await hashPassword(plateKey)};
    db.users.push(user);
    db.vehicles.push({id:"v-"+randomUUID(),userId:user.id,plate,vin:"",mileage:0,make:"",model:"",engine:"",trim:"",power:"",transmission:""});
    const put=await patchCrmIfUnchanged(db,snap.updatedAt);
    if(put!=="ok")return NextResponse.json({ok:false,error:put==="stale"?"conflict":"cloud_error"},{status:put==="stale"?409:502});

    const portal = sliceForClient(db, user.id);
    if (!portal) {
      return NextResponse.json({ ok: false, error: "cloud_error" }, { status: 502 });
    }

    const token = await issueClientToken(user.id, user.phone);
    return NextResponse.json({
      ok: true,
      token,
      portal,
      user: {
        id: user.id,
        phone: user.phone,
        name: user.name,
        role: user.role,
      },
    });
  } catch {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }
}
