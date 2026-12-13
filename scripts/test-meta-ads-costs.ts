import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { summarizeMetaAds, validateMetaAdsRows, type MetaAdsDay } from "../src/lib/meta-ads-costs";

const rows: MetaAdsDay[] = [
  {date:"2026-11-17",account_id:"1111111111",account_name:"A",currency:"PLN",campaign:"Wymiana opon",campaign_id:"120252549849110706",spend:100.24,clicks:10,impressions:1000,meta_leads:2},
  {date:"2026-11-18",account_id:"1111111111",account_name:"A",currency:"PLN",campaign:"Wymiana opon",campaign_id:"120252549849110706",spend:200.12,clicks:20,impressions:2000,meta_leads:4},
  {date:"2026-11-18",account_id:"2222222222",account_name:"B",currency:"PLN",campaign:"Diagnostyka",campaign_id:"120252549849110707",spend:50.11,clicks:5,impressions:500,meta_leads:1},
];
const valid=validateMetaAdsRows(rows);
assert.equal(valid.length,3);
const totals=summarizeMetaAds(valid);
assert.equal(totals.spend,350.47);
assert.equal(totals.leads,7);
assert.equal(totals.campaigns.length,2);
assert.equal(totals.costPerMetaLead,50.07);
assert.equal(totals.campaigns.find(x=>x.name==="Wymiana opon")?.spend,300.36);
assert.throws(()=>validateMetaAdsRows([...rows,rows[0]]),/duplicate_meta_day/);
assert.throws(()=>validateMetaAdsRows([{...rows[0],currency:"EUR"}]),/unexpected_currency/);
assert.throws(()=>validateMetaAdsRows([{...rows[0],spend:-2}]),/invalid_meta_metric/);
assert.throws(()=>validateMetaAdsRows([{...rows[0],account_id:"not-an-account"}]),/invalid_meta_account/);

const route=readFileSync("src/app/api/crm/meta-ads/route.ts","utf8");
assert.match(route,/verifyToken/);
assert.match(route,/session\.role !== "admin"/);
assert.match(route,/WINDSOR_API_KEY/);
assert.match(route,/WINDSOR_META_ACCOUNT_IDS/);
assert.match(route,/Cache-Control":"private, no-store"/);
assert.match(route,/windsor_not_configured/);
assert.doesNotMatch(route,/metaAdsSnapshot|meta-ads-2026-11-18/);

const panel=readFileSync("src/components/crm/MetaAdsCostPanel.tsx","utf8");
assert.match(panel,/getItem\("bess-jwt"\)/);
assert.match(panel,/report\.dateFrom/);
assert.match(panel,/ROAS/);
assert.match(panel,/MetaAdsCostPanel/);
const helper=readFileSync("src/lib/meta-ads-costs.ts","utf8");
assert.doesNotMatch(helper,/src\/data|meta-ads-2026-11-18|1543185617320087/);
assert.match(readFileSync("src/components/crm/CrmExtendedReports.tsx","utf8"),/<MetaAdsCostPanel \/>/);
console.log("Meta Ads live connector: private API auth, PLN math and campaign aggregation OK");


import { buildCampaignEconomics } from "../src/lib/campaign-economics";
import { mergeStoredDb, type WorkOrder } from "../src/lib/store";
import type { MetaAdsPayload } from "../src/lib/meta-ads-costs";
const fixtureCampaign="10000000000001";
const fixtureSpend={...rows[0],account_id:"1000000001",campaign_id:fixtureCampaign,spend:100,campaign:"Fixture",date:"2026-11-17"};
const fixtureReport:MetaAdsPayload={mode:"api",capturedAt:"2026-11-20T12:00:00Z",dateFrom:"2026-11-01",dateTo:"2026-11-30",currency:"PLN",rows:[fixtureSpend],setupRequired:false};
const fixtureOrder={
  id:"qa-order",number:"QA",userId:"qa",vehicleId:"qa",status:"delivered",paymentStatus:"paid",
  createdAt:"2026-11-17T09:00:00Z",updatedAt:"2026-11-17T10:00:00Z",
  services:[{id:"s",name:"Fixture",qty:1,price:300,discount:0}],
  parts:[{id:"p",name:"Fixture",qty:1,purchasePrice:100,sellPrice:200,discount:0}],
  mechanicId:"qa-mechanic",mechanicLaborPercent:50,mechanicPartsPercent:0,orderDiscount:0,
  internalNotes:"",clientNotes:"",files:[],confirmationStatus:"awaiting_confirmation",
  verifiedAcquisition:{channel:"instagram_direct",nature:"meta_paid",evidence:"client_confirmed",campaignId:fixtureCampaign,confirmedAt:"2026-11-17T10:00:00Z",confirmedBy:"admin"},
} as WorkOrder;
const fixtureDb=mergeStoredDb({users:[],leads:[],workOrders:[fixtureOrder,{...fixtureOrder},{...fixtureOrder,id:"unpaid",paymentStatus:"unpaid"}],mechanics:[{id:"qa-mechanic",name:"Fixture",laborPercent:50,partsPercent:0,bonusPerOrder:0}]});
let eco=buildCampaignEconomics(fixtureDb,fixtureReport);
assert.equal(eco.available,true);
assert.deepEqual(eco.campaigns[0],{accountId:"1000000001",campaignId:fixtureCampaign,paidOrders:1,paidRevenue:500,costPerVerifiedOrder:100,verifiedRevenueToSpend:5,estimatedContributionAfterAds:150});
const missing={...fixtureOrder,parts:[{...fixtureOrder.parts[0],purchasePrice:0}]};
assert.equal(buildCampaignEconomics({...fixtureDb,workOrders:[missing]},fixtureReport).campaigns[0].estimatedContributionAfterAds,null);
const multiple={...fixtureOrder,services:[{...fixtureOrder.services[0],mechanicId:"another"}]};
assert.equal(buildCampaignEconomics({...fixtureDb,workOrders:[multiple]},fixtureReport).campaigns[0].estimatedContributionAfterAds,null);
eco=buildCampaignEconomics(fixtureDb,{...fixtureReport,rows:[fixtureSpend,{...fixtureSpend,account_id:"1000000002"}]});
assert.equal(eco.unmatchedPaidOrders,1);
assert.ok(eco.campaigns.every(x=>x.costPerVerifiedOrder===null&&x.paidRevenue===null));
assert.equal(buildCampaignEconomics(fixtureDb,{...fixtureReport,rows:[fixtureSpend,fixtureSpend]}).available,false);
assert.equal(buildCampaignEconomics(fixtureDb,{...fixtureReport,rows:[{...fixtureSpend,date:"2026-12-01"}]}).available,false);
assert.equal(buildCampaignEconomics(fixtureDb,{...fixtureReport,rows:[{...fixtureSpend,spend:0}]}).campaigns[0].verifiedRevenueToSpend,null);
console.log("Verified campaign economics: duplicate protection, unknown costs, ambiguous accounts and date bounds OK");
