import { test, expect } from "@playwright/test";
import { writeFile, mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import { getSiteUrl } from "../src/lib/seo";

const publicOrigin=new URL(getSiteUrl()).origin;
const normalize=(value:string)=>new URL(value,publicOrigin).pathname.replace(/\/$/,"")||"/";

test("every advertised sitemap URL returns a public canonical page",async({request},testInfo)=>{
  test.setTimeout(180_000);
  const sitemap=await request.get("/sitemap.xml",{maxRedirects:0});
  expect(sitemap.status()).toBe(200);
  const urls=[...(await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1].replace(/&amp;/g,"&")));
  expect(urls.length).toBeGreaterThan(20);
  expect(new Set(urls.map(x=>x.href)).size).toBe(urls.length);
  const results:{path:string;status:number;canonical:string|null;noindex:boolean;ms:number;links:string[]}[]=[];
  // Bounded read-only GETs against the isolated CI application, not production.
  for(let i=0;i<urls.length;i+=6){
    await Promise.all(urls.slice(i,i+6).map(async url=>{
      expect(url.origin).toBe(publicOrigin);
      expect(url.pathname).not.toMatch(/^\/(?:api|crm|admin|mechanic|cabinet|sign|telegram)(?:\/|$)/);
      expect(url.search).toBe("");
      const started=Date.now();
      const response=await request.get(url.pathname,{maxRedirects:0,timeout:20_000});
      const html=await response.text();
      const canonical=html.match(/<link[^>]*rel="canonical"[^>]*href="([^"]+)"/i)?.[1]??null;
      const noindex=/<meta[^>]*name="(?:robots|googlebot)"[^>]*content="[^"]*\bnoindex\b/i.test(html)||/\bnoindex\b/i.test(response.headers()["x-robots-tag"]??"");
      // Record internal public destinations from server-rendered links. No
      // additional requests, query parameters, customer fields or tracking IDs.
      const links = [...new Set([...html.matchAll(/<a\b[^>]*?\shref="(\/(?!\/)[^"?#]*)/gi)]
        .map(match => match[1]).filter(path => !/^\/(?:api|admin|crm|mechanic|sign|cabinet|telegram)(?:\/|$)/.test(path)))];
      results.push({path:url.pathname,status:response.status(),canonical,noindex,ms:Date.now()-started,links});
      await response.dispose();
    }));
  }
  const artifact=testInfo.outputPath("public-sitemap-audit.json");
  await mkdir(dirname(artifact),{recursive:true});
  await writeFile(artifact,JSON.stringify(results,null,2));
  await testInfo.attach("public-sitemap-audit.json",{path:artifact,contentType:"application/json"});
  for (const result of results.filter(row => row.path === "/" || row.path === "/services")) {
    expect(result.links).toEqual(expect.arrayContaining(["/wymiana-oleju", "/hamulce"]));
    expect(result.links).not.toContain("/wymiana-oleju-warszawa");
    expect(result.links).not.toContain("/hamulce-warszawa");
  }
  const advertised = new Set(results.map(row => row.path));
  const graph = new Map(results.map(row => [row.path, row.links]));
  const reachable = new Set(["/"]);
  const queue = ["/"];
  for (let i=0; i<queue.length; i++) {
    for (const target of graph.get(queue[i]) ?? []) {
      if (!advertised.has(target) || reachable.has(target)) continue;
      reachable.add(target);
      queue.push(target);
    }
  }
  expect([...advertised].filter(path => !reachable.has(path)), "Pages without a crawlable path from the home page").toEqual([]);
  const problems=results.filter(r=>r.status!==200||!r.canonical||new URL(r.canonical,publicOrigin).origin!==publicOrigin||normalize(r.canonical)!==normalize(r.path)||r.noindex);
  expect(problems,"Sitemap must not advertise redirected, noindex or noncanonical pages").toEqual([]);
});

test.describe("Public mobile lab baseline (not field Core Web Vitals)",()=>{
  test.use({viewport:{width:390,height:700},isMobile:true,hasTouch:true,serviceWorkers:"block"});
  for(const path of ["/","/services","/cennik","/booking","/wulkanizacja-warszawa","/wymiana-oleju","/hamulce","/gallery"]){
    test("measure "+path,async({page,baseURL},testInfo)=>{
      const own=new URL(baseURL!).origin;
      await page.route(url=>url.origin!==own,route=>route.abort());
      await page.addInitScript(()=>{
        localStorage.setItem("bess-cookie-consent","denied");
        localStorage.setItem("bess-locale","pl");
        if("serviceWorker" in navigator) Object.defineProperty(navigator.serviceWorker,"register",{configurable:true,value:()=>Promise.reject(new Error("isolated lab run"))});
        try {
          const observer=new PerformanceObserver(list=>{
            const last=list.getEntries().at(-1);
            if(last) (window as Window & {__labLcp?:number}).__labLcp=last.startTime;
          });
          observer.observe({type:"largest-contentful-paint",buffered:true});
        } catch { /* LCP is not supported in every browser. */ }
      });
      const response=await page.goto(path,{waitUntil:"load"});
      expect(response?.status()).toBe(200);
      await expect(page.locator("main h1").first()).toBeVisible();
      await page.evaluate(()=>document.fonts.ready.then(()=>undefined));
      const data=await page.evaluate(()=>{
        const nav=performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming|undefined;
        const resources=performance.getEntriesByType("resource") as PerformanceResourceTiming[];
        const bytes=(type:string)=>resources.filter(x=>x.initiatorType===type).reduce((sum,x)=>sum+x.transferSize,0);
        return {
          ttfbMs:nav?.responseStart??null,domContentLoadedMs:nav?.domContentLoadedEventEnd??null,
          loadMs:nav?.loadEventEnd??null,
          fcpMs:performance.getEntriesByName("first-contentful-paint")[0]?.startTime??null,
          observedLcpMs:(window as Window & {__labLcp?:number}).__labLcp??null,
          scriptTransferBytes:bytes("script"),imageTransferBytes:bytes("img"),
          resourceCount:resources.length,totalTransferBytes:resources.reduce((s,x)=>s+x.transferSize,0),
        };
      });
      const artifact=testInfo.outputPath("mobile-lab-baseline.json");
      await mkdir(dirname(artifact),{recursive:true});
      await writeFile(artifact,JSON.stringify({path,environment:"CI localhost, no throttling, external collectors blocked, no field data",...data},null,2));
      await testInfo.attach("mobile-lab-baseline.json",{path:artifact,contentType:"application/json"});
      expect(data.ttfbMs).not.toBeNull();
      expect(data.resourceCount).toBeGreaterThan(0);
    });
  }
});
