import type { User } from "@/lib/store";
import { getJwtSecretBytes } from "@/lib/server/jwt-secret";
import { getSupabaseConfig } from "@/lib/server/supabase-config";
import { normalizePhone } from "@/lib/server/normalize-phone";

type StaffRole = "admin" | "mechanic";
type StaffIdentity = { sub:string; role:StaffRole; phone:string };
type AdminCredentials = { phone:string; password:string };

function unquote(s:string):string {
  const v=s.trim();
  return ((v.startsWith('"')&&v.endsWith('"'))||(v.startsWith("'")&&v.endsWith("'")))?v.slice(1,-1).trim():v;
}

export function configuredAdminCredentials():AdminCredentials|null {
  const phone=unquote(process.env.ADMIN_PHONE??"");
  const password=unquote(process.env.ADMIN_PASSWORD??"");
  return phone&&normalizePhone(phone)&&password?{phone,password}:null;
}

export function staffBindingRequired():boolean {
  return process.env.VERCEL_ENV==="production"||process.env.VERCEL_ENV==="preview"||getSupabaseConfig()!==null;
}

async function credentialMac(values:readonly string[]):Promise<string> {
  const key=await crypto.subtle.importKey("raw",new Uint8Array(getJwtSecretBytes()),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  const bytes=new TextEncoder().encode(JSON.stringify(["bess-staff-credential-binding-v1",...values]));
  const tag=new Uint8Array(await crypto.subtle.sign("HMAC",key,bytes));
  return Array.from(tag,b=>b.toString(16).padStart(2,"0")).join("");
}

export async function adminStaffBinding(admin:AdminCredentials):Promise<string> {
  return credentialMac(["admin","admin-1",normalizePhone(admin.phone),"environment",admin.password]);
}

export async function mechanicStaffBinding(user:User):Promise<string|null> {
  if(user.role!=="mechanic"||typeof user.id!=="string"||!user.id||typeof user.phone!=="string"||!normalizePhone(user.phone))return null;
  const hash=typeof user.passwordHash==="string"&&user.passwordHash;
  const legacy=typeof user.password==="string"&&user.password;
  const credential=hash||legacy;
  if(!credential)return null;
  return credentialMac(["mechanic",user.id,normalizePhone(user.phone),user.createdAt??"",hash?"hash":"legacy",credential]);
}

/** Read the current user directory without loading vehicle, order or photo data. */
async function liveMechanic(identity:StaffIdentity):Promise<User|null> {
  const cfg=getSupabaseConfig();
  if(!cfg)return null;
  const query=new URLSearchParams({id:"eq.main",select:"users:doc->users"});
  const response=await fetch(cfg.url+"/rest/v1/crm_store?"+query.toString(),{
    headers:{apikey:cfg.key,Authorization:"Bearer "+cfg.key},
    cache:"no-store",redirect:"error",signal:AbortSignal.timeout(8000),
  });
  if(!response.ok)return null;
  const rows:unknown=await response.json();
  if(!Array.isArray(rows)||rows.length!==1||!Array.isArray(rows[0]?.users))return null;
  const users=rows[0].users as User[];
  const byId=users.filter(u=>u&&u.id===identity.sub);
  if(byId.length!==1||byId[0].role!=="mechanic"||typeof byId[0].phone!=="string")return null;
  const phone=normalizePhone(identity.phone);
  if(!phone||normalizePhone(byId[0].phone)!==phone)return null;
  const matching=users.filter(u=>u?.role==="mechanic"&&typeof u.phone==="string"&&normalizePhone(u.phone)===phone);
  return matching.length===1?byId[0]:null;
}

export async function verifyLiveStaffBinding(identity:StaffIdentity,tag:unknown):Promise<boolean> {
  if(typeof window!=="undefined"||typeof tag!=="string"||! /^[0-9a-f]{64}$/.test(tag))return false;
  try {
    let expected:string|null;
    if(identity.role==="admin"){
      const admin=configuredAdminCredentials();
      if(identity.sub!=="admin-1"||!admin||normalizePhone(identity.phone)!==normalizePhone(admin.phone))return false;
      expected=await adminStaffBinding(admin);
    }else{
      const current=await liveMechanic(identity);
      expected=current?await mechanicStaffBinding(current):null;
    }
    if(!expected)return false;
    let different=0;
    for(let i=0;i<64;i++)different|=expected.charCodeAt(i)^tag.charCodeAt(i);
    return different===0;
  }catch{return false;}
}
