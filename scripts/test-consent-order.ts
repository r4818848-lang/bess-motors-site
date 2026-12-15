import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
const layout=readFileSync("src/app/layout.tsx","utf8");
const start=layout.indexOf("window.dataLayer = window.dataLayer || [];");
const end=layout.indexOf("\n            `",start);
assert.ok(start>=0&&end>start,"consent bootstrap present");
const script=layout.slice(start,end);
function execute(value:string|null,throws=false){
  const events:unknown[][]=[];
  const dataLayer={push(args:ArrayLike<unknown>){events.push(Array.from(args));}};
  runInNewContext(script,{window:{dataLayer},dataLayer,localStorage:{getItem(){if(throws)throw Error("unavailable");return value;}}});
  return events;
}
const grant=execute("granted");
assert.equal(grant.length,2);
assert.equal(grant[0][1],"default");assert.equal((grant[0][2] as Record<string,string>).analytics_storage,"denied");
assert.equal(grant[1][1],"update");assert.equal((grant[1][2] as Record<string,string>).analytics_storage,"granted");
for(const v of ["denied",null,"other"])assert.equal(execute(v).length,1);
assert.equal(execute("granted",true).length,1);
const consent=readFileSync("src/components/consent/CookieConsent.tsx","utf8");
assert.match(consent,/analytics_storage: value/);
console.log("Analytics: returning consent applied before queued events; default denied and revocation preserved");
