import assert from "node:assert/strict";
import {probeICloudReadOnly} from "../src/lib/server/icloud-readonly-probe";
async function main(){
  const env={BESS_ICLOUD_USER:"synthetic@example.invalid",BESS_ICLOUD_APP_PASSWORD:"abcd-efgh-ijkl-mnop"};
  let calls=0;
  const local:typeof fetch=async(input,init)=>{
    assert.equal(new URL(String(input)).hostname,"caldav.icloud.com");
    assert.equal(init?.method,"PROPFIND");calls++;
    return new Response(null,{status:207});
  };
  // Factory is synchronous, like tsdav construction.
  const factory=(names:unknown[])=>(_:unknown,transport:typeof fetch)=>({
    login:async()=>{await transport("https://caldav.icloud.com/",{method:"PROPFIND"});},
    fetchCalendars:async()=>{await transport("https://caldav.icloud.com/",{method:"PROPFIND"});return names.map(displayName=>({displayName}));}
  });
  assert.deepEqual(await probeICloudReadOnly(env,local,factory(["Personal",{} ,false,"BESS MOTORS"])),{ok:true,dedicatedCalendarCount:1});
  assert.equal(calls,2);
  assert.deepEqual(await probeICloudReadOnly(env,local,factory(["Private"])),{ok:false,stage:"calendar_list",error:"dedicated_calendar_missing",dedicatedCalendarCount:0});
  assert.deepEqual(await probeICloudReadOnly(env,local,factory(["BESS MOTORS","bess motors"])),{ok:false,stage:"calendar_list",error:"dedicated_calendar_ambiguous",dedicatedCalendarCount:2});
  const unauthorized:typeof fetch=async()=>new Response(null,{status:401});
  assert.deepEqual(await probeICloudReadOnly(env,unauthorized,factory(["BESS MOTORS"])),{ok:false,stage:"discovery",error:"http_401"});
  const before=calls;
  assert.deepEqual(await probeICloudReadOnly(env,local,(_,transport)=>({login:()=>transport("https://caldav.icloud.com/",{method:"PUT"}),fetchCalendars:async()=>[]})),{ok:false,stage:"discovery",error:"icloud_probe_write_refused"});
  assert.equal(calls,before);
  assert.deepEqual(await probeICloudReadOnly({},local,factory([])),{ok:false,stage:"credentials",error:"icloud_authorization_required"});
  const safe=await probeICloudReadOnly(env,local,()=>({login:async()=>{throw Error("synthetic@example.invalid private calendar path");},fetchCalendars:async()=>[]}));
  assert.doesNotMatch(JSON.stringify(safe),/synthetic|private calendar|abcd/);
  console.log("iCloud read-only acceptance: success, 401, missing/duplicate calendar, write rejection and redaction passed");
}
main().catch(e=>{console.error(e);process.exitCode=1;});
