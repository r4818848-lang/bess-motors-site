import assert from "node:assert/strict";
import type { Database } from "../src/lib/store";
import { resolvePhotoTarget, saveBoundClientTelegramPhoto, telegramPhotoAttachmentId, validTelegramPhotoDataUrl } from "../src/lib/server/telegram-bot/photo-target";

const jpeg = "data:image/jpeg;base64,/9j/2Q==";
function fixture() {
  return {
    users: [{ id: "client-a", role: "client", telegramChatId: "chat-a" }, { id: "client-b", role: "client", telegramChatId: "chat-b" }],
    workOrders: [
      { id: "old-a", userId: "client-a", status: "repair", number: "A1", updatedAt: "2026-12-10", files: [] },
      { id: "new-a", userId: "client-a", status: "repair", number: "A2", updatedAt: "2026-12-11", files: [] },
      { id: "other-b", userId: "client-b", status: "repair", number: "B1", updatedAt: "2026-12-12", files: [] },
    ],
  } as unknown as Database;
}
async function main() {
  let db = fixture();
  assert.equal(resolvePhotoTarget(db, "chat-a", "other-b"), null);
  assert.equal(resolvePhotoTarget(db, "chat-a", "missing"), null);
  assert.equal(resolvePhotoTarget(db, "chat-a", ""), null);
  assert.equal(resolvePhotoTarget(db, "chat-a")?.id, "new-a");
  assert.equal(resolvePhotoTarget(db, "chat-a", "old-a")?.id, "old-a");
  assert.equal(resolvePhotoTarget(db, "unknown"), null);
  assert.equal(validTelegramPhotoDataUrl(jpeg), true);
  assert.equal(validTelegramPhotoDataUrl("data:image/svg+xml;base64,PHN2Zz4="), false);
  assert.equal(validTelegramPhotoDataUrl("data:image/png;base64,/9j/2Q=="), false);
  assert.equal(validTelegramPhotoDataUrl("data:image/jpeg;base64,/9j/2Q"), false);
  assert.equal(validTelegramPhotoDataUrl("data:image/jpeg;base64," + "A".repeat(6_000_100)), false);
  let downloads = 0;
  let writes = 0;
  const deps = {
    load: async () => structuredClone(db),
    download: async () => { downloads++; return jpeg; },
    mutate: async (fn: (db: Database) => string | false) => {
      writes++;
      const result = fn(db);
      return result === false ? { ok: false, error: "not_found" } : { ok: true, result };
    },
  };
  const params = { chatKey: "chat-a", fileId: "photo-a" };
  assert.equal((await saveBoundClientTelegramPhoto({ ...params, orderId: "other-b" }, deps)).ok, false);
  assert.equal(downloads, 0);
  assert.equal(writes, 0);
  assert.equal((await saveBoundClientTelegramPhoto({ ...params, orderId: "old-a" }, deps)).orderNumber, "A1");
  assert.equal(db.workOrders[0].files.length, 1);
  assert.equal(db.workOrders[0].files[0].id, telegramPhotoAttachmentId("old-a", "photo-a"));
  assert.equal((await saveBoundClientTelegramPhoto({ ...params, orderId: "old-a" }, deps)).ok, true);
  assert.equal(downloads, 1);
  assert.equal(db.workOrders[0].files.length, 1);
  db = fixture();
  const switched = await saveBoundClientTelegramPhoto(params, { ...deps, download: async () => {
    db.workOrders[1].userId = "client-b";
    return jpeg;
  } });
  assert.equal(switched.ok, false);
  assert.equal(db.workOrders.every(o => o.files.length === 0), true);
  db = fixture();
  const closed = await saveBoundClientTelegramPhoto(params, { ...deps, download: async () => {
    db.workOrders[1].status = "delivered";
    return jpeg;
  } });
  assert.equal(closed.ok, false);
  assert.equal(db.workOrders.every(o => o.files.length === 0), true);
  db = fixture();
  db.users[1].telegramChatId = "chat-a";
  assert.equal(resolvePhotoTarget(db, "chat-a"), null);
  db = fixture();
  db.workOrders[2].id = "new-a";
  assert.equal(resolvePhotoTarget(db, "chat-a", "new-a"), null);
  assert.equal(resolvePhotoTarget(db, "chat-a"), null);
  db = fixture();
  db.users.push({...db.users[0],role:"mechanic",telegramChatId:undefined});
  assert.equal(resolvePhotoTarget(db, "chat-a", "old-a"), null);
  console.log("Telegram photo target / ownership / replay / envelope tests passed");
}
main().catch(error => { console.error(error); process.exitCode = 1; });
