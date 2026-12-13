import assert from "node:assert/strict";
import type { Database } from "../src/lib/store";
import { hashPassword, verifyPassword } from "../src/lib/crypto";
import { withoutCrmCredentials, hasCrmCredentials } from "../src/lib/crm-credential-view";
import { parseStaffManagement, protectAdminCrmSnapshot } from "../src/lib/server/crm-admin-authority";
const fixture=()=>({
 users:[
  {id:"admin",role:"admin",name:"Owner",phone:"+48000000009",createdAt:"2026-01-01"},
  {id:"mech",role:"mechanic",name:"Mechanic A",phone:"+48000000001",createdAt:"2026-01-01",password:"synthetic-existing"},
  {id:"client",role:"client",name:"Client",phone:"+48000000003",createdAt:"2026-01-01",passwordHash:"synthetic-hash",telegramChatId:"trusted-chat"},
 ],
 mechanics:[{id:"mech",name:"Mechanic A",laborPercent:50,partsPercent:0,bonusPerOrder:0}],
 workOrders:[{id:"order",userId:"client",vehicleId:"vehicle",mechanicId:"mech",files:[{id:"photo",privatePhotoOwner:"client"}]}],
 vehicles:[{id:"vehicle",userId:"client",plate:"FIXTURE1"}],
 settings:{defaultLaborPercent:50},
 passwordResets:[{id:"reset",phone:"+48000000003",codeHash:"synthetic-reset"}],
} as unknown as Database);
async function main(){
 const before=fixture();
 const view=withoutCrmCredentials(before);
 assert.equal(hasCrmCredentials(before),true);
 assert.equal(hasCrmCredentials(view),false);
 const run=(incoming:Database,management?:NonNullable<ReturnType<typeof parseStaffManagement>>,currentVersion="fixture-version")=>
   protectAdminCrmSnapshot({before,incoming,merged:structuredClone(incoming),management,currentVersion});
 const stale=structuredClone(view);
 stale.users=stale.users.filter(u=>u.id!=="mech");
 stale.mechanics=[];
 stale.users[1].passwordHash="forged";
 stale.users[1].telegramChatId="forged-link";
 stale.users.push({id:"forged",name:"Fake",phone:"+48000000007",createdAt:"2026-01-01",role:"mechanic",password:"forged"});
 const saved=await run(stale);
 assert.ok(saved.ok);
 assert.equal(saved.doc.users.find(u=>u.id==="mech")?.password,"synthetic-existing");
 assert.equal(saved.doc.users.find(u=>u.id==="client")?.passwordHash,"synthetic-hash");
 assert.equal(saved.doc.users.find(u=>u.id==="client")?.telegramChatId,"trusted-chat");
 assert.equal(saved.doc.users.some(u=>u.id==="forged"),false);
 assert.deepEqual(saved.doc.mechanics,before.mechanics);
 assert.deepEqual(saved.doc.passwordResets,before.passwordResets);
 const deleted=structuredClone(view);deleted.workOrders=[];
 assert.deepEqual(await run(deleted),{ok:false,error:"private_photo_retention"});
 assert.equal(parseStaffManagement({baseVersion:"fixture-version",passwordUpdates:[{userId:"mech",password:"short"}]}),null);
 assert.equal(parseStaffManagement({baseVersion:"fixture-version",passwordUpdates:[{userId:"mech",password:"synthetic-strong-password"},{userId:"mech",password:"another-strong-password"}]}),null);
 const intent=parseStaffManagement({baseVersion:"fixture-version",passwordUpdates:[{userId:"mech",password:"synthetic-strong-password"}]})!;
 assert.ok(intent);
 assert.deepEqual(await run(view,intent,"new-version"),{ok:false,error:"staff_conflict"});
 const rotated=await run(view,intent);
 assert.ok(rotated.ok);
 const changed=rotated.doc.users.find(u=>u.id==="mech")!;
 assert.equal(changed.password,undefined);
 assert.ok(changed.passwordHash&&await verifyPassword("synthetic-strong-password",changed.passwordHash));
 assert.equal(before.users[1].password,"synthetic-existing");
 const newStaff=structuredClone(view);
 newStaff.mechanics.push({id:"new-mech",name:"New mechanic",laborPercent:50,partsPercent:0,bonusPerOrder:0});
 newStaff.users.push({id:"new-mech",role:"mechanic",name:"New mechanic",phone:"+48000000008",createdAt:"2026-01-01"});
 assert.deepEqual(await run(newStaff,{baseVersion:"fixture-version",passwordUpdates:[]}),{ok:false,error:"invalid"});
 const created=await run(newStaff,{baseVersion:"fixture-version",passwordUpdates:[{userId:"new-mech",password:"synthetic-new-password"}]});
 assert.ok(created.ok);assert.ok(created.doc.users.find(u=>u.id==="new-mech")?.passwordHash);
 const newClient=structuredClone(view);
 newClient.users.push({id:"new-client",role:"client",name:"New client",phone:"+48000000006",createdAt:"2026-01-01",passwordHash:await hashPassword("SYNTHETIC2"),telegramChatId:"forged"});
 newClient.vehicles.push({id:"new-vehicle",userId:"new-client",plate:"SYNTHETIC2"} as Database["vehicles"][number]);
 const registered=await run(newClient);
 assert.ok(registered.ok);
 const client=registered.doc.users.find(u=>u.id==="new-client")!;
 assert.ok(client.passwordHash&&await verifyPassword("SYNTHETIC2",client.passwordHash));
 assert.equal(client.telegramChatId,undefined);
 console.log("CRM admin credentials: redacted snapshots, authoritative staff and existing credentials, stale version checks, explicit password changes and legitimate client creation passed");
}
main().catch(e=>{console.error(e);process.exitCode=1;});
