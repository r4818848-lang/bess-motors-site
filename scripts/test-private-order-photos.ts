import assert from "node:assert/strict";
import { createCanvas } from "@napi-rs/canvas";
import type { Database, WorkOrder } from "../src/lib/store";
import { preservePrivateOrderPhotos } from "../src/lib/private-order-photo-metadata";
import {
  attachPrivateOrderPhoto, boundedRasterDimensions, createPrivatePhotoStorage, findPhotoOrder, findReadablePrivatePhoto,
  MAX_PRIVATE_PHOTO_BYTES, privatePhotoObjectPath, privatePhotoReadsEnabled, privatePhotoWritesEnabled, readBoundedBody,
} from "../src/lib/server/work-order-private-photos";
const env=(extra: Record<string,string>)=>extra as NodeJS.ProcessEnv;
const fixture=()=>({
  users:[{id:"client-a",role:"client"},{id:"client-b",role:"client"},{id:"mech-a",role:"mechanic",phone:"+48000000101"},{id:"mech-b",role:"mechanic",phone:"+48000000102"}],
  workOrders:[
    {id:"order-a",userId:"client-a",mechanicId:"mech-a",number:"A1",updatedAt:"2026-12-10T00:00:00Z",files:[]},
    {id:"order-b",userId:"client-b",mechanicId:"mech-b",number:"B1",updatedAt:"2026-12-10T00:00:00Z",files:[]},
  ],
} as unknown as Database);
async function main(){
  assert.equal(privatePhotoWritesEnabled(env({VERCEL_ENV:"preview",WORK_ORDER_PRIVATE_PHOTOS:"production"})),false);
  assert.equal(privatePhotoReadsEnabled(env({VERCEL_ENV:"preview",WORK_ORDER_PRIVATE_PHOTOS:"local"})),false);
  assert.equal(privatePhotoWritesEnabled(env({VERCEL_ENV:"production"})),false);
  assert.equal(privatePhotoWritesEnabled(env({VERCEL_ENV:"production",WORK_ORDER_PRIVATE_PHOTOS:"production"})),true);
  assert.equal(privatePhotoReadsEnabled(env({VERCEL_ENV:"production"})),true);
  const image=createCanvas(64,64);
  image.getContext("2d").fillRect(0,0,64,64);
  const bytes=new Uint8Array(image.toBuffer("image/png"));
  assert.equal(boundedRasterDimensions(bytes),true);
  const oversized=Buffer.from(bytes);oversized.writeUInt32BE(100000,16);
  assert.equal(boundedRasterDimensions(oversized),false);
  assert.equal(boundedRasterDimensions(Buffer.from("<svg xmlns='http://www.w3.org/2000/svg'/>")),false);
  const tooBig=new Response(new Uint8Array(MAX_PRIVATE_PHOTO_BYTES+1));
  assert.equal(await readBoundedBody(tooBig.body),null);
  const path=privatePhotoObjectPath("../order-a","client-a","file-123");
  assert.match(path,/^orders\/[a-f0-9]{64}\.jpg$/);
  assert.notEqual(path,privatePhotoObjectPath("../order-a","client-b","file-123"));
  let db=fixture();
  const admin={sub:"admin-1",role:"admin" as const};
  const ca={sub:"client-a",role:"client" as const};
  const cb={sub:"client-b",role:"client" as const};
  const ma={sub:"mech-a",role:"mechanic" as const,phone:"+48000000101"};
  const mb={sub:"mech-b",role:"mechanic" as const,phone:"+48000000102"};
  assert.equal(findPhotoOrder(db,"order-a",cb),null);
  assert.equal(findPhotoOrder(db,"order-a",ca,true),null);
  assert.equal(findPhotoOrder(db,"order-a",mb,true),null);
  assert.equal(findPhotoOrder(db,"order-a",ma,true)?.id,"order-a");
  assert.equal(findPhotoOrder(db,"order-a",{...ma,phone:undefined},true),null);
  assert.equal(findPhotoOrder(db,"order-a",{...ma,phone:mb.phone},true),null);
  const duplicateId=fixture();
  duplicateId.users.push({...duplicateId.users[2],role:"client"});
  assert.equal(findPhotoOrder(duplicateId,"order-a",ma,true),null);
  const duplicatePhone=fixture();
  duplicatePhone.users[3].phone=ma.phone;
  assert.equal(findPhotoOrder(duplicatePhone,"order-a",ma,true),null);
  let uploads=0,patches=0;
  const storage={
    put:async(p:string,body:Uint8Array)=>{uploads++;assert.match(p,/^orders\/[a-f0-9]{64}\.jpg$/);assert.equal(body[0],255);return true;},
    get:async()=>null,
  };
  const deps={
    load:async()=>({doc:structuredClone(db),updatedAt:"version"}),
    patch:async(next:Database,_expected:string)=>{patches++;db=next;return "ok" as const;},storage,
  };
  const input={orderId:"order-a",fileId:"private-photo-test",category:"document" as const,bytes,select:(d:Database)=>findPhotoOrder(d,"order-a",ma,true)};
  const result=await attachPrivateOrderPhoto(input,deps);
  assert.equal(result.ok,true);
  assert.equal(uploads,1);assert.equal(patches,1);
  const file=db.workOrders[0].files[0];
  assert.equal(file.privatePhotoOwner,"client-a");
  assert.equal(file.storageUrl,undefined);assert.equal(file.dataUrl,undefined);
  assert.equal(findReadablePrivatePhoto(db,"order-a",file.id,ca)?.id,file.id);
  assert.equal(findReadablePrivatePhoto(db,"order-a",file.id,cb),null);
  assert.equal(findReadablePrivatePhoto(db,"order-a",file.id,mb),null);
  assert.equal(findReadablePrivatePhoto(db,"order-b",file.id,ca),null);
  file.category="internal";
  assert.equal(findReadablePrivatePhoto(db,"order-a",file.id,ca),null);
  assert.ok(findReadablePrivatePhoto(db,"order-a",file.id,admin));
  file.category="document";
  assert.equal((await attachPrivateOrderPhoto(input,deps)).ok,true);
  assert.equal(uploads,1);assert.equal(patches,1);
  const forged={...db.workOrders[0],files:[{...file,privatePhotoOwner:"client-b",storageUrl:"https://example.invalid/fake"},{...file,id:"forged-id"}]} as WorkOrder;
  const merged=preservePrivateOrderPhotos([forged],db.workOrders);
  assert.equal(merged[0].files.length,1);assert.equal(merged[0].files[0].privatePhotoOwner,"client-a");assert.equal(merged[0].files[0].storageUrl,undefined);
  db.workOrders[0].userId="client-b";
  assert.equal(findReadablePrivatePhoto(db,"order-a",file.id,cb),null);
  assert.equal(findReadablePrivatePhoto(db,"order-a",file.id,ca),null);
  db=fixture();
  const changed=await attachPrivateOrderPhoto(input,{...deps,storage:{...storage,put:async()=>{db.workOrders[0].mechanicId="mech-b";return true;}}});
  assert.equal(changed.ok,false);assert.equal(db.workOrders[0].files.length,0);
  db=fixture();
  const changedPhone=await attachPrivateOrderPhoto(input,{...deps,storage:{...storage,put:async()=>{db.users[2].phone="+48000000103";return true;}}});
  assert.equal(changedPhone.ok,false);assert.equal(db.workOrders[0].files.length,0);
  db=fixture();
  db.users.push({...db.users[0],role:"mechanic"});
  assert.equal((await attachPrivateOrderPhoto(input,deps)).ok,false);
  assert.equal(db.workOrders[0].files.length,0);
  let objectRequests=0;
  const fakeFetch:typeof fetch=async (url,init)=>{
    assert.equal(init?.redirect,"manual");
    if (String(url).includes("/bucket/")) return Response.json({id:"work-order-private-photos",public:true});
    objectRequests++;return new Response(null,{status:200});
  };
  const config={url:"https://synthetic.supabase.co",key:"synthetic"};
  const bucket=createPrivatePhotoStorage(config,fakeFetch);
  assert.equal(await bucket.put(path,bytes),false);
  assert.equal(await bucket.get(path),null);
  assert.equal(objectRequests,0);
  console.log("Private photo: ownership, bounded raster/stream, private bucket, replay and protected CRM metadata OK");
}
main().catch(error=>{console.error(error);process.exitCode=1;});
