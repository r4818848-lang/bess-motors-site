import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { Database } from "../src/lib/store";
import { hashPassword } from "../src/lib/crypto";
import { authenticateRecordedClient, recordedClientOrder, currentClientIdentity } from "../src/lib/server/recorded-client-identity";

async function main(){
  const db={
    users:[
      {id:"client-a",role:"client",phone:"+48000000001",name:"Synthetic A",createdAt:"2026-01-01",passwordHash:await hashPassword("FIXTUREA")},
      {id:"client-b",role:"client",phone:"+48000000002",name:"Synthetic B",createdAt:"2026-01-01"},
      {id:"client-c",role:"client",phone:"+48000000003",name:"Synthetic C",createdAt:"2026-01-01"},
      {id:"staff",role:"mechanic",phone:"+48000000004",name:"Synthetic staff",createdAt:"2026-01-01"},
    ],
    vehicles:[
      {id:"vehicle-a",userId:"client-a",plate:"FIXTUREA"},
      {id:"vehicle-b",userId:"client-b",plate:"FIXTUREB"},
      {id:"vehicle-c",userId:"client-c",plate:"—"},
    ],
    workOrders:[
      {id:"order-a",userId:"client-a",vehicleId:"vehicle-a",createdAt:"2026-01-01",confirmationStatus:"awaiting_confirmation"},
      {id:"order-b",userId:"client-b",vehicleId:"vehicle-b",createdAt:"2026-01-01",confirmationStatus:"awaiting_confirmation"},
      {id:"order-c",userId:"client-c",vehicleId:"vehicle-c",createdAt:"2026-01-01",confirmationStatus:"awaiting_confirmation"},
    ],
    appointments:[{id:"booking",clientPhone:"+48000000003",source:"website"}],
  } as unknown as Database;
  const before=structuredClone(db);
  const a=await authenticateRecordedClient(db,"+48000000001","fixture-a");
  assert.equal(a?.id,"client-a");
  assert.equal(await authenticateRecordedClient(db,"+48000000001","FIXTUREB"),null);
  const b=await authenticateRecordedClient(db,"+48000000002","FIXTUREB");
  assert.equal(b?.id,"client-b");
  assert.equal(await authenticateRecordedClient(db,"+48000000002","FIXTUREA"),null);
  assert.equal(await authenticateRecordedClient(db,"+48000000003","ARBITRARY"),null);
  assert.equal(await authenticateRecordedClient(db,"+48000000009","ARBITRARY"),null);
  assert.equal(await authenticateRecordedClient(db,"+48000000004","FIXTUREA"),null);
  assert.equal(await authenticateRecordedClient(db,{},"FIXTUREA"),null);
  assert.equal(await authenticateRecordedClient(db,"+48000000001","X".repeat(41)),null);
  assert.ok(a&&b);
  assert.equal(recordedClientOrder(db,a,"order-a")?.id,"order-a");
  assert.equal(recordedClientOrder(db,a)?.id,"order-a");
  assert.equal(recordedClientOrder(db,b,"order-a"),null);
  assert.equal(recordedClientOrder(db,a,"nonexistent"),null);
  assert.equal(recordedClientOrder(db,a,""),null);
  assert.equal(currentClientIdentity(db,"client-a","+48000000001")?.id,"client-a");
  assert.equal(currentClientIdentity(db,"client-a","+48000000002"),null);
  assert.equal(currentClientIdentity(db,"client-a"),null);
  assert.equal(currentClientIdentity(db,"staff","+48000000004"),null);
  assert.deepEqual(db,before,"authentication and order selection must never mutate CRM data");

  const duplicates=structuredClone(db);
  duplicates.users.push({...duplicates.users[0],id:"duplicate"});
  assert.equal(await authenticateRecordedClient(duplicates,"+48000000001","FIXTUREA"),null);
  assert.equal(currentClientIdentity(duplicates,"client-a","+48000000001"),null);
  const wrongOwner=structuredClone(db);
  wrongOwner.vehicles[0].userId="client-b";
  assert.equal(recordedClientOrder(wrongOwner,a,"order-a"),null);
  const duplicatePlate=structuredClone(db);
  duplicatePlate.vehicles.push({...duplicatePlate.vehicles[1],id:"other-vehicle",userId:"client-a"});
  assert.equal(await authenticateRecordedClient(duplicatePlate,"+48000000002","FIXTUREB"),null);
  const badHash=structuredClone(db);
  badHash.users[0].passwordHash="pbkdf2:malformed";
  assert.equal(await authenticateRecordedClient(badHash,"+48000000001","FIXTUREA"),null);
  const changedCredential=structuredClone(db);
  changedCredential.users[0].passwordHash=await hashPassword("NEWSECRET");
  assert.equal(await authenticateRecordedClient(changedCredential,"+48000000001","FIXTUREA"),null);
  assert.equal((await authenticateRecordedClient(changedCredential,"+48000000001","NEWSECRET"))?.id,"client-a");
  for(const path of ["src/lib/server/client-portal-cloud.ts","src/lib/server/sign-order-cloud.ts","src/lib/server/client-login-cloud.ts"]){
    const source=readFileSync(path,"utf8");
    assert.doesNotMatch(source,/ensureClientForSign/);
    assert.match(source,/authenticateRecordedClient/);
  }
  console.log("Recorded client identity: unique existing account, stored credential or recorded plate, no public order claiming, no CRM mutation and current JWT identity passed");
}
main().catch(e=>{console.error(e);process.exitCode=1;});
