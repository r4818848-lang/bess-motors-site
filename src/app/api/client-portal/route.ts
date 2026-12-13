import { NextResponse } from "next/server";
import {
  cloudChangeClientPassword,
  cloudGetClientPortal,
} from "@/lib/server/client-portal-cloud";
import { verifyToken } from "@/lib/server/verify-session";
import { isSupabaseConfigured } from "@/lib/server/supabase-config";
import { normalizePlateKey } from "@/lib/server/normalize-phone";
import { cloudGetCrmStore, patchCrmIfUnchanged } from "@/lib/server/crm-cloud";
import { currentClientIdentity } from "@/lib/server/recorded-client-identity";
import type { Database, Vehicle } from "@/lib/store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function bearerToken(req: Request): string | null {
  const h = req.headers.get("authorization");
  if (!h?.startsWith("Bearer ")) return null;
  return h.slice(7).trim() || null;
}

export async function GET(req: Request) {
  const token = bearerToken(req);
  if (!token) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  const session = await verifyToken(token);
  if (!session || session.role !== "client") {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ ok: false, error: "cloud_disabled" }, { status: 503 });
  }

  let portal = await cloudGetClientPortal(session.sub, session.phone);
  if (!portal) {
    return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
  }

  const { cloudListAppointmentsByPhone, isCloudAppointmentsEnabled } = await import(
    "@/lib/server/appointments-cloud"
  );
  if (isCloudAppointmentsEnabled() && session.phone) {
    const cloudApts = await cloudListAppointmentsByPhone(session.phone);
    const byId = new Map(portal.appointments.map((a) => [a.id, a]));
    for (const apt of cloudApts) {
      byId.set(apt.id, apt);
    }
    portal = { ...portal, appointments: [...byId.values()] };
  }

  return NextResponse.json({ ok: true, portal },{headers:{"Cache-Control":"private, no-store"}});
}

type ChangePasswordBody = {
  action: "change-password";
  currentPlate: string;
  newPlate: string;
  confirmPlate: string;
};

export async function POST(req: Request) {
  const token = bearerToken(req);
  if (!token) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  const session = await verifyToken(token);
  if (!session || session.role !== "client") {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = (await req.json()) as unknown;
  } catch {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }

  const action = (body as { action?: unknown } | null)?.action;
  if (typeof action !== "string") {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ ok: false, error: "cloud_disabled" }, { status: 503 });
  }

  if (action === "change-password") {
    const b = body as ChangePasswordBody;
    if([b.currentPlate,b.newPlate,b.confirmPlate].some(v=>typeof v!=="string"||v.length>40))return NextResponse.json({ok:false,error:"invalid"},{status:400});
    const newKey = normalizePlateKey(b.newPlate ?? "");
    const confirmKey = normalizePlateKey(b.confirmPlate ?? "");
    if (!newKey || newKey !== confirmKey) {
      return NextResponse.json({ ok: false, error: "password_mismatch" }, { status: 400 });
    }

    const result = await cloudChangeClientPassword(
      session.sub,
      b.currentPlate ?? "",
      b.newPlate ?? "",
      session.phone
    );

    if (result === "ok") {
      return NextResponse.json({ ok: true });
    }
    if (result === "invalid_current") {
      return NextResponse.json({ ok: false, error: "invalid_current" }, { status: 403 });
    }
    if (result === "invalid_new") {
      return NextResponse.json({ ok: false, error: "invalid_new" }, { status: 400 });
    }

    return NextResponse.json({ ok: false, error: "cloud_error" }, { status: 502 });
  }

  if (action === "upsert-vehicle") {
    const b = body as { action: "upsert-vehicle"; vehicle?: Vehicle };
    const v = b.vehicle;
    if (!v || typeof v !== "object") {
      return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
    }

    const vin = String(v.vin ?? "").replace(/\s/g, "").toUpperCase();
    if (vin.length !== 17) {
      return NextResponse.json({ ok: false, error: "vin_invalid" }, { status: 400 });
    }

    const plate = String(v.plate ?? "").trim();
    if (!plate) {
      return NextResponse.json({ ok: false, error: "plate_required" }, { status: 400 });
    }

    const snap = await cloudGetCrmStore();
    if (!snap?.doc) {
      return NextResponse.json({ ok: false, error: "cloud_empty" }, { status: 503 });
    }

    const db = snap.doc as Database;
    if(!currentClientIdentity(db,session.sub,session.phone))return NextResponse.json({ok:false,error:"unauthorized"},{status:401,headers:{"Cache-Control":"no-store"}});
    const userId = session.sub;

    const incoming: Vehicle = {
      ...v,
      id: v.id?.trim() || `v-${Date.now()}`,
      userId,
      vin,
      plate,
      mileage: Number(v.mileage) || 0,
      make: String(v.make ?? "").trim(),
      model: String(v.model ?? "").trim(),
      engine: String(v.engine ?? "").trim(),
      trim: String(v.trim ?? "").trim(),
      power: String(v.power ?? "").trim(),
      transmission: String(v.transmission ?? "").trim(),
    } as Vehicle;

    const idx = db.vehicles.findIndex((x) => x.id === incoming.id);
    if (idx >= 0) {
      if (db.vehicles[idx].userId !== userId) {
        return NextResponse.json({ ok: false, error: "forbidden" }, { status: 403 });
      }
      if(db.workOrders.some(o=>o.vehicleId===incoming.id)&&normalizePlateKey(db.vehicles[idx].plate??"")!==normalizePlateKey(incoming.plate))return NextResponse.json({ok:false,error:"vehicle_linked_to_order"},{status:409});
      db.vehicles[idx] = { ...db.vehicles[idx], ...incoming };
    } else {
      db.vehicles.push(incoming);
    }

    const put=await patchCrmIfUnchanged(db,snap.updatedAt);
    if(put!=="ok")return NextResponse.json({ok:false,error:put==="stale"?"conflict":"cloud_error"},{status:put==="stale"?409:502});
    return NextResponse.json({ ok: true, vehicleId: incoming.id });
  }

  if (action === "delete-vehicle") {
    const b = body as { action: "delete-vehicle"; vehicleId?: string };
    const vehicleId = String(b.vehicleId ?? "").trim();
    if (!vehicleId) {
      return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
    }

    const snap = await cloudGetCrmStore();
    if (!snap?.doc) {
      return NextResponse.json({ ok: false, error: "cloud_empty" }, { status: 503 });
    }

    const db = snap.doc as Database;
    if(!currentClientIdentity(db,session.sub,session.phone))return NextResponse.json({ok:false,error:"unauthorized"},{status:401,headers:{"Cache-Control":"no-store"}});
    const idx = db.vehicles.findIndex((v) => v.id === vehicleId && v.userId === session.sub);
    if (idx < 0) {
      return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
    }
    if(db.workOrders.some(o=>o.vehicleId===vehicleId))return NextResponse.json({ok:false,error:"vehicle_linked_to_order"},{status:409});
    db.vehicles.splice(idx, 1);
    const put=await patchCrmIfUnchanged(db,snap.updatedAt);
    if(put!=="ok")return NextResponse.json({ok:false,error:put==="stale"?"conflict":"cloud_error"},{status:put==="stale"?409:502});
    return NextResponse.json({ ok: true });
  }

  if (action === "sync-client-state") {
    const b = body as {
      action: "sync-client-state";
      referralCode?: string;
      notificationIdsRead?: string[];
      markAllRead?: boolean;
    };

    const snap = await cloudGetCrmStore();
    if (!snap?.doc) {
      return NextResponse.json({ ok: false, error: "cloud_empty" }, { status: 503 });
    }

    const db = snap.doc as Database;
    if(!currentClientIdentity(db,session.sub,session.phone))return NextResponse.json({ok:false,error:"unauthorized"},{status:401,headers:{"Cache-Control":"no-store"}});
    const user = db.users.find((u) => u.id === session.sub && u.role === "client");
    if (!user) {
      return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
    }

    if (b.referralCode?.trim() && !user.referralCode) {
      user.referralCode = b.referralCode.trim();
    }

    if (b.markAllRead) {
      for (const n of db.notifications ?? []) {
        if (n.userId === session.sub) n.read = true;
      }
    } else if (b.notificationIdsRead?.length) {
      const ids = new Set(b.notificationIdsRead);
      for (const n of db.notifications ?? []) {
        if (n.userId === session.sub && ids.has(n.id)) n.read = true;
      }
    }

    const put=await patchCrmIfUnchanged(db,snap.updatedAt);
    if(put!=="ok")return NextResponse.json({ok:false,error:put==="stale"?"conflict":"cloud_error"},{status:put==="stale"?409:502});
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
}
