import { isCrmDraftLockActive } from "@/lib/crm-draft-lock";
import { DB_CHANGED_EVENT, notifyCrmCloudPush } from "@/lib/db-events";
import { syncAppointmentsFromCloud } from "@/lib/cloud-appointments";
import { mergeCloudPullIntoLocal } from "@/lib/crm-db-merge";
import { withoutCrmCredentials, hasCrmCredentials } from "@/lib/crm-credential-view";
import {
  staffCrmFetch,
  staffCrmFetchFailureReason,
  type StaffCrmFetchFailure,
} from "@/lib/crm-staff-fetch";

let lastCrmSyncFailure: StaffCrmFetchFailure | null = null;

export function getLastCrmSyncFailure(): StaffCrmFetchFailure | null {
  return lastCrmSyncFailure;
}

function noteCrmSyncFailure(res: Response | null): void {
  lastCrmSyncFailure = staffCrmFetchFailureReason(res);
}

function clearCrmSyncFailure(): void {
  lastCrmSyncFailure = null;
}
import { loadDb, mergeStoredDb, saveDb, type Database } from "@/lib/store";

const TOKEN_KEY = "bess-jwt";
const SESSION_ROLE_KEY = "bess-session-role";
const CLOUD_SYNCED_AT_KEY = "bess-crm-cloud-synced-at";

export function getCloudSyncedAt(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(CLOUD_SYNCED_AT_KEY);
}

function scrubStoredCredentialCopies(): void {
  for(const key of ["bess-motors-db","bess-motors-db-backup","bess-motors-db-backup-prev"]){
    try{
      const raw=localStorage.getItem(key);
      if(!raw)continue;
      const db=JSON.parse(raw) as Database;
      if(Array.isArray(db.users)&&hasCrmCredentials(db))localStorage.setItem(key,JSON.stringify(withoutCrmCredentials(db)));
    }catch{/* Preserve an unreadable business backup. */}
  }
}

let pushTimer: ReturnType<typeof setTimeout> | null = null;
let pushChain: Promise<boolean> = Promise.resolve(true);

export type PushCrmOptions = {
  /** After delete — do not pull (old cloud would resurrect rows). */
  skipPull?: boolean;
  /** Explicit admin settings intent; never saved in browser storage. */
  staffManagement?: { baseVersion: string; passwordUpdates: {userId:string;password:string}[] };
};

function isStaffCloudWriter(): boolean {
  if (typeof window === "undefined") return false;
  const role = localStorage.getItem(SESSION_ROLE_KEY);
  return role === "admin" || role === "mechanic";
}

function isCrmCloudWriter(): boolean {
  return isStaffCloudWriter();
}

function dbForCloud(db: Database): Database {
  return { ...db, currentUserId: null };
}

export type PullCrmResult = "merged" | "unchanged" | "skipped" | "error";

/** Cancel debounced push so a delete is not overwritten by an older snapshot. */
export function cancelScheduledCrmCloudPush(): void {
  if (pushTimer) {
    clearTimeout(pushTimer);
    pushTimer = null;
  }
}

/** After delete — queue push without pull (prevents resurrecting rows). */
export async function pushCrmDelete(db: Database): Promise<boolean> {
  cancelScheduledCrmCloudPush();
  return pushCrmToCloud(db, { skipPull: true });
}

/** After add/edit — immediate serialized push (optional pull). */
export async function pushCrmSave(
  db?: Database,
  options?: PushCrmOptions
): Promise<boolean> {
  cancelScheduledCrmCloudPush();
  return pushCrmToCloud(db ?? loadDb(), { skipPull: true, ...options });
}

/** Persist locally then push; on failure reload cloud snapshot so UI matches server. */
export async function saveDbAndPushCrm(
  db: Database,
  options?: PushCrmOptions
): Promise<boolean> {
  saveDb(db, { skipCloudPush: true });
  const ok = await pushCrmSave(db, options);
  if (!ok) await revertCrmFromCloudAfterFailedPush();
  return ok;
}

/** After delete — persist, push without pull; revert local if push fails. */
export async function saveDbAndPushCrmDelete(db: Database): Promise<boolean> {
  saveDb(db, { skipCloudPush: true });
  const ok = await pushCrmDelete(db);
  if (!ok) await revertCrmFromCloudAfterFailedPush();
  return ok;
}

const PENDING_CLOUD_REVERT_KEY = "bess-crm-pending-cloud-revert";

function markPendingCloudRevert(): void {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(PENDING_CLOUD_REVERT_KEY, "1");
}

export async function flushPendingCloudRevert(): Promise<void> {
  if (typeof window === "undefined" || !isCrmCloudWriter()) return;
  if (!sessionStorage.getItem(PENDING_CLOUD_REVERT_KEY)) return;
  sessionStorage.removeItem(PENDING_CLOUD_REVERT_KEY);
  if (isCrmDraftLockActive()) return;
  await pullCrmFromCloud({ force: true });
  window.dispatchEvent(new CustomEvent(DB_CHANGED_EVENT));
}

async function revertCrmFromCloudAfterFailedPush(): Promise<void> {
  if (isCrmDraftLockActive()) {
    markPendingCloudRevert();
    return;
  }
  await pullCrmFromCloud({ force: true });
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(DB_CHANGED_EVENT));
  }
}

export async function pullCrmFromCloud(options?: { force?: boolean }): Promise<PullCrmResult> {
  if (typeof window === "undefined" || !isCrmCloudWriter()) return "skipped";
  if (isCrmDraftLockActive()) return "skipped";

  try {
    const res = await staffCrmFetch("/api/crm-db", { cache: "no-store" });
    if (!res || !res.ok) {
      noteCrmSyncFailure(res);
      const why = lastCrmSyncFailure;
      if (why) console.warn("[cloud] CRM pull failed:", why);
      return "error";
    }
    clearCrmSyncFailure();

    const data = (await res.json()) as {
      cloud?: boolean;
      db?: Database | null;
      updatedAt?: string | null;
      credentialPolicy?: string;
      error?: string;
    };
    if (data.cloud === false || data.error === "cloud_disabled") return "error";

    const local = loadDb();
    const lastSynced = localStorage.getItem(CLOUD_SYNCED_AT_KEY) ?? "";

    if (!data.db || !data.updatedAt) {
      await syncAppointmentsFromCloud();
      return "unchanged";
    }

    const serverManaged = data.credentialPolicy === "server-managed-v1";
    const remote = mergeStoredDb({
      ...(serverManaged ? withoutCrmCredentials(data.db) : data.db),
      currentUserId: local.currentUserId,
    });

    const localIds = new Set(local.workOrders.map((o) => o.id));
    const remoteIds = new Set(remote.workOrders.map((o) => o.id));
    const hasNewRemoteOrders = [...remoteIds].some((id) => !localIds.has(id));
    const localPartIds = new Set((local.monthlyParts ?? []).map((p) => p.id));
    const remotePartIds = new Set((remote.monthlyParts ?? []).map((p) => p.id));
    const partsChanged =
      [...remotePartIds].some((id) => !localPartIds.has(id)) ||
      [...localPartIds].some((id) => !remotePartIds.has(id));
    const localInvoicePartIds = new Set((local.monthlyInvoiceParts ?? []).map((p) => p.id));
    const remoteInvoicePartIds = new Set((remote.monthlyInvoiceParts ?? []).map((p) => p.id));
    const invoicePartsChanged =
      [...remoteInvoicePartIds].some((id) => !localInvoicePartIds.has(id)) ||
      [...localInvoicePartIds].some((id) => !remoteInvoicePartIds.has(id));
    const localConsIds = new Set((local.monthlyConsumables ?? []).map((p) => p.id));
    const remoteConsIds = new Set((remote.monthlyConsumables ?? []).map((p) => p.id));
    const consumablesChanged =
      [...remoteConsIds].some((id) => !localConsIds.has(id)) ||
      [...localConsIds].some((id) => !remoteConsIds.has(id));
    const timestampChanged = data.updatedAt !== lastSynced;

    if (
      !options?.force &&
      !timestampChanged &&
      !(serverManaged && hasCrmCredentials(local)) &&
      !hasNewRemoteOrders &&
      !partsChanged &&
      !invoicePartsChanged &&
      !consumablesChanged
    ) {
      if(serverManaged) scrubStoredCredentialCopies();
      await syncAppointmentsFromCloud();
      return "unchanged";
    }

    const merged = mergeCloudPullIntoLocal(local, remote, {
      lastCloudSyncedAt: lastSynced || undefined,
      remoteUpdatedAt: data.updatedAt,
    });
    if(serverManaged){
      const staffIds=new Set(remote.users.filter(u=>u.role!=="client").map(u=>u.id));
      merged.users=[...merged.users.filter(u=>u.role==="client"&&!staffIds.has(u.id)),...remote.users.filter(u=>u.role!=="client")];
      merged.mechanics=remote.mechanics;
    }
    saveDb(serverManaged?withoutCrmCredentials(merged):merged, { skipCloudPush: true });
    if(serverManaged) scrubStoredCredentialCopies();
    localStorage.setItem(CLOUD_SYNCED_AT_KEY, data.updatedAt);
    await syncAppointmentsFromCloud();
    window.dispatchEvent(new CustomEvent(DB_CHANGED_EVENT));
    return "merged";
  } catch {
    return "error";
  }
}

export async function pushCrmToCloud(
  db?: Database,
  options?: PushCrmOptions
): Promise<boolean> {
  if (typeof window === "undefined" || !isCrmCloudWriter()) return false;
  if (!localStorage.getItem(TOKEN_KEY)) return false;

  const payload = dbForCloud(db ?? loadDb());
  const lastCloudSyncedAt =
    typeof window !== "undefined"
      ? localStorage.getItem(CLOUD_SYNCED_AT_KEY) ?? undefined
      : undefined;

  const run = async (): Promise<boolean> => {
    try {
      const res = await staffCrmFetch("/api/crm-db", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ db: payload, lastCloudSyncedAt, ...(options?.staffManagement?{staffManagement:options.staffManagement}:{}) }),
      });
      if (!res || !res.ok) {
        noteCrmSyncFailure(res);
        console.warn(
          "[cloud] CRM push failed",
          res?.status ?? "network",
          res ? await res.text() : ""
        );
        notifyCrmCloudPush(false);
        return false;
      }
      const data = (await res.json()) as { ok?: boolean; updatedAt?: string; error?: string };
      const ok = data.ok === true;
      if (ok) clearCrmSyncFailure();
      if (data.updatedAt) {
        localStorage.setItem(CLOUD_SYNCED_AT_KEY, data.updatedAt);
      }
      notifyCrmCloudPush(ok, data.error);
      if (ok && !options?.skipPull && !isCrmDraftLockActive()) {
        await pullCrmFromCloud({ force: true });
      }
      return ok;
    } catch {
      notifyCrmCloudPush(false);
      return false;
    }
  };

  const result = pushChain.then(run);
  pushChain = result.catch(() => false);
  return result;
}

export function scheduleCrmCloudPush(_db?: Database): void {
  if (!isCrmCloudWriter() || isCrmDraftLockActive()) return;
  if (pushTimer) clearTimeout(pushTimer);
  pushTimer = setTimeout(() => {
    pushTimer = null;
    void pushCrmSave(loadDb());
  }, 800);
}

export async function fetchCloudConfigured(): Promise<boolean> {
  if (typeof window === "undefined") return false;
  try {
    const res = await fetch("/api/health", { cache: "no-store" });
    if (!res.ok) return false;
    const data = (await res.json()) as { cloud?: boolean };
    return data.cloud === true;
  } catch {
    return false;
  }
}

/** Upload local CRM if cloud is empty (first admin device) */
export async function pushCrmIfCloudEmpty(): Promise<void> {
  if (!isCrmCloudWriter()) return;

  try {
    const res = await staffCrmFetch("/api/crm-db", { cache: "no-store" });
    if (!res || !res.ok) return;
    const data = (await res.json()) as { db?: Database | null };
    if (data.db) return;
    await pushCrmSave(loadDb());
  } catch {
    /* ignore */
  }
}
