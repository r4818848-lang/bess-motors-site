import { sliceForClient } from "@/lib/client-sign";
import { cloudGetCrmStore } from "@/lib/server/crm-cloud";
import { isSupabaseConfigured } from "@/lib/server/supabase-config";
import { issueClientToken } from "@/lib/server/issue-client-token";
import { authenticateRecordedClient } from "@/lib/server/recorded-client-identity";
import type { ClientPortalSlice } from "@/lib/client-sign";
import type { User } from "@/lib/store";

export type CloudClientLoginResult = { token:string; portal:ClientPortalSlice; user:User };

/** Login is read-only. A booking is not a credential and cannot claim an account. */
export async function cloudClientCabinetLogin(phone:string,plate:string):Promise<CloudClientLoginResult|null>{
  if(!isSupabaseConfigured())return null;
  const snap=await cloudGetCrmStore();
  if(!snap?.doc)return null;
  const user=await authenticateRecordedClient(snap.doc,phone,plate);
  if(!user)return null;
  const portal=sliceForClient(snap.doc,user.id);
  if(!portal)return null;
  const token=await issueClientToken(user.id,user.phone);
  return {token,portal,user:portal.user};
}
