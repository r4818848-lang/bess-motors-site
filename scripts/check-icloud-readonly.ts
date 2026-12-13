import {probeICloudReadOnly} from "../src/lib/server/icloud-readonly-probe";

async function main(){
  if(!process.argv.includes("--verify-readonly")||process.env.CI||process.env.VERCEL_ENV){
    console.error("Use --verify-readonly on an authorized local machine, with app credentials already loaded in its private environment.");
    process.exitCode=2;return;
  }
  const result=await probeICloudReadOnly();
  console.log(JSON.stringify(result));
  if(!result.ok)process.exitCode=1;
}
main().catch(()=>{console.error("icloud_probe_failed");process.exitCode=1;});
