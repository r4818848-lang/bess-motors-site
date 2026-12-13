import type { Database, User } from "@/lib/store";
import { normalizePhone, normalizePlateKey } from "@/lib/server/normalize-phone";

type Actor={sub:string;role:"admin"|"mechanic"|"client";phone?:string};
export function activeCrmMechanic(db:Database|null|undefined, actor:Actor):boolean {
  if(actor.role!=="mechanic"||!db)return false;
  const matches=db.users.filter(u=>u.id===actor.sub&&u.role==="mechanic");
  return matches.length===1&&(!actor.phone||normalizePhone(matches[0].phone)===normalizePhone(actor.phone));
}
function withoutCredentials(user:User):User {
  const clean={...user};
  delete clean.password;
  delete clean.passwordHash;
  return clean;
}
/** Staff business records remain available; authentication secrets do not. */
export function mechanicCrmView(db:Database):Database {
  return {...db,users:db.users.map(withoutCredentials),passwordResets:[]};
}
function uniqueIds<T extends {id:string}>(rows:T[]):boolean {
  return Array.isArray(rows)&&rows.every(r=>r&&typeof r.id==="string"&&r.id.length>0&&r.id.length<=128)&&new Set(rows.map(r=>r.id)).size===rows.length;
}
const linkedFields=["telegramChatId","telegramUserId","telegramUsername","telegramLinkedAt","whatsappWaId","whatsappLinkedAt","whatsappProfileName","pushSubscription"] as const;
function preserveIdentity(next:User,old?:User):User {
  const user=withoutCredentials(old?{...next,id:old.id,role:old.role,createdAt:old.createdAt,phone:old.phone,email:old.email}:next);
  if(old?.password!==undefined)user.password=old.password;
  if(old?.passwordHash!==undefined)user.passwordHash=old.passwordHash;
  const result=user as unknown as Record<string,unknown>;
  const prior=old as unknown as Record<string,unknown>|undefined;
  for(const key of linkedFields){delete result[key];if(prior?.[key]!==undefined)result[key]=prior[key];}
  return user;
}
/** Apply after both snapshot merge and automation: existing protected order identity is immutable for a mechanic. */
export function mechanicOrderIdentityIntact(before:Database,after:Database):boolean {
  const orders=new Map(after.workOrders.map(o=>[o.id,o]));
  const vehicles=new Map(after.vehicles.map(v=>[v.id,v]));
  for(const old of before.workOrders){
    const next=orders.get(old.id);
    if(!next){if((old.files??[]).some(f=>f.privatePhotoOwner!==undefined))return false;continue;}
    if(next.userId!==old.userId||next.vehicleId!==old.vehicleId||next.mechanicId!==old.mechanicId)return false;
  }
  for(const old of before.vehicles){
    const next=vehicles.get(old.id);
    if(!next){
      if(before.workOrders.some(o=>o.vehicleId===old.id&&(o.files??[]).some(f=>f.privatePhotoOwner!==undefined)))return false;
      continue;
    }
    if(next.userId!==old.userId||normalizePlateKey(next.plate??"")!==normalizePlateKey(old.plate??""))return false;
  }
  return true;
}
type Result={ok:true;doc:Database}|{ok:false;error:"forbidden"|"invalid"|"identity_change"};
/** Ordinary mechanic saves can edit business fields, but never staff identities, login secrets or channel links. */
export function protectMechanicCrmSnapshot(before:Database,merged:Database,actor:Actor):Result {
  if(!activeCrmMechanic(before,actor))return {ok:false,error:"forbidden"};
  if(!uniqueIds(merged.users)||!uniqueIds(merged.workOrders)||!uniqueIds(merged.vehicles)||!merged.users.every(u=>typeof u.phone==="string"&&typeof u.name==="string"&&["admin","mechanic","client"].includes(u.role)))
    return {ok:false,error:"invalid"};
  if(!mechanicOrderIdentityIntact(before,merged))return {ok:false,error:"identity_change"};
  const doc=structuredClone(merged);
  const oldUsers=new Map(before.users.map(u=>[u.id,u]));
  const users:User[]=[];
  const seen=new Set<string>();
  for(const old of before.users.filter(u=>u.role!=="client")){
    users.push(structuredClone(old));seen.add(old.id);
  }
  for(const next of doc.users){
    const old=oldUsers.get(next.id);
    if(seen.has(next.id)||next.role!=="client"||old&&old.role!=="client")continue;
    if(old&&normalizePhone(next.phone)!==normalizePhone(old.phone))return {ok:false,error:"identity_change"};
    const phone=normalizePhone(next.phone);
    if(!old&&(!phone||before.users.some(u=>normalizePhone(u.phone)===phone)||users.some(u=>normalizePhone(u.phone)===phone)))
      return {ok:false,error:"identity_change"};
    // New clients can establish their existing plate-based login via the
    // normal client sign-in flow; a mechanic-supplied password is never trusted.
    users.push(preserveIdentity(next,old));seen.add(next.id);
  }
  for(const old of before.users)if(!seen.has(old.id)){users.push(structuredClone(old));seen.add(old.id);}
  doc.users=users;
  doc.mechanics=structuredClone(before.mechanics);
  doc.settings=structuredClone(before.settings);
  doc.passwordResets=structuredClone(before.passwordResets??[]);
  return {ok:true,doc};
}
