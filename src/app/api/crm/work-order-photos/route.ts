import { NextResponse } from "next/server";
import { verifyToken } from "@/lib/server/verify-session";
import { cloudGetCrmStore } from "@/lib/server/crm-cloud";
import {
  attachPrivateOrderPhoto, createPrivatePhotoStorage, findPhotoOrder, findReadablePrivatePhoto,
  isPhotoCategory, MAX_PRIVATE_PHOTO_BYTES, privatePhotoObjectPath, privatePhotoReadsEnabled, privatePhotoWritesEnabled, readBoundedBody,
} from "@/lib/server/work-order-private-photos";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;
const headers = { "cache-control": "private, no-store", "x-content-type-options": "nosniff" };
const fail = (error: string, status: number) => NextResponse.json({ ok: false, error }, { status, headers });
async function actor(req: Request) {
  const token=req.headers.get("authorization");
  return token?.startsWith("Bearer ") ? verifyToken(token.slice(7)) : null;
}
export async function GET(req: Request) {
  const session=await actor(req);
  if (!session) return fail("unauthorized",401);
  // Legacy client sessions authenticate with a plate, not an independently
  // verified secret. Keep private HTTP photo access staff-only until a stronger
  // enrollment and session mechanism is available.
  if (session.role === "client") return fail("forbidden",403);
  if (!privatePhotoReadsEnabled()) return fail("disabled",503);
  const query=new URL(req.url).searchParams;
  const orderId=query.get("orderId"), fileId=query.get("fileId");
  if (!orderId || !fileId || orderId.length>128 || fileId.length>100) return fail("not_found",404);
  const snap=await cloudGetCrmStore();
  if (!snap) return fail("cloud_unavailable",503);
  const file=findReadablePrivatePhoto(snap.doc,orderId,fileId,session);
  if (!file?.privatePhotoOwner) return fail("not_found",404);
  const bytes=await createPrivatePhotoStorage().get(privatePhotoObjectPath(orderId,file.privatePhotoOwner,fileId));
  if (!bytes) return fail("not_found",404);
  // Recheck the latest order/actor after storage IO. Never emit a public or signed URL.
  const live=await cloudGetCrmStore();
  const fresh=live && findReadablePrivatePhoto(live.doc,orderId,fileId,session);
  if (!fresh || fresh.privatePhotoOwner!==file.privatePhotoOwner) return fail("not_found",404);
  return new Response(new Uint8Array(bytes),{headers:{...headers,"content-type":"image/jpeg","cross-origin-resource-policy":"same-origin"}});
}
export async function POST(req: Request) {
  const session=await actor(req);
  if (!session) return fail("unauthorized",401);
  if (session.role==="client") return fail("forbidden",403);
  if (!privatePhotoWritesEnabled()) return fail("disabled",503);
  const query=new URL(req.url).searchParams;
  const orderId=query.get("orderId"), category=query.get("category"), uploadId=query.get("uploadId");
  if (!orderId || orderId.length>128 || !isPhotoCategory(category) || !uploadId || !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(uploadId))
    return fail("invalid",400);
  const snap=await cloudGetCrmStore();
  if (!snap) return fail("cloud_unavailable",503);
  if (!findPhotoOrder(snap.doc,orderId,session,true)) return fail("not_found",404);
  const size=Number(req.headers.get("content-length"));
  if (Number.isFinite(size) && size>MAX_PRIVATE_PHOTO_BYTES) return fail("too_large",413);
  const bytes=await readBoundedBody(req.body);
  if (!bytes) return fail("invalid_image",400);
  const result=await attachPrivateOrderPhoto({orderId,fileId:"private-photo-"+uploadId.toLowerCase(),category,bytes,select:db=>findPhotoOrder(db,orderId,session,true)});
  if (!result.ok) return fail(result.error, result.error==="no_order"?404:result.error==="conflict"?409:["cloud_unavailable","storage_unavailable"].includes(result.error)?503:400);
  return NextResponse.json(result,{headers});
}
