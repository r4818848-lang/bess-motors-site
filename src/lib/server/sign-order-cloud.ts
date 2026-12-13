import type { OrderSignature,User,Vehicle,WorkOrder } from "@/lib/store";
import { cloudGetCrmStore,patchCrmIfUnchanged } from "@/lib/server/crm-cloud";
import { isSupabaseConfigured } from "@/lib/server/supabase-config";
import { cloudClientPortalAccess,type ClientPortalSlice } from "@/lib/server/client-portal-cloud";
import { authenticateRecordedClient,recordedClientOrder } from "@/lib/server/recorded-client-identity";
import { sliceForClient } from "@/lib/client-sign";

export type SignOrderPayload={order:WorkOrder;client:User;vehicle:Vehicle|null;portal:ClientPortalSlice};

export async function cloudAccessSignOrder(phone:string,plate:string,orderId?:string):Promise<SignOrderPayload|null>{
  const result=await cloudClientPortalAccess(phone,plate,orderId);
  if(!result)return null;
  const vehicle=result.slice.vehicles.find(v=>v.id===result.order.vehicleId)??null;
  return {order:result.order,client:result.slice.user,vehicle,portal:result.slice};
}

/** @deprecated Use cloudAccessSignOrder */
export async function cloudVerifySignOrder(orderId:string,phone:string,plate?:string):Promise<SignOrderPayload|null>{
  if(!plate?.trim())return null;
  return cloudAccessSignOrder(phone,plate,orderId);
}

export async function cloudSubmitWorkOrderSignature(orderId:string,phone:string,plate:string,signature:OrderSignature,clientSignature:string):Promise<{ok:true;order:WorkOrder}|{ok:false;error:string}>{
  if(!isSupabaseConfigured())return {ok:false,error:"cloud_disabled"};
  const snap=await cloudGetCrmStore();
  if(!snap)return {ok:false,error:"cloud_read_failed"};
  const user=await authenticateRecordedClient(snap.doc,phone,plate);
  const prior=user&&recordedClientOrder(snap.doc,user,orderId);
  if(!user||!prior)return {ok:false,error:"client_verify_failed"};
  // No overwriting an accepted signature via replay. Never mutate the order's
  // owner or its vehicle from values supplied by the signing browser.
  if(prior.confirmationStatus==="confirmed"||prior.signature||prior.clientSignature||prior.documentStatus==="signed")
    return {ok:false,error:"already_signed"};
  const db=structuredClone(snap.doc);
  const wo=db.workOrders.find(o=>o.id===prior.id)!;
  wo.confirmationStatus="confirmed";
  wo.signature={...signature,signedAt:new Date().toISOString()};
  wo.clientSignature=clientSignature;
  wo.updatedAt=new Date().toISOString();
  wo.documentStatus=wo.status==="delivered"?"delivered":wo.status==="ready"?"completed":"signed";
  const visible=sliceForClient(db,user.id)?.workOrders.find(o=>o.id===wo.id);
  if(!visible)return {ok:false,error:"client_verify_failed"};
  const result=await patchCrmIfUnchanged(db,snap.updatedAt);
  if(result!=="ok")return {ok:false,error:result==="stale"?"conflict":"cloud_save_failed"};
  const {notifyAfterCrmCloudSave}=await import("@/lib/server/crm-cloud-notify");
  void notifyAfterCrmCloudSave(snap.doc,db).catch(()=>{});
  return {ok:true,order:visible};
}
