import { createHash } from "node:crypto";
import type { AttachedFile, Database, FileCategory, WorkOrder } from "@/lib/store";
import { getSupabaseConfig } from "@/lib/server/supabase-config";
import { cloudGetCrmStore, patchCrmIfUnchanged, type CrmCloudSnapshot } from "@/lib/server/crm-cloud";
import { prepareCaseImage } from "@/lib/seo-growth/image-safety";
import { normalizePhone } from "@/lib/server/normalize-phone";

export const PRIVATE_PHOTO_BUCKET = "work-order-private-photos";
export const MAX_PRIVATE_PHOTO_BYTES = 4 * 1024 * 1024;
type Actor = { sub: string; role: "admin" | "mechanic" | "client"; phone?: string };
function uniqueUser(db: Database, id: string, role: Actor["role"]) {
  const users = db.users.filter(u => u.id === id);
  return users.length === 1 && users[0].role === role ? users[0] : null;
}
function currentPhotoMechanic(db: Database, actor: Actor): boolean {
  const user = uniqueUser(db, actor.sub, "mechanic");
  if (!user || typeof user.phone !== "string" || typeof actor.phone !== "string") return false;
  const phone = normalizePhone(actor.phone);
  if (!phone || normalizePhone(user.phone) !== phone) return false;
  return db.users.filter(u => u.role === "mechanic" && typeof u.phone === "string" && normalizePhone(u.phone) === phone).length === 1;
}
type Select = (db: Database) => WorkOrder | null;
const categories: readonly FileCategory[] = ["before", "after", "repair", "invoice", "warranty", "document", "internal"];
export const isPhotoCategory = (v: unknown): v is FileCategory => categories.includes(v as FileCategory);
export function privatePhotoWritesEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  if (env.VERCEL_ENV === "preview") return false;
  return env.VERCEL_ENV === "production" ? env.WORK_ORDER_PRIVATE_PHOTOS === "production" :
    env.NODE_ENV !== "production" && env.WORK_ORDER_PRIVATE_PHOTOS === "local";
}
export function privatePhotoReadsEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.VERCEL_ENV === "production" || privatePhotoWritesEnabled(env);
}
export function privatePhotoObjectPath(orderId: string, owner: string, fileId: string): string {
  return "orders/" + createHash("sha256").update(JSON.stringify([orderId, owner, fileId])).digest("hex") + ".jpg";
}
export function findPhotoOrder(db: Database, orderId: string, actor: Actor, write = false): WorkOrder | null {
  const matches = db.workOrders.filter(o => o.id === orderId);
  if (matches.length !== 1) return null;
  const order = matches[0];
  if (actor.role === "admin") return order;
  if (actor.role === "mechanic") return currentPhotoMechanic(db, actor) && order.mechanicId === actor.sub ? order : null;
  return !write && uniqueUser(db, actor.sub, "client") && order.userId === actor.sub ? order : null;
}
export function findReadablePrivatePhoto(db: Database, orderId: string, fileId: string, actor: Actor): AttachedFile | null {
  const order = findPhotoOrder(db, orderId, actor);
  const matches = order?.files?.filter(f => f.id === fileId && f.type === "image" && typeof f.privatePhotoOwner === "string" && f.privatePhotoOwner.length > 0) ?? [];
  if (matches.length !== 1) return null;
  const file = matches[0];
  if (actor.role === "client" && (file.category === "internal" || file.privatePhotoOwner !== actor.sub)) return null;
  return file;
}
export async function readBoundedBody(body: ReadableStream<Uint8Array> | null, limit = MAX_PRIVATE_PHOTO_BYTES): Promise<Uint8Array | null> {
  if (!body) return null;
  const reader = body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) { await reader.cancel().catch(() => {}); return null; }
      chunks.push(value);
    }
    if (!size) return null;
    const result = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) { result.set(chunk, offset); offset += chunk.byteLength; }
    return result;
  } catch { return null; }
  finally { reader.releaseLock(); }
}
/** Check dimensions before decoding; JPEG, PNG and WebP only. */
export function boundedRasterDimensions(bytes: Uint8Array): boolean {
  if (bytes.length < 24 || bytes.length > MAX_PRIVATE_PHOTO_BYTES) return false;
  const b = Buffer.from(bytes);
  const good = (w: number, h: number) => w >= 32 && h >= 32 && w <= 8000 && h <= 8000 && w * h <= 16_000_000;
  if (b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) {
    return b.toString("ascii",12,16) === "IHDR" && b.readUInt32BE(8) === 13 && good(b.readUInt32BE(16),b.readUInt32BE(20));
  }
  if (b[0] === 255 && b[1] === 216) {
    for (let i=2;i+4<b.length;) {
      if (b[i] !== 255) return false;
      const marker=b[i+1];
      if (marker === 255) { i++; continue; }
      if (marker===0xda || marker===0xd9) return false;
      if (marker===1 || (marker>=0xd0 && marker<=0xd7)) { i+=2; continue; }
      const n=b.readUInt16BE(i+2);
      if (n<2 || i+2+n>b.length) return false;
      if ([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(marker)) {
        return n>=8 && good(b.readUInt16BE(i+7),b.readUInt16BE(i+5));
      }
      i+=2+n;
    }
    return false;
  }
  if (b.toString("ascii",0,4)==="RIFF" && b.toString("ascii",8,12)==="WEBP") {
    const kind=b.toString("ascii",12,16);
    if (kind==="VP8X" && b.length>=30) return good(1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)) && (b[20]&2)===0;
    if (kind==="VP8L" && b.length>=25 && b[20]===0x2f) {
      const bits=b.readUInt32LE(21);
      return good(1+(bits&0x3fff),1+((bits>>>14)&0x3fff));
    }
    if (kind==="VP8 " && b.length>=30 && b[23]===0x9d && b[24]===1 && b[25]===0x2a)
      return good(b.readUInt16LE(26)&0x3fff,b.readUInt16LE(28)&0x3fff);
  }
  return false;
}
type Storage = { put: (path: string, bytes: Uint8Array) => Promise<boolean>; get: (path: string) => Promise<Uint8Array | null> };
export function createPrivatePhotoStorage(config = getSupabaseConfig(), fetchImpl: typeof fetch = fetch): Storage {
  const safePath = (path: string) => /^orders\/[a-f0-9]{64}\.jpg$/.test(path);
  const request = async (path: string, init?: RequestInit): Promise<Response | null> => {
    if (!config) return null;
    const headers = new Headers(init?.headers);
    headers.set("apikey", config.key);
    headers.set("Authorization", "Bearer " + config.key);
    try { return await fetchImpl(config.url + "/storage/v1/" + path, { ...init, headers, redirect: "manual", cache: "no-store", signal: AbortSignal.timeout(10_000) }); }
    catch { return null; }
  };
  const isPrivate = async () => {
    const bucket = await request("bucket/" + PRIVATE_PHOTO_BUCKET);
    const data = bucket?.ok ? await bucket.json().catch(() => null) : null;
    return data?.id === PRIVATE_PHOTO_BUCKET && data.public === false;
  };
  const read = async (path: string) => {
    // Use the documented authenticated download endpoint, not the public object route.
    const res = await request("object/authenticated/" + PRIVATE_PHOTO_BUCKET + "/" + path);
    if (!res?.ok || res.headers.get("content-type")?.split(";")[0] !== "image/jpeg") return null;
    const bytes = await readBoundedBody(res.body);
    return bytes && bytes[0]===255 && bytes[1]===216 && bytes[2]===255 ? bytes : null;
  };
  return {
    async get(path) {
      return safePath(path) && await isPrivate() ? read(path) : null;
    },
    async put(path, bytes) {
      if (!safePath(path) || !bytes.length || bytes.length > MAX_PRIVATE_PHOTO_BYTES || !await isPrivate()) return false;
      const res = await request("object/" + PRIVATE_PHOTO_BUCKET + "/" + path, {
        method: "POST", headers: { "Content-Type": "image/jpeg", "x-upsert": "false" }, body: Buffer.from(bytes),
      });
      if (res?.ok) return true;
      if (res?.status === 400 || res?.status === 409) {
        const old = await read(path);
        return Boolean(old && Buffer.from(old).equals(Buffer.from(bytes)));
      }
      return false;
    },
  };
}

type AttachInput = { orderId: string; fileId: string; category: FileCategory; bytes: Uint8Array; select: Select };
type AttachResult = { ok: true; file: AttachedFile; orderNumber: string } | { ok: false; error: string };
type Deps = { load: () => Promise<CrmCloudSnapshot | null>; patch: typeof patchCrmIfUnchanged; storage: Storage };
export async function attachPrivateOrderPhoto(input: AttachInput, deps: Deps = {
  load: cloudGetCrmStore, patch: patchCrmIfUnchanged, storage: createPrivatePhotoStorage(),
}): Promise<AttachResult> {
  if (!input.orderId || input.orderId.length > 128 || !/^[A-Za-z0-9-]{8,100}$/.test(input.fileId) || !isPhotoCategory(input.category))
    return { ok: false, error: "invalid" };
  const snap = await deps.load();
  const selected = snap && input.select(snap.doc);
  if (!selected || selected.id !== input.orderId || !selected.userId || (!snap || !uniqueUser(snap.doc, selected.userId, "client")))
    return { ok: false, error: "no_order" };
  const owner = selected.userId;
  const existing = (selected.files ?? []).find(f => f.id === input.fileId);
  if (existing) return existing.privatePhotoOwner===owner && existing.category===input.category && existing.type==="image" ?
    { ok: true, file: existing, orderNumber: selected.number } : { ok: false, error: "conflict" };
  if ((selected.files ?? []).filter(f=>f.privatePhotoOwner!==undefined).length >= 100) return { ok: false, error: "photo_limit" };
  if (!boundedRasterDimensions(input.bytes)) return { ok: false, error: "invalid_image" };
  const image = await prepareCaseImage(input.bytes);
  if (!image.ok) return { ok: false, error: image.reason };
  const path = privatePhotoObjectPath(selected.id, owner, input.fileId);
  if (!await deps.storage.put(path, image.image.bytes)) return { ok: false, error: "storage_unavailable" };
  for (let attempt=0;attempt<4;attempt++) {
    const current=await deps.load();
    if (!current) return { ok: false, error: "cloud_unavailable" };
    const doc=structuredClone(current.doc);
    const order=input.select(doc);
    if (!order || order.id!==input.orderId || order.userId!==owner || !uniqueUser(doc, owner, "client"))
      return { ok: false, error: "no_order" };
    order.files=order.files ?? [];
    const previous=order.files.find(f=>f.id===input.fileId);
    if (previous) return previous.privatePhotoOwner===owner && previous.category===input.category && previous.type==="image" ?
      { ok: true, file: previous, orderNumber: order.number } : { ok: false, error: "conflict" };
    if (order.files.filter(f=>f.privatePhotoOwner!==undefined).length>=100) return { ok: false, error: "photo_limit" };
    const stamp=Date.parse(order.updatedAt);
    const now=new Date(Math.max(Date.now(), Number.isFinite(stamp)?stamp+1:0)).toISOString();
    const file: AttachedFile={id:input.fileId,name:"Photo "+now.slice(0,10),type:"image",category:input.category,privatePhotoOwner:owner,uploadedAt:now};
    order.files.push(file);
    order.updatedAt=now;
    // Photo-only CAS; deliberately does not run CRM automation or send notifications.
    const result=await deps.patch(doc,current.updatedAt);
    if(result==="ok") return {ok:true,file,orderNumber:order.number};
    if(result!=="stale") return {ok:false,error:"cloud_unavailable"};
  }
  return {ok:false,error:"conflict"};
}
