import { readFile, mkdir, rename, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { dirname, join, resolve } from "node:path";
import sharp from "sharp";

const manifest = JSON.parse(await readFile(new URL("../src/lib/static-workshop-image-manifest.json",import.meta.url),"utf8"));
const publicRoot=resolve("public");
const generated=join(publicRoot,"generated/workshop-media");
const widths=manifest.widths;
const sourcePaths=manifest.sources;
if (!Array.isArray(widths)||!Array.isArray(sourcePaths)||new Set(widths).size!==widths.length||
    new Set(sourcePaths).size!==sourcePaths.length||widths.some(w=>!Number.isInteger(w)||w<16||w>3840)) throw new Error("Invalid static image manifest");
let count=0,totalBytes=0;
for(const src of sourcePaths) {
  if(typeof src!=="string"||!/^\/(?:images\/works|media\/serwis-okresowy)\/[a-z0-9.-]+\.(?:jpg|webp)$/.test(src)) throw new Error("Unapproved image source");
  const input=await readFile(join(publicRoot,src.slice(1)));
  const digest=createHash("sha256").update(input).digest("hex").slice(0,12);
  for(const width of widths) {
    const target=join(generated,src.slice(1),width+".webp");
    const dir=dirname(target);
    await mkdir(dir,{recursive:true});
    const buffer=await sharp(input,{failOn:"error"}).rotate().resize({width,withoutEnlargement:true}).webp({quality:75,effort:3}).toBuffer();
    const meta=await sharp(buffer).metadata();
    if(meta.format!=="webp"||!meta.width||meta.width>width||!meta.height||buffer.length>Math.max(input.length*2,40000)) throw new Error("Invalid output "+src+" "+width);
    const tmp=target+"."+digest+".tmp";
    await writeFile(tmp,buffer);
    await rename(tmp,target);
    count++; totalBytes+=buffer.length;
  }
}
console.log("Prepared "+count+" responsive workshop photos ("+Math.round(totalBytes/1024)+" KiB across all variants)");
