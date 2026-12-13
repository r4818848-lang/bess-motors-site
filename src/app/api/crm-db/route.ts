import { NextResponse } from "next/server";
import { verifyToken } from "@/lib/server/verify-session";
import type { Database } from "@/lib/store";
import { cloudGetCrmStore, commitCrmSnapshot, isSupabaseConfigured } from "@/lib/server/crm-cloud";
import { preserveVerifiedAcquisitionForStaff } from "@/lib/attribution-access";
import { preservePrivateOrderPhotos } from "@/lib/private-order-photo-metadata";
import { withoutCrmCredentials } from "@/lib/crm-credential-view";
import { parseStaffManagement, protectAdminCrmSnapshot, type StaffManagement } from "@/lib/server/crm-admin-authority";
import { activeCrmMechanic, protectMechanicCrmSnapshot, mechanicOrderIdentityIntact } from "@/lib/server/crm-mechanic-authority";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function bearerToken(req: Request): string | null {
  const h = req.headers.get("authorization");
  if (!h?.startsWith("Bearer ")) return null;
  return h.slice(7).trim() || null;
}

async function requireStaffSession(req: Request, write = false) {
  if (!isSupabaseConfigured()) {
    return { error: NextResponse.json({ error: "cloud_disabled" }, { status: 503 }) };
  }
  const token = bearerToken(req);
  if (!token) {
    return { error: NextResponse.json({ error: "unauthorized" }, { status: 401 }) };
  }
  const session = await verifyToken(token);
  if (!session) {
    return { error: NextResponse.json({ error: "unauthorized" }, { status: 401 }) };
  }
  if (write) {
    if (session.role !== "admin" && session.role !== "mechanic") {
      return { error: NextResponse.json({ error: "forbidden" }, { status: 403 }) };
    }
  } else if (session.role !== "admin" && session.role !== "mechanic") {
    return { error: NextResponse.json({ error: "forbidden" }, { status: 403 }) };
  }
  return { session };
}

/** Strip per-device session before cloud storage */
function docForCloud(db: Database): Database {
  return { ...db, currentUserId: null };
}

export async function GET(req: Request) {
  const auth = await requireStaffSession(req);
  if ("error" in auth && auth.error) return auth.error;

  const snapshot = await cloudGetCrmStore();
  if(auth.session.role==="mechanic"&&!activeCrmMechanic(snapshot?.doc,auth.session))return NextResponse.json({error:snapshot?"forbidden":"cloud_unavailable"},{status:snapshot?403:503,headers:{"Cache-Control":"no-store"}});
  if (!snapshot) {
    return NextResponse.json({ cloud: true, db: null, updatedAt: null });
  }
  return NextResponse.json({
    cloud: true,
    db: withoutCrmCredentials(snapshot.doc),
    updatedAt: snapshot.updatedAt,
    credentialPolicy: "server-managed-v1",
  },{headers:{"Cache-Control":"private, no-store"}});
}

export async function PUT(req: Request) {
  const auth = await requireStaffSession(req, true);
  if ("error" in auth && auth.error) return auth.error;

  let db: Database;
  let lastCloudSyncedAt: string | undefined;
  let management: StaffManagement | undefined;
  try {
    const body = (await req.json()) as Database | { db?: Database; lastCloudSyncedAt?: string; staffManagement?: unknown };
    if (body && typeof body === "object" && "db" in body && body.db) {
      db = body.db;
      if ("staffManagement" in body && body.staffManagement !== undefined) {
        if (auth.session.role !== "admin") return NextResponse.json({error:"forbidden"},{status:403});
        const parsed = parseStaffManagement(body.staffManagement);
        if (!parsed) return NextResponse.json({error:"invalid"},{status:400});
        management = parsed;
      }
      lastCloudSyncedAt =
        typeof body.lastCloudSyncedAt === "string" ? body.lastCloudSyncedAt : undefined;
    } else {
      db = body as Database;
    }
    if (!db || typeof db !== "object" || !Array.isArray(db.workOrders) || !Array.isArray(db.users) || !Array.isArray(db.vehicles) || !Array.isArray(db.mechanics) || !Array.isArray(db.appointments)) {
      return NextResponse.json({ error: "invalid" }, { status: 400 });
    }
  } catch {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  const before = await cloudGetCrmStore();
  if(auth.session.role==="mechanic"&&!activeCrmMechanic(before?.doc,auth.session))return NextResponse.json({error:before?"forbidden":"cloud_unavailable"},{status:before?403:503});
  const { mergeCloudDocuments, collectRemovedIds } = await import("@/lib/crm-db-merge");
  const { applyWorkOrderClosure } = await import("@/lib/work-order-lifecycle");
  const { applyWorkOrderCompletedAt } = await import("@/lib/work-order-dates");
  const trustedOrders = auth.session.role === "admin"
    ? db.workOrders
    : preserveVerifiedAcquisitionForStaff(db.workOrders, before?.doc?.workOrders ?? []);
  const incoming = docForCloud({
    ...db,
    workOrders: trustedOrders.map((o) =>
      applyWorkOrderCompletedAt(applyWorkOrderClosure(o))
    ),
  });
  let payload = before?.doc
    ? docForCloud(
        mergeCloudDocuments(before.doc, incoming, { lastCloudSyncedAt })
      )
    : incoming;
  if(auth.session.role==="mechanic"&&before){
    const protectedSnapshot=protectMechanicCrmSnapshot(before.doc,payload,auth.session);
    if(!protectedSnapshot.ok)return NextResponse.json({ok:false,error:protectedSnapshot.error},{status:protectedSnapshot.error==="invalid"?400:403});
    payload=protectedSnapshot.doc;
  }
  if(auth.session.role==="admin"){
    const protectedSnapshot=await protectAdminCrmSnapshot({before:before?.doc??null,incoming,merged:payload,currentVersion:before?.updatedAt??null,management});
    if(!protectedSnapshot.ok)return NextResponse.json({ok:false,error:protectedSnapshot.error},{status:protectedSnapshot.error==="invalid"?400:protectedSnapshot.error==="identity_change"?403:409});
    payload=protectedSnapshot.doc;
  }
  // The generic browser snapshot cannot create, replace or remove private storage references.
  payload.workOrders = preservePrivateOrderPhotos(payload.workOrders, before?.doc?.workOrders ?? []);
  const { runCrmAutomation } = await import("@/lib/crm-automation");
  runCrmAutomation(payload, before?.doc ?? null);
  if(auth.session.role==="mechanic"&&before&&!mechanicOrderIdentityIntact(before.doc,payload))return NextResponse.json({ok:false,error:"identity_change"},{status:403});
  if (before?.doc) {
    const { invalidAppointmentChange } = await import("@/lib/staff-calendar");
    const { workshopHours } = await import("@/lib/businessConfig");
    const lunch = {
      start: payload.settings?.lunchBreakStart || "13:00",
      end: payload.settings?.lunchBreakEnd || "14:00",
    };
    const scheduleError = invalidAppointmentChange(
      before.doc.appointments ?? [],
      payload.appointments ?? [],
      workshopHours(),
      lunch
    );
    if (scheduleError) {
      return NextResponse.json(
        { ok: false, error: scheduleError.error, id: scheduleError.id },
        { status: scheduleError.error === "mechanic_conflict" ? 409 : 400 }
      );
    }
  }
  const result = await commitCrmSnapshot(payload, before?.updatedAt ?? null);
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: result.error },
      { status: result.error === "conflict" ? 409 : 502 }
    );
  }

  if (before?.doc) {
    const { cloudDeleteAppointment, isCloudAppointmentsEnabled } = await import(
      "@/lib/server/appointments-cloud"
    );
    if (isCloudAppointmentsEnabled()) {
      const removedAptIds = collectRemovedIds(
        before.doc.appointments,
        payload.appointments
      );
      await Promise.all(removedAptIds.map((id) => cloudDeleteAppointment(id)));
    }
  }

  if (before?.doc) {
    const { notifyAfterCrmCloudSave } = await import("@/lib/server/crm-cloud-notify");
    void notifyAfterCrmCloudSave(before.doc, payload);
  }

  return NextResponse.json({ ok: true, updatedAt: result.updatedAt });
}
