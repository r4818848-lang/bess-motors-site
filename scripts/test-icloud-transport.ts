import assert from "node:assert/strict";
import {createICloudTransport, readICloudCredentials, isTrustedICloudCalendarUrl} from "../src/lib/server/icloud-transport";

async function main(){
  const creds=readICloudCredentials({BESS_ICLOUD_USER:"  'synthetic@example.invalid' ",BESS_ICLOUD_APP_PASSWORD:'"abcd-efgh-ijkl-mnop"\u200b'});
  assert.deepEqual(creds,{login:"synthetic@example.invalid",password:"abcd-efgh-ijkl-mnop"});
  assert.throws(()=>readICloudCredentials({BESS_ICLOUD_USER:"",BESS_ICLOUD_APP_PASSWORD:"a"}),/icloud_authorization_required/);
  assert.throws(()=>readICloudCredentials({BESS_ICLOUD_USER:"bad:user",BESS_ICLOUD_APP_PASSWORD:"a"}),/icloud_credential_format/);
  assert.throws(()=>readICloudCredentials({BESS_ICLOUD_USER:"synthetic@example.invalid",BESS_ICLOUD_APP_PASSWORD:"bad password"}),/icloud_credential_format/);
  for(const url of ["https://caldav.icloud.com/","https://p123-caldav.icloud.com/calendar"]) assert.equal(isTrustedICloudCalendarUrl(new URL(url)),true);
  for(const url of ["http://caldav.icloud.com/","https://caldav.icloud.com.evil.invalid/","https://contacts.icloud.com/","https://caldav.icloud.com:8443/"]) assert.equal(isTrustedICloudCalendarUrl(new URL(url)),false);
  let count=0;const diagnostics:unknown[]=[];
  const mock:typeof fetch=async (input,init)=>{
    count++;
    assert.equal(new Headers(init?.headers).get("authorization"),"Basic "+Buffer.from(creds.login+":"+creds.password).toString("base64"));
    assert.equal(init?.method,"PROPFIND");assert.equal(new Headers(init?.headers).get("depth"),"0");
    assert.equal(Buffer.from(init?.body as ArrayBuffer).toString(),"synthetic XML");
    if(count===1)return new Response(null,{status:307,headers:{location:"https://p123-caldav.icloud.com/private-path"}});
    return new Response(null,{status:401});
  };
  const dav=createICloudTransport(creds,mock,e=>diagnostics.push(e));
  const result=await dav(new Request("https://caldav.icloud.com/.well-known/caldav",{method:"PROPFIND",headers:{depth:"0"},body:"synthetic XML"}));
  assert.equal(result.status,401);assert.equal(count,2);
  assert.deepEqual(diagnostics,[{status:401,endpoint:"shard",discoveryEndpoint:false,method:"PROPFIND",authorizationSupplied:false}]);
  assert.doesNotMatch(JSON.stringify(diagnostics),/synthetic|private-path|abcd/);
  let calls=0;
  const redirect:typeof fetch=async()=>{calls++;return new Response(null,{status:307,headers:{location:"https://outside.invalid/"}});};
  const guarded=createICloudTransport(creds,redirect);
  await assert.rejects(guarded("https://outside.invalid/"),/icloud_invalid_host/);
  assert.equal(calls,0);
  assert.equal((await guarded("https://caldav.icloud.com/",{redirect:"manual"})).status,307);
  await assert.rejects(guarded("https://caldav.icloud.com/"),/icloud_invalid_host/);
  assert.equal(calls,2);
  console.log("iCloud: credential format, DAV Request preservation, trusted redirects and redacted diagnostics OK");
}
main().catch(e=>{console.error(e);process.exitCode=1;});
