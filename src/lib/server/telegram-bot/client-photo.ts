import { downloadTelegramPhotoAsDataUrl, downloadTelegramFileBuffer } from "@/lib/server/telegram-api";
import { attachPrivateOrderPhoto, privatePhotoWritesEnabled } from "@/lib/server/work-order-private-photos";
import { loadCrmFromCloud, mutateCrm } from "./crm-actions";
import { resolvePhotoTarget, saveBoundClientTelegramPhoto, telegramPhotoAttachmentId } from "./photo-target";

export async function saveClientTelegramPhoto(params: {
  chatKey: string;
  fileId: string;
  orderId?: string;
}): Promise<{ ok: boolean; orderNumber?: string; error?: string }> {
  if (privatePhotoWritesEnabled()) {
    if (!params.chatKey || !params.fileId || params.fileId.length > 512) return { ok: false, error: "download_failed" };
    const db = await loadCrmFromCloud();
    const order = db && resolvePhotoTarget(db, params.chatKey, params.orderId);
    if (!order) return { ok: false, error: "no_order" };
    const orderId = order.id;
    const owner = order.userId;
    const id = telegramPhotoAttachmentId(orderId, params.fileId);
    if (order.files?.some(f => f.id === id)) return { ok: true, orderNumber: order.number };
    const file = await downloadTelegramFileBuffer(params.fileId);
    if (!file) return { ok: false, error: "download_failed" };
    const saved = await attachPrivateOrderPhoto({
      orderId, fileId: id, category: "document", bytes: file.buffer,
      select: live => {
        const selected = resolvePhotoTarget(live, params.chatKey, orderId);
        return selected && selected.userId === owner &&
          (params.orderId !== undefined || selected.status !== "delivered") ? selected : null;
      },
    });
    return saved.ok ? { ok: true, orderNumber: saved.orderNumber } : { ok: false, error: saved.error };
  }
  return saveBoundClientTelegramPhoto(params, {
    load: loadCrmFromCloud,
    download: downloadTelegramPhotoAsDataUrl,
    mutate: mutateCrm,
  });
}
