import type { Database, User, WorkOrder } from "@/lib/store";
import { verifyPassword } from "@/lib/crypto";
import { normalizePhone, normalizePlateKey } from "@/lib/server/normalize-phone";
import { createHash, timingSafeEqual } from "node:crypto";

type ClientIdentityDb = Pick<Database,"users"|"vehicles"|"workOrders">;

function sameSecret(a:string,b:string):boolean {
  return timingSafeEqual(createHash("sha256").update(a).digest(),createHash("sha256").update(b).digest());
}

/**
 * Authenticate only an existing, unambiguous client identity.
 * An appointment with a matching phone is NOT proof of a credential.
 * This is a containment measure for the legacy plate-based login, not MFA.
 * No accounts, vehicles, passwords or order assignments are modified here.
 */
export async function authenticateRecordedClient(db:ClientIdentityDb,phone:unknown,plate:unknown):Promise<User|null>{
  if(typeof phone!=="string"||typeof plate!=="string"||phone.length>40||plate.length>40)return null;
  const normalized=normalizePhone(phone),key=normalizePlateKey(plate);
  if(!normalized||key.length<2)return null;
  const matches=db.users.filter(u=>u.role==="client"&&normalizePhone(u.phone)===normalized);
  if(matches.length!==1)return null;
  const user=matches[0];
  if(db.users.filter(u=>u.id===user.id).length!==1)return null;
  if(user.passwordHash!==undefined&&user.passwordHash!==""){
    // Reject malformed stored hashes; never fall back to a known plate when
    // an existing credential fails verification.
    if(typeof user.passwordHash!=="string"||!/^pbkdf2:[A-Za-z0-9+/]{22}==:[A-Za-z0-9+/]{43}=$/.test(user.passwordHash))return null;
    try{return await verifyPassword(key,user.passwordHash)?user:null;}catch{return null;}
  }
  if(user.password!==undefined&&user.password!==""){
    if(typeof user.password!=="string"||user.password.length>256)return null;
    return sameSecret(key,normalizePlateKey(user.password))||sameSecret(plate,user.password)?user:null;
  }
  // Existing CRM-created clients without a password can use only a
  // registration already recorded for their account, never an arbitrary one.
  const plates=db.vehicles.filter(v=>typeof v.plate==="string"&&normalizePlateKey(v.plate)===key);
  return plates.length===1&&plates[0].userId===user.id&&key!=="—"?user:null;
}

/** Select an order without ever claiming/reassigning an order or vehicle. */
export function recordedClientOrder(db:ClientIdentityDb,user:User,orderId?:string):WorkOrder|null{
  const owner=db.users.filter(u=>u.id===user.id&&u.role==="client");
  if(owner.length!==1||db.users.filter(u=>u.id===user.id).length!==1)return null;
  const orders=db.workOrders.filter(o=>o.userId===user.id);
  let order:WorkOrder|undefined;
  if(orderId!==undefined){
    if(typeof orderId!=="string"||!orderId||orderId.length>128)return null;
    const matches=db.workOrders.filter(o=>o.id===orderId);
    if(matches.length!==1||matches[0].userId!==user.id)return null;
    order=matches[0];
  }else{
    order=orders.filter(o=>o.confirmationStatus!=="confirmed"&&o.documentStatus!=="signed")
      .sort((a,b)=>b.createdAt.localeCompare(a.createdAt))[0];
    if(!order||db.workOrders.filter(o=>o.id===order!.id).length!==1)return null;
  }
  const vehicles=db.vehicles.filter(v=>v.id===order.vehicleId);
  return vehicles.length===1&&vehicles[0].userId===user.id?order:null;
}

/** Existing client JWTs must still refer to the current recorded identity. */
export function currentClientIdentity(db:ClientIdentityDb,sub:string,phone?:string):User|null{
  const matches=db.users.filter(u=>u.id===sub);
  if(matches.length!==1||matches[0].role!=="client"||!phone)return null;
  const normalized=normalizePhone(phone);
  if(!normalized||normalizePhone(matches[0].phone)!==normalized)return null;
  if(db.users.filter(u=>u.role==="client"&&normalizePhone(u.phone)===normalized).length!==1)return null;
  return matches[0];
}
