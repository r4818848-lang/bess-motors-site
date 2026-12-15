import assert from "node:assert/strict";
import { createHash, createHmac } from "node:crypto";
import { readFileSync } from "node:fs";
import { verifyTelegramWidgetAuth } from "../src/lib/server/verify-telegram-auth";

const previous = process.env.TELEGRAM_BOT_TOKEN;
const fixtureToken = "synthetic-widget-auth-test-token";
try {
  process.env.TELEGRAM_BOT_TOKEN = fixtureToken;
  const now = 1760000000;
  const sign = (fields: Record<string, string | number>) => ({
    ...fields,
    hash: createHmac("sha256", createHash("sha256").update(fixtureToken).digest())
      .update(Object.keys(fields).sort().map(key => key + "=" + fields[key]).join("\n")).digest("hex"),
  });
  const signed = sign({id: 123456, first_name: "Synthetic", auth_date: now});
  assert.equal(verifyTelegramWidgetAuth(signed,now),true);
  assert.equal(verifyTelegramWidgetAuth({...signed,id:999999},now),false);
  assert.equal(verifyTelegramWidgetAuth({...signed,phone:"+48000000000"},now),false);
  assert.equal(verifyTelegramWidgetAuth({...signed,plate:"FIXTURE"},now),false);
  assert.equal(verifyTelegramWidgetAuth(sign({id:123456,auth_date:now,phone:"fixture"}),now),false);
  assert.equal(verifyTelegramWidgetAuth(signed,now+301),false);
  assert.equal(verifyTelegramWidgetAuth(signed,now-31),false);
  assert.equal(verifyTelegramWidgetAuth(sign({id:123456,auth_date:now,first_name:"A\nB"}),now),false);
  assert.equal(verifyTelegramWidgetAuth(sign({id:0,auth_date:now}),now),false);
  assert.equal(verifyTelegramWidgetAuth(sign({id:123456,auth_date:"1760000000"}),now),false);
  assert.equal(verifyTelegramWidgetAuth({...signed,hash:"x".repeat(64)},now),false);
  assert.equal(verifyTelegramWidgetAuth(null,now),false);
  const route=readFileSync("src/app/api/auth/telegram/route.ts","utf8");
  assert.doesNotMatch(route,/ensureClientForSign|cloudPutCrmStore/);
  assert.match(route,/matches\.length!==1/);
  const photo=readFileSync("src/app/api/crm/work-order-photos/route.ts","utf8");
  assert.match(photo,/if \(session\.role === "client"\) return fail\("forbidden",403\)/);
  console.log("Telegram widget identity: signed fields, freshness, tampering, no automatic account linking and staff-only private photo gate passed");
} finally {
  if(previous===undefined)delete process.env.TELEGRAM_BOT_TOKEN;
  else process.env.TELEGRAM_BOT_TOKEN=previous;
}
