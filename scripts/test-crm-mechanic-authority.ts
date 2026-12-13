import assert from "node:assert/strict";
import type {Database} from "../src/lib/store";
import {activeCrmMechanic,mechanicCrmView,mechanicOrderIdentityIntact,protectMechanicCrmSnapshot} from "../src/lib/server/crm-mechanic-authority";
const actor={sub:"fixture-mech",role:"mechanic" as const,phone:"+48000000001"};
const db={
 users:[
  {id:"fixture-admin",role:"admin",name:"Owner",phone:"+48000000009",createdAt:"2026-01-01"},
  {id:"fixture-mech",role:"mechanic",name:"Mechanic A",phone:"+48000000001",createdAt:"2026-01-01",passwordHash:"fixture-hash"},
  {id:"other-mech",role:"mechanic",name:"Mechanic B",phone:"+48000000002",createdAt:"2026-01-01",password:"fixture-legacy"},
  {id:"fixture-client",role:"client",name:"Client",phone:"+48000000003",createdAt:"2026-01-01",passwordHash:"fixture-client-hash",telegramChatId:"trusted-chat"},
 ],
 workOrders:[{id:"fixture-order",number:"FIXTURE",userId:"fixture-client",vehicleId:"fixture-vehicle",mechanicId:"fixture-mech",files:[{id:"photo",type:"image",privatePhotoOwner:"fixture-client"}]}],
 vehicles:[{id:"fixture-vehicle",userId:"fixture-client",plate:"FIXTURE1"}],
 mechanics:[{id:"fixture-mech",name:"Mechanic A",laborPercent:50,partsPercent:0,bonusPerOrder:0}],
 settings:{defaultLaborPercent:50},passwordResets:[{id:"fixture-reset",phone:"+48000000003",codeHash:"fixture-reset"}],
} as unknown as Database;
const view=mechanicCrmView(db);
assert.equal(view.users.some(u=>u.password!==undefined||u.passwordHash!==undefined),false);
assert.deepEqual(view.passwordResets,[]);
assert.equal(db.users[1].passwordHash,"fixture-hash");
assert.equal(activeCrmMechanic(db,actor),true);
assert.equal(activeCrmMechanic(db,{...actor,sub:"removed"}),false);
assert.equal(activeCrmMechanic(db,{...actor,phone:"+48000000008"}),false);
const stale=structuredClone(view);
stale.users[1].role="admin";stale.users[1].passwordHash="forged";
stale.users=stale.users.filter(u=>u.id!=="other-mech");
stale.users.push({id:"forged-staff",role:"mechanic",name:"Fake",phone:"+48000000006",createdAt:"2026-01-01"});
stale.users.find(u=>u.id==="fixture-client")!.telegramChatId="forged-chat";
stale.users.find(u=>u.id==="fixture-client")!.passwordHash="forged-client-hash";
stale.settings.defaultLaborPercent=100;stale.mechanics=[];
stale.workOrders[0].clientNotes="normal repair note";
const result=protectMechanicCrmSnapshot(db,stale,actor);
assert.ok(result.ok);
assert.equal(result.doc.users.find(u=>u.id==="fixture-mech")?.role,"mechanic");
assert.equal(result.doc.users.find(u=>u.id==="fixture-mech")?.passwordHash,"fixture-hash");
assert.equal(result.doc.users.find(u=>u.id==="other-mech")?.password,"fixture-legacy");
assert.equal(result.doc.users.some(u=>u.id==="forged-staff"),false);
assert.equal(result.doc.users.find(u=>u.id==="fixture-client")?.telegramChatId,"trusted-chat");
assert.equal(result.doc.users.find(u=>u.id==="fixture-client")?.passwordHash,"fixture-client-hash");
assert.equal(result.doc.settings.defaultLaborPercent,50);
assert.deepEqual(result.doc.mechanics,db.mechanics);
assert.deepEqual(result.doc.passwordResets,db.passwordResets);
assert.equal(result.doc.workOrders[0].clientNotes,"normal repair note");
for(const field of ["userId","vehicleId","mechanicId"] as const){
 const changed=structuredClone(view);changed.workOrders[0][field]="forged";
 assert.deepEqual(protectMechanicCrmSnapshot(db,changed,actor),{ok:false,error:"identity_change"});
}
const deleted=structuredClone(view);deleted.workOrders=[];
assert.equal(mechanicOrderIdentityIntact(db,deleted),false);
const changedPlate=structuredClone(view);changedPlate.vehicles[0].plate="CHANGED";
assert.deepEqual(protectMechanicCrmSnapshot(db,changedPlate,actor),{ok:false,error:"identity_change"});
const changedPhone=structuredClone(view);changedPhone.users[3].phone="+48000000008";
assert.deepEqual(protectMechanicCrmSnapshot(db,changedPhone,actor),{ok:false,error:"identity_change"});
const newClient=structuredClone(view);
newClient.users.push({id:"new-client",role:"client",name:"New client",phone:"+48000000007",createdAt:"2026-01-01",passwordHash:"forged-hash",telegramChatId:"forged-link"});
const created=protectMechanicCrmSnapshot(db,newClient,actor);
assert.ok(created.ok);assert.equal(created.doc.users.find(u=>u.id==="new-client")?.passwordHash,undefined);assert.equal(created.doc.users.find(u=>u.id==="new-client")?.telegramChatId,undefined);
console.log("CRM mechanic authority: credential redaction, deleted staff, protected identity and legitimate notes passed");
