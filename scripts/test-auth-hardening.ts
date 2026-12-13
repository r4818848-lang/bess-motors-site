import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { SignJWT } from "jose";
import { getJwtSecretBytes } from "../src/lib/server/jwt-secret";
import { verifyToken } from "../src/lib/server/verify-session";
import { rateLimit } from "../src/lib/api-rate-limit";

async function main() {
  const siteSource = readFileSync("src/lib/site.ts", "utf8");
  const storeSource = readFileSync("src/lib/store.ts", "utf8");
  assert.match(siteSource, /adminPassword:\s*"",/);
  const seed = storeSource.slice(storeSource.indexOf("const defaultDb: Database = {"), storeSource.indexOf("  vehicles: [],", storeSource.indexOf("const defaultDb: Database = {")));
  assert.ok(seed.includes("users: ["));
  assert.doesNotMatch(seed, /\bpassword\s*:/);
  assert.doesNotMatch(storeSource, /u\.password\s*=\s*["']/);
  const old = { jwt:process.env.JWT_SECRET, env:process.env.VERCEL_ENV };
  try {
    process.env.VERCEL_ENV="production";
    delete process.env.JWT_SECRET;
    assert.throws(()=>getJwtSecretBytes(),/jwt_secret_not_configured/);
    process.env.JWT_SECRET="short";
    assert.throws(()=>getJwtSecretBytes(),/jwt_secret_not_configured/);
    process.env.JWT_SECRET=randomBytes(32).toString("hex");
    const key=getJwtSecretBytes();
    const issue=()=>new SignJWT({role:"admin"}).setProtectedHeader({alg:"HS256"}).setSubject("synthetic-admin").setIssuedAt();
    assert.equal(await verifyToken(await issue().sign(key)),null);
    assert.equal((await verifyToken(await issue().setExpirationTime("1h").sign(key)))?.role,"admin");
    assert.equal(await verifyToken(await issue().setExpirationTime("1h").sign(randomBytes(32))),null);
    assert.equal(await verifyToken("x".repeat(4097)),null);
    assert.equal(rateLimit("synthetic-auth-rate-limit",2,60000),true);
    assert.equal(rateLimit("synthetic-auth-rate-limit",2,60000),true);
    assert.equal(rateLimit("synthetic-auth-rate-limit",2,60000),false);
  } finally {
    if(old.jwt===undefined)delete process.env.JWT_SECRET;else process.env.JWT_SECRET=old.jwt;
    if(old.env===undefined)delete process.env.VERCEL_ENV;else process.env.VERCEL_ENV=old.env;
  }
  console.log("Auth hardening: explicit deployed signing key, required token claims, bounded local rate limit OK");
}
main().catch(error=>{console.error(error);process.exitCode=1;});
