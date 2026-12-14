import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { SignJWT } from "jose";
import { getJwtSecretBytes } from "../src/lib/server/jwt-secret";
import { verifyToken } from "../src/lib/server/verify-session";
import { rateLimit } from "../src/lib/api-rate-limit";
import { adminStaffBinding,configuredAdminCredentials } from "../src/lib/server/staff-session-binding";
import { POST as staffRefresh } from "../src/app/api/auth/staff-refresh/route";

async function main() {
  const siteSource = readFileSync("src/lib/site.ts", "utf8");
  const storeSource = readFileSync("src/lib/store.ts", "utf8");
  assert.match(siteSource, /adminPassword:\s*"",/);
  const seed = storeSource.slice(storeSource.indexOf("const defaultDb: Database = {"), storeSource.indexOf("  vehicles: [],", storeSource.indexOf("const defaultDb: Database = {")));
  assert.ok(seed.includes("users: ["));
  assert.doesNotMatch(seed, /\bpassword\s*:/);
  assert.doesNotMatch(storeSource, /u\.password\s*=\s*["']/);
  const old = { jwt:process.env.JWT_SECRET, env:process.env.VERCEL_ENV,phone:process.env.ADMIN_PHONE,password:process.env.ADMIN_PASSWORD };
  try {
    process.env.VERCEL_ENV="production";
    delete process.env.JWT_SECRET;
    assert.throws(()=>getJwtSecretBytes(),/jwt_secret_not_configured/);
    process.env.JWT_SECRET="short";
    assert.throws(()=>getJwtSecretBytes(),/jwt_secret_not_configured/);
    process.env.JWT_SECRET=randomBytes(32).toString("hex");
    const key=getJwtSecretBytes();
    process.env.ADMIN_PHONE="+48000000091";
    process.env.ADMIN_PASSWORD=randomBytes(24).toString("hex");
    const admin=configuredAdminCredentials()!;
    const staffBinding=await adminStaffBinding(admin);
    const issue=()=>new SignJWT({role:"admin",phone:admin.phone,staffBinding}).setProtectedHeader({alg:"HS256"}).setSubject("admin-1").setIssuedAt();
    const legacy=await new SignJWT({role:"admin",phone:admin.phone}).setProtectedHeader({alg:"HS256"}).setSubject("admin-1").setIssuedAt().setExpirationTime("1h").sign(key);
    assert.equal(await verifyToken(legacy),null,"hosted unbound staff tokens require re-login");
    assert.equal(await verifyToken(await issue().sign(key)),null);
    const valid=await issue().setExpirationTime("1h").sign(key);
    assert.equal((await verifyToken(valid))?.role,"admin");
    const refreshRequest=(token:string)=>new Request("http://127.0.0.1/api/auth/staff-refresh",{method:"POST",headers:{Authorization:"Bearer "+token}});
    const fresh=await staffRefresh(refreshRequest(valid));
    assert.equal(fresh.status,200);
    assert.equal((await verifyToken((await fresh.json()).token))?.staffBinding,staffBinding);
    process.env.ADMIN_PASSWORD=randomBytes(24).toString("hex");
    assert.equal(await verifyToken(valid),null,"admin password rotation revokes old tokens");
    assert.equal((await staffRefresh(refreshRequest(valid))).status,401);
    const newTag=await adminStaffBinding(configuredAdminCredentials()!);
    const renewed=await new SignJWT({role:"admin",phone:admin.phone,staffBinding:newTag}).setProtectedHeader({alg:"HS256"}).setSubject("admin-1").setIssuedAt().setExpirationTime("1h").sign(key);
    assert.equal((await verifyToken(renewed))?.role,"admin");
    process.env.ADMIN_PHONE="+48000000092";
    assert.equal(await verifyToken(renewed),null,"admin identity change revokes old tokens");
    assert.equal(await verifyToken(await issue().setExpirationTime("1h").sign(randomBytes(32))),null);
    assert.equal(await verifyToken("x".repeat(4097)),null);
    assert.equal(rateLimit("synthetic-auth-rate-limit",2,60000),true);
    assert.equal(rateLimit("synthetic-auth-rate-limit",2,60000),true);
    assert.equal(rateLimit("synthetic-auth-rate-limit",2,60000),false);
  } finally {
    if(old.jwt===undefined)delete process.env.JWT_SECRET;else process.env.JWT_SECRET=old.jwt;
    if(old.env===undefined)delete process.env.VERCEL_ENV;else process.env.VERCEL_ENV=old.env;
    if(old.phone===undefined)delete process.env.ADMIN_PHONE;else process.env.ADMIN_PHONE=old.phone;
    if(old.password===undefined)delete process.env.ADMIN_PASSWORD;else process.env.ADMIN_PASSWORD=old.password;
  }
  console.log("Auth hardening: explicit deployed signing key, required token claims, bounded local rate limit OK");
}
main().catch(error=>{console.error(error);process.exitCode=1;});
