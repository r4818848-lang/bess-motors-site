import type { Database, User, MechanicProfile } from "@/lib/store";
import { hashPassword, verifyPassword } from "@/lib/crypto";
import { withoutUserCredentials } from "@/lib/crm-credential-view";
import { normalizePhone, normalizePlateKey } from "@/lib/server/normalize-phone";

export type StaffManagement = {
  baseVersion: string;
  passwordUpdates: { userId: string; password: string }[];
};

export function parseStaffManagement(raw: unknown): StaffManagement | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  if (Object.keys(r).some(k => k !== "baseVersion" && k !== "passwordUpdates") ||
      typeof r.baseVersion !== "string" || !r.baseVersion || r.baseVersion.length > 128 ||
      !Array.isArray(r.passwordUpdates) || r.passwordUpdates.length > 100) return null;
  const seen = new Set<string>();
  const updates: StaffManagement["passwordUpdates"] = [];
  for (const rawUpdate of r.passwordUpdates) {
    if (!rawUpdate || typeof rawUpdate !== "object" || Array.isArray(rawUpdate)) return null;
    const u = rawUpdate as Record<string, unknown>;
    if (Object.keys(u).some(k => k !== "userId" && k !== "password") ||
        typeof u.userId !== "string" || !u.userId || u.userId.length > 128 || seen.has(u.userId) ||
        typeof u.password !== "string" || u.password !== u.password.trim() || u.password.length < 12 || u.password.length > 128) return null;
    seen.add(u.userId);
    updates.push({ userId: u.userId, password: u.password });
  }
  return { baseVersion: r.baseVersion, passwordUpdates: updates };
}
function uniqueIds<T extends { id: string }>(rows: T[]): boolean {
  return Array.isArray(rows) && rows.every(r => r && typeof r.id === "string" && r.id.length > 0 && r.id.length <= 128) &&
    new Set(rows.map(r => r.id)).size === rows.length;
}
const isUser = (u: User) => u && typeof u.phone === "string" && typeof u.name === "string" && ["admin", "mechanic", "client"].includes(u.role);
const linkedFields = ["telegramChatId","telegramUserId","telegramUsername","telegramLinkedAt","whatsappWaId","whatsappLinkedAt","whatsappProfileName","pushSubscription"] as const;
function retainClientIdentity(next: User, old?: User): User {
  const clean = withoutUserCredentials(old ? { ...next, id: old.id, role: old.role, createdAt: old.createdAt } : next);
  if (old?.password !== undefined) clean.password = old.password;
  if (old?.passwordHash !== undefined) clean.passwordHash = old.passwordHash;
  const result = clean as unknown as Record<string, unknown>;
  const prior = old as unknown as Record<string, unknown> | undefined;
  for (const key of linkedFields) { delete result[key]; if (prior?.[key] !== undefined) result[key] = prior[key]; }
  return clean;
}
function validProfile(p: MechanicProfile): boolean {
  return typeof p.name === "string" && Boolean(p.name.trim()) && p.name.length <= 200 &&
    [p.laborPercent, p.partsPercent].every(v => Number.isFinite(v) && v >= 0 && v <= 100) &&
    Number.isFinite(p.bonusPerOrder) && p.bonusPerOrder >= 0;
}
type Result = { ok: true; doc: Database } | { ok: false; error: "invalid" | "staff_conflict" | "identity_change" | "private_photo_retention" };

/** A generic administrator snapshot is not a password reset or staff-directory command. */
export async function protectAdminCrmSnapshot(args: {
  before: Database | null; incoming: Database; merged: Database; currentVersion: string | null; management?: StaffManagement;
}): Promise<Result> {
  const { before, incoming, merged, currentVersion, management } = args;
  if (management && (!before || management.baseVersion !== currentVersion)) return { ok: false, error: "staff_conflict" };
  for (const d of [incoming, merged]) {
    if (!uniqueIds(d.users) || !d.users.every(isUser) || !uniqueIds(d.mechanics) || !uniqueIds(d.workOrders) || !uniqueIds(d.vehicles))
      return { ok: false, error: "invalid" };
  }
  const remaining = new Set(merged.workOrders.map(o => o.id));
  if (before?.workOrders.some(o => !remaining.has(o.id) && (o.files ?? []).some(f => f.privatePhotoOwner !== undefined)))
    return { ok: false, error: "private_photo_retention" };
  const oldUsers = before?.users ?? [];
  const byId = new Map(oldUsers.map(u => [u.id, u]));
  const doc = structuredClone(merged);
  // Preserve all server staff on routine saves, including stale backups.
  const staff = before ? oldUsers.filter(u => u.role !== "client").map(u => ({ ...u })) :
    merged.users.filter(u => u.role !== "client").map(withoutUserCredentials);
  const clients: User[] = [];
  let credentialChecks = 0;
  for (const candidate of merged.users) {
    const old = byId.get(candidate.id);
    if (candidate.role !== "client" || old && old.role !== "client" || staff.some(u => u.id === candidate.id)) continue;
    const clean = retainClientIdentity(candidate, old);
    const phone = normalizePhone(clean.phone);
    if ((!old || phone !== normalizePhone(old.phone)) &&
        (!phone || oldUsers.some(u => u.id !== clean.id && normalizePhone(u.phone) === phone) ||
         [...staff, ...clients].some(u => normalizePhone(u.phone) === phone))) return { ok: false, error: "identity_change" };
    // Existing client creation submits a plate-derived PBKDF2 hash. Accept
    // neither arbitrary hashes nor passwords from the browser. Confirm it
    // against a bounded set of registered plates, then generate our own.
    if (!clean.password && !clean.passwordHash && typeof candidate.passwordHash === "string" &&
        /^pbkdf2:[A-Za-z0-9+/]{22}==:[A-Za-z0-9+/]{43}=$/.test(candidate.passwordHash)) {
      const plates = [...new Set(merged.vehicles.filter(v => v.userId === candidate.id)
        .map(v => normalizePlateKey(v.plate ?? "")).filter(v => /^[A-Z0-9]{2,20}$/.test(v)))].slice(0, 5);
      for (const plate of plates) {
        if (++credentialChecks > 40) return { ok: false, error: "invalid" };
        if (await verifyPassword(plate, candidate.passwordHash)) {
          clean.passwordHash = await hashPassword(plate);
          break;
        }
      }
    }
    clients.push(clean);
  }
  doc.users = [...staff, ...clients];
  doc.passwordResets = structuredClone(before?.passwordResets ?? []);
  if (before) doc.mechanics = structuredClone(before.mechanics);
  if (!management) return { ok: true, doc };

  const desired = incoming.mechanics;
  if (!desired.length || desired.length > 100 || !desired.every(validProfile)) return { ok: false, error: "invalid" };
  const passwords = new Map(management.passwordUpdates.map(u => [u.userId, u.password]));
  if ([...passwords.keys()].some(id => !desired.some(m => m.id === id))) return { ok: false, error: "invalid" };
  const directory: User[] = [];
  for (const profile of desired) {
    const next = incoming.users.find(u => u.id === profile.id);
    const old = byId.get(profile.id);
    const password = passwords.get(profile.id);
    if (!next || next.role !== "mechanic" || old && old.role !== "mechanic" || !old && !password)
      return { ok: false, error: "invalid" };
    const phone = normalizePhone(next.phone);
    const changed = !old || phone !== normalizePhone(old.phone);
    if (!phone || changed && (!/^\+?[0-9]{9,15}$/.test(phone) || /^\+?0+$/.test(phone))) return { ok: false, error: "invalid" };
    if (changed && [...oldUsers.filter(u => u.id !== profile.id), ...clients, ...directory].some(u => normalizePhone(u.phone) === phone))
      return { ok: false, error: "identity_change" };
    const user: User = old ? { ...old, name: profile.name.trim(), phone } :
      { id: next.id, name: profile.name.trim(), phone, role: "mechanic", createdAt: new Date().toISOString() };
    if (password) { user.passwordHash = await hashPassword(password); delete user.password; }
    directory.push(user);
  }
  doc.users = [...staff.filter(u => u.role !== "mechanic"), ...directory, ...clients];
  doc.mechanics = structuredClone(desired);
  return { ok: true, doc };
}
