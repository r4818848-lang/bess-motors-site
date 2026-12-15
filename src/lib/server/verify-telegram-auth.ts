import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cleanEnvValue } from "@/lib/server/supabase-config";

export type TelegramWidgetUser = {
  id: number;
  first_name?: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
  auth_date: number;
  hash: string;
};

const fields=["id","first_name","last_name","username","photo_url","auth_date"] as const;

/** Verify only the widget's signed identity fields. Never trust a browser-supplied phone or plate. */
export function verifyTelegramWidgetAuth(input:unknown,nowSec=Math.floor(Date.now()/1000)):input is TelegramWidgetUser {
  const token=cleanEnvValue(process.env.TELEGRAM_BOT_TOKEN);
  if(!token||!input||typeof input!=="object"||Array.isArray(input))return false;
  const u=input as Record<string,unknown>;
  if(Object.keys(u).some(k=>k!=="hash"&&!fields.includes(k as typeof fields[number])))return false;
  if(typeof u.id!=="number"||!Number.isSafeInteger(u.id)||u.id<=0||
     typeof u.auth_date!=="number"||!Number.isSafeInteger(u.auth_date)||
     typeof u.hash!=="string"||! /^[0-9a-f]{64}$/.test(u.hash))return false;
  for(const key of ["first_name","last_name","username","photo_url"]){
    if(u[key]!==undefined&&(typeof u[key]!=="string"||u[key].length>2048||/[\r\n]/.test(u[key])))return false;
  }
  const age=nowSec-u.auth_date;
  if(age < -30||age>300)return false;
  const check=fields.filter(k=>u[k]!==undefined).sort().map(k=>k+"="+u[k]).join("\n");
  const expected=createHmac("sha256",createHash("sha256").update(token).digest()).update(check).digest();
  return timingSafeEqual(expected,Buffer.from(u.hash,"hex"));
}
