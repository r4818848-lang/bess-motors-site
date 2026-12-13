import assert from "node:assert/strict";
import { parseWebsiteInquiryBody, readInquiryJson } from "../src/lib/inquiry-input";
import { buildBookingEstimateUrl, parseBookingParamsFromSearch, normalizedEstimateQuantity } from "../src/lib/booking-url";
import { buildCartLine, cartSubtotal } from "../src/lib/booking-cart";
import { getPriceItem, isPublicPriceItem } from "../src/lib/price-list";
import { mergeStoredDb } from "../src/lib/store";
import { acceptWebsiteInquiry, formatLeadMessage, telegramText } from "../src/lib/service-leads";

async function main() {
  const submitted = { phone: "+48500600700", clientName: "Synthetic <test>", serviceLabel: "Spark plugs", comment: "Rattle & <b>noise</b>", desiredDate: "2026-12-15", desiredTime: "10:00", services: [{id:"spark_plugs", quantity:6}] };
  assert.deepEqual(parseWebsiteInquiryBody(submitted)?.services?.[0], {id:"spark_plugs", label:undefined, quantity:6});
  for (const bad of [null, [], {phone:123}, {...submitted,phone:"123"}, {...submitted, comment:{}}, {...submitted,services:[null]}, {...submitted, services:[{id:"spark_plugs",quantity:0}]}, {...submitted,services:[{quantity:1.5}]}, {...submitted,desiredTime:"29:99"}, {...submitted,desiredDate:undefined}, {...submitted, comment:"x".repeat(10001)}]) {
    assert.equal(parseWebsiteInquiryBody(bad),null);
  }
  assert.deepEqual(await readInquiryJson(new Request("http://local.test",{method:"POST",body:JSON.stringify(submitted)})),submitted);
  await assert.rejects(readInquiryJson(new Request("http://local.test",{method:"POST",body:"x".repeat(100)}),50),/too_large/);
  const items = [{itemId:"spark_plugs",quantity:6},{itemId:"ac_r134a",quantity:3}];
  const href = buildBookingEstimateUrl(items);
  const parsed = parseBookingParamsFromSearch(new URL(href,"https://example.test").search);
  assert.deepEqual(parsed.items,items.map(x=>x.itemId));
  const sum = (rows:{itemId:string;quantity:number}[])=>cartSubtotal(rows.map(x=>buildCartLine(getPriceItem(x.itemId)!,x.itemId,x.quantity)));
  assert.equal(sum(parsed.items.map(itemId=>({itemId,quantity:parsed.quantities[itemId]}))),sum(items));
  const spark=getPriceItem("spark_plugs")!;
  assert.ok(isPublicPriceItem(spark));
  assert.equal(normalizedEstimateQuantity(spark,1000),spark.maxQty??99);
  assert.equal(normalizedEstimateQuantity(spark,-1),spark.minQty??1);
  assert.deepEqual(parseBookingParamsFromSearch("?items=spark_plugs,spark_plugs,nonexistent").items,["spark_plugs"]);
  assert.ok(!parseBookingParamsFromSearch("?items=alignment").items.includes("alignment") || isPublicPriceItem(getPriceItem("alignment")!));
  const db=mergeStoredDb({leads:[],callRequests:[]});
  const accepted=acceptWebsiteInquiry(db,{...submitted,name:submitted.clientName,clientRequestId:"conversion-qa-test"},new Date("2026-12-13T10:00:00Z"),[]);
  assert.equal(accepted.lead.comment,submitted.comment);
  assert.equal(accepted.lead.desiredDate,submitted.desiredDate);
  assert.equal(accepted.lead.desiredTime,submitted.desiredTime);
  assert.ok(db.callRequests.some(r=>r.comment===submitted.comment));
  const message=formatLeadMessage(accepted.lead);
  assert.ok(message.includes("Rattle &amp; &lt;b&gt;noise&lt;/b&gt;"));
  assert.ok(!message.includes("<b>noise</b>"));
  assert.equal(telegramText("<b>&</b>"),"&lt;b&gt;&amp;&lt;/b&gt;");
  console.log("Customer conversion: typed payload, body bounds, quantity round-trip, CRM and Telegram encoding passed");
}
main().catch(error=>{console.error(error);process.exitCode=1;});
