import { createHash } from "node:crypto";
import type { Database } from "../../store";

type PhotoDb = Pick<Database, "users" | "workOrders">;
type PhotoParams = { chatKey: string; fileId: string; orderId?: string };
type PhotoResult = { ok: boolean; orderNumber?: string; error?: string };
type PhotoDeps = {
  load: () => Promise<PhotoDb | null>;
  download: (fileId: string) => Promise<string | null>;
  mutate: (fn: (db: Database) => string | false) => Promise<{ ok: boolean; result?: string; error?: string }>;
};

export function resolvePhotoTarget(db: PhotoDb, chatKey: string, orderId?: string) {
  const users = db.users.filter(u => u.role === "client" && u.telegramChatId === chatKey);
  if (users.length !== 1) return null;
  const userId = users[0].id;
  if (db.users.filter(u => u.id === userId).length !== 1) return null;
  const orders = db.workOrders.filter(o => o.userId === userId);
  if (orderId !== undefined) {
    // An explicit missing/foreign order must never silently select another order.
    const matches = db.workOrders.filter(o => o.id === orderId);
    return matches.length === 1 && matches[0].userId === userId ? matches[0] : null;
  }
  const selected = orders.filter(o => o.status !== "delivered")
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
  return selected && db.workOrders.filter(o => o.id === selected.id).length === 1 ? selected : null;
}

const MAX_PHOTO_BYTES = 4_500_000;

/** A bounded raster-only attachment envelope, not a complete image decoder. */
export function validTelegramPhotoDataUrl(value: unknown): value is string {
  if (typeof value !== "string" || value.length > Math.ceil(MAX_PHOTO_BYTES / 3) * 4 + 32) return false;
  const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if (!match) return false;
  const [, mime, encoded] = match;
  const bytes = Buffer.from(encoded, "base64");
  if (!bytes.length || bytes.length > MAX_PHOTO_BYTES || bytes.toString("base64") !== encoded) return false;
  if (mime === "image/jpeg") return bytes.length >= 4 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
  if (mime === "image/png") return bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  return bytes.length >= 12 && bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP";
}

export function telegramPhotoAttachmentId(orderId: string, fileId: string) {
  return `tg-photo-${createHash("sha256").update(JSON.stringify([orderId, fileId])).digest("hex")}`;
}

export async function saveBoundClientTelegramPhoto(params: PhotoParams, deps: PhotoDeps): Promise<PhotoResult> {
  if (!params.chatKey || !params.fileId || params.fileId.length > 512) return { ok: false, error: "download_failed" };
  const snapshot = await deps.load();
  const selected = snapshot && resolvePhotoTarget(snapshot, params.chatKey, params.orderId);
  if (!selected) return { ok: false, error: "no_order" };
  const orderId = selected.id;
  const userId = selected.userId;
  const id = telegramPhotoAttachmentId(orderId, params.fileId);
  if (selected.files?.some(f => f.id === id)) return { ok: true, orderNumber: selected.number };
  const dataUrl = await deps.download(params.fileId);
  if (!validTelegramPhotoDataUrl(dataUrl)) return { ok: false, error: "download_failed" };
  const now = new Date().toISOString();
  const result = await deps.mutate(db => {
    // Keep the selected owner/order pinned across download and every CAS retry.
    const order = resolvePhotoTarget(db, params.chatKey, orderId);
    if (!order || order.userId !== userId || (params.orderId === undefined && order.status === "delivered")) return false;
    order.files = order.files ?? [];
    if (order.files.some(f => f.id === id)) return order.number;
    order.files.push({ id, name: `Telegram ${now.slice(0, 10)}`, type: "image", category: "document", dataUrl, uploadedAt: now });
    order.updatedAt = now;
    return order.number;
  });
  return result.ok && typeof result.result === "string"
    ? { ok: true, orderNumber: result.result }
    : { ok: false, error: result.error ?? "no_order" };
}
