import type { Database, WorkOrder } from "./store";
import { summarizeMetaAds, type MetaAdsPayload } from "./meta-ads-costs";
import { summarizeVerifiedAcquisition } from "./verified-acquisition";
import { calcClientTotal, calcServiceOrderProfit, resolveLaborPercent, resolvePartsPercent } from "./workorder-calc";

type AccountingDb = Pick<Database, "workOrders" | "leads" | "mechanics" | "settings">;
export type CampaignEconomics = {
  accountId: string;
  campaignId: string;
  paidOrders: number;
  paidRevenue: number | null;
  costPerVerifiedOrder: number | null;
  verifiedRevenueToSpend: number | null;
  estimatedContributionAfterAds: number | null;
};
const finite = (n: unknown, min = 0, max = Number.MAX_SAFE_INTEGER): n is number =>
  typeof n === "number" && Number.isFinite(n) && n >= min && n <= max;
const round = (n: number) => Math.round(n * 100) / 100;
const dateKey = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s + "T00:00:00Z")) && new Date(s + "T00:00:00Z").toISOString().slice(0, 10) === s;

function revenueOf(o: WorkOrder): number | null {
  if (!finite(o.orderDiscount,0,100) || !Array.isArray(o.services) || !Array.isArray(o.parts)) return null;
  if (!o.services.every(l => finite(l.qty) && finite(l.price) && finite(l.discount,0,100))) return null;
  if (!o.parts.every(l => finite(l.qty) && finite(l.sellPrice) && finite(l.discount,0,100))) return null;
  const n=calcClientTotal(o);
  return finite(n)?n:null;
}
function contributionOf(db:AccountingDb,o:WorkOrder):number|null{
  if(revenueOf(o)===null || !o.parts.every(p=>p.qty===0||finite(p.purchasePrice,0.01))) return null;
  if(o.services.some(l=>l.mechanicId&&l.mechanicId!==o.mechanicId)) return null;
  const mechanic=db.mechanics.find(m=>m.id===o.mechanicId);
  if(!mechanic || !finite(mechanic.bonusPerOrder)) return null;
  if(!finite(resolveLaborPercent(o,mechanic,db.settings),0,100)||!finite(resolvePartsPercent(o,mechanic,db.settings),0,100)) return null;
  const contribution=calcServiceOrderProfit(o,db.settings,mechanic).total;
  return Number.isFinite(contribution)?contribution:null;
}

/** Use existing operator-verified cohort rules. No matching by phone/name.
 * Costs use current CRM rates, not actual historical payouts. Incomplete
 * inputs suppress estimates, and no attribution is made across accounts.
 */
export function buildCampaignEconomics(db:AccountingDb,report:MetaAdsPayload):{
  available:boolean; campaigns:CampaignEconomics[]; unmatchedPaidOrders:number;
}{
  const keys=new Set<string>();
  const valid=report.currency==="PLN"&&!report.setupRequired&&!report.syncError&&
    dateKey(report.dateFrom)&&dateKey(report.dateTo)&&report.dateFrom<=report.dateTo&&
    report.rows.length>0&&report.rows.length<1000&&report.rows.every(r=>{
      const key=r.date+":"+r.account_id+":"+r.campaign_id;
      if(keys.has(key)) return false;
      keys.add(key);
      return r.currency==="PLN"&&dateKey(r.date)&&r.date>=report.dateFrom&&r.date<=report.dateTo&&
        /^\d{8,25}$/.test(r.account_id)&&/^\d{12,25}$/.test(r.campaign_id)&&finite(r.spend);
    });
  if(!valid) return {available:false,campaigns:[],unmatchedPaidOrders:0};
  const totals=summarizeMetaAds(report.rows).campaigns;
  const counts=new Map<string,number>();
  for(const row of totals) counts.set(row.id,(counts.get(row.id)??0)+1);
  const known=new Set(totals.filter(r=>counts.get(r.id)===1).map(r=>r.id));
  const verified=summarizeVerifiedAcquisition(db,report.dateFrom,report.dateTo);
  const leadMap=new Map(db.leads.map(l=>[l.id,l]));
  const seen=new Set<string>();
  const costed=new Map<string,{orders:number;validRevenue:boolean;contribution:number;costedOrders:number}>();
  for(const o of db.workOrders){
    if(seen.has(o.id)) continue;
    seen.add(o.id);
    const a=o.verifiedAcquisition;
    if(o.paymentStatus!=="paid"||a?.confirmedBy!=="admin"||a.nature!=="meta_paid"||!known.has(a.campaignId??"")) continue;
    const lead=a.leadId?leadMap.get(a.leadId):undefined;
    if(a.leadId&&!lead) continue;
    const date=(lead?.createdAt??o.createdAt).slice(0,10);
    if(date<report.dateFrom||date>report.dateTo) continue;
    const id=a.campaignId!;
    const row=costed.get(id)??{orders:0,validRevenue:true,contribution:0,costedOrders:0};
    row.orders++;
    if(revenueOf(o)===null) row.validRevenue=false;
    const c=contributionOf(db,o);
    if(c!==null){row.contribution+=c;row.costedOrders++;}
    costed.set(id,row);
  }
  const byId=new Map(verified.byMetaCampaign.map(x=>[x.campaignId,x]));
  return {
    available:true,
    unmatchedPaidOrders:verified.missingCampaignPaidOrders+verified.byMetaCampaign.filter(x=>!known.has(x.campaignId)).reduce((n,x)=>n+x.paidOrders,0),
    campaigns:totals.map(ad=>{
      const v=known.has(ad.id)?byId.get(ad.id):undefined;
      const c=known.has(ad.id)?costed.get(ad.id):undefined;
      const orders=v?.paidOrders??0;
      const revenue=orders>0&&c?.orders===orders&&c.validRevenue&&finite(v?.paidRevenue)?v!.paidRevenue:null;
      return {accountId:ad.accountId,campaignId:ad.id,paidOrders:orders,paidRevenue:revenue,
        costPerVerifiedOrder:orders>0&&ad.spend>0?round(ad.spend/orders):null,
        verifiedRevenueToSpend:revenue!==null&&ad.spend>0?round(revenue/ad.spend):null,
        estimatedContributionAfterAds:c&&orders>0&&c.orders===orders&&c.costedOrders===orders&&revenue!==null&&ad.spend>0?round(c.contribution-ad.spend):null};
    })
  };
}
