import { downloadTelegramPhotoAsDataUrl } from "@/lib/server/telegram-api";
import { loadCrmFromCloud, mutateCrm } from "./crm-actions";
import { saveBoundClientTelegramPhoto } from "./photo-target";

export async function saveClientTelegramPhoto(params: {
  chatKey: string;
  fileId: string;
  orderId?: string;
}): Promise<{ ok: boolean; orderNumber?: string; error?: string }> {
  return saveBoundClientTelegramPhoto(params, {
    load: loadCrmFromCloud,
    download: downloadTelegramPhotoAsDataUrl,
    mutate: mutateCrm,
  });
}
