import { hashPassword } from "@/lib/crypto";
import { sliceForClient, type ClientPortalSlice } from "@/lib/client-sign";
import { normalizePlateKey } from "@/lib/server/normalize-phone";
import type { WorkOrder } from "@/lib/store";
import { cloudGetCrmStore, patchCrmIfUnchanged } from "@/lib/server/crm-cloud";
import { isSupabaseConfigured } from "@/lib/server/supabase-config";
import { authenticateRecordedClient, recordedClientOrder, currentClientIdentity } from "@/lib/server/recorded-client-identity";

export type { ClientPortalSlice };

export async function cloudClientPortalAccess(phone:string,plate:string,orderId?:string):Promise<{slice:ClientPortalSlice;order:WorkOrder}|null>{
  if(!isSupabaseConfigured())return null;
  const snap=await cloudGetCrmStore();
  if(!snap)return null;
  const user=await authenticateRecordedClient(snap.doc,phone,plate);
  if(!user)return null;
  const order=recordedClientOrder(snap.doc,user,orderId);
  if(!order)return null;
  const slice=sliceForClient(snap.doc,user.id);
  const visibleOrder=slice?.workOrders.find(o=>o.id===order.id);
  return slice&&visibleOrder?{slice,order:visibleOrder}:null;
}

export async function cloudGetClientPortal(userId:string,phone?:string):Promise<ClientPortalSlice|null>{
  if(!isSupabaseConfigured())return null;
  const snap=await cloudGetCrmStore();
  if(!snap||!currentClientIdentity(snap.doc,userId,phone))return null;
  return sliceForClient(snap.doc,userId);
}

export async function cloudChangeClientPassword(userId:string,currentPlate:string,newPlate:string,phone?:string):Promise<"ok"|"invalid_current"|"invalid_new"|"cloud_error">{
  if(!isSupabaseConfigured())return "cloud_error";
  if(typeof newPlate!=="string"||newPlate.length>40)return "invalid_new";
  const newKey=normalizePlateKey(newPlate);
  if(newKey.length<2)return "invalid_new";
  const snap=await cloudGetCrmStore();
  if(!snap)return "cloud_error";
  const user=currentClientIdentity(snap.doc,userId,phone);
  if(!user||!phone)return "invalid_current";
  const authenticated=await authenticateRecordedClient(snap.doc,phone,currentPlate);
  if(authenticated?.id!==userId)return "invalid_current";
  const db=structuredClone(snap.doc);
  const target=db.users.find(u=>u.id===userId)!;
  target.passwordHash=await hashPassword(newKey);
  delete target.password;
  const put=await patchCrmIfUnchanged(db,snap.updatedAt);
  return put==="ok"?"ok":"cloud_error";
}
