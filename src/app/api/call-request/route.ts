import { NextResponse } from "next/server";
import { cloudMutateCrmStore } from "@/lib/server/crm-cloud-mutate";
import { normalizePhone } from "@/lib/server/normalize-phone";
import { normalizeMarketingAttribution, safeLandingPath } from "@/lib/utm";
import { finishClaimedLeadNotice, productionLeadChatIds } from "@/lib/server/telegram-cron/lead-notifications";
import { acceptWebsiteInquiry, formatLeadMessage, normalizeSiteLocale, type LeadNoticeClaim } from "@/lib/service-leads";
import { parseWebsiteInquiryBody, readInquiryJson } from "@/lib/inquiry-input";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function normalizeVin(raw: string | undefined): string {
  return (raw ?? "").replace(/\s/g, "").toUpperCase();
}

export async function POST(req: Request) {
  let raw: unknown;
  try {
    raw = await readInquiryJson(req);
  } catch (error) {
    const tooLarge = error instanceof Error && error.message === "too_large";
    return NextResponse.json({ ok: false, error: tooLarge ? "too_large" : "invalid" }, { status: tooLarge ? 413 : 400 });
  }
  const body = parseWebsiteInquiryBody(raw);
  if (!body) return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });

  const phone = normalizePhone(body.phone ?? "");
  if (phone.length < 9) {
    return NextResponse.json({ ok: false, error: "phone" }, { status: 400 });
  }

  const clientName = (body.clientName ?? "Klient").trim() || "Klient";
  const serviceLabel = (body.serviceLabel ?? "Zapytanie ze strony").trim();
  const vin = normalizeVin(body.vin);
  const vehicleLabel = (body.vehicleLabel ?? "").trim();
  const baseComment = (body.comment ?? "").trim();

  // Ensure VIN / vehicle are always in CRM comment even if omitted from text
  const commentBits: string[] = [];
  if (vin.length === 17 && !baseComment.toUpperCase().includes(vin)) {
    commentBits.push(`VIN: ${vin}`);
  }
  if (vehicleLabel && !baseComment.toLowerCase().includes(vehicleLabel.toLowerCase())) {
    commentBits.push(`Auto: ${vehicleLabel}`);
  }
  if (baseComment) commentBits.push(baseComment);
  const comment = commentBits.join("\n");

  const requestedSource = (body.source ?? "website").trim().toLowerCase();
  const source = /^[a-z0-9_-]{1,40}$/.test(requestedSource) ? requestedSource : "website";

  const saved: { leadId: string | null } = { leadId: null };
  let claims: LeadNoticeClaim[] = [];
  let revision = false;
  const put = await cloudMutateCrmStore((db) => {
    const accepted = acceptWebsiteInquiry(db, {
      clientRequestId: (body.clientRequestId ?? "").trim() || undefined,
      phone,
      name: clientName,
      make: body.make || vehicleLabel,
      model: body.model,
      plate: body.plate,
      vin: vin.length === 17 ? vin : "",
      serviceId: body.serviceId,
      serviceLabel,
      services: Array.isArray(body.services) ? body.services : undefined,
      desiredDate: body.desiredDate,
      desiredTime: body.desiredTime,
      siteLocale: normalizeSiteLocale(body.siteLocale),
      source,
      sourceUrl: safeLandingPath(body.sourceUrl) ?? "",
      marketing: normalizeMarketingAttribution(body.marketing) ?? undefined,
      comment,
    }, new Date(), productionLeadChatIds());
    saved.leadId = accepted.lead.id;
    claims = accepted.claims;
    revision = Boolean(accepted.lead.revisionOf);
    if (!accepted.created) return "skip";
    return accepted.claims.length > 0 ? "send" : "saved";
  });
  if (!put.ok) {
    console.error("[call-request] CRM save failed", put.error);
    return NextResponse.json(
      { ok: false, error: put.error ?? "cloud_failed", cloud: false },
      { status: 502 }
    );
  }

  let telegramOk = false;
  if (put.result === "send" && saved.leadId && claims.length > 0) {
    const leadId = saved.leadId;
    try {
      const { cloudGetCrmStore } = await import("@/lib/server/crm-cloud");
      const snap = await cloudGetCrmStore();
      const lead = snap?.doc?.leads?.find((item) => item.id === leadId);
      const notice = await finishClaimedLeadNotice(
        leadId,
        lead ? formatLeadMessage(lead) : "Новая заявка — подробности в CRM",
        claims
      );
      telegramOk = notice.failed.length === 0 && notice.delivered.length === claims.length;
    } catch {
      // The CRM write already succeeded. The existing per-recipient lease/retry handles delivery.
      console.warn("[call-request] telegram delivery interrupted after CRM save");
    }
    if (!telegramOk) {
      console.warn("[call-request] telegram notify failed (check TELEGRAM_BOT_TOKEN/TELEGRAM_CHAT_ID)");
    }
  }

  // Only the winning CRM write issues a browser-local conversion receipt.
  // Never expose a CRM key, phone, submission text or a deterministic hash of them.
  const duplicate = put.result === "skip";
  return NextResponse.json({
    ok: true, cloud: true, telegramOk, duplicate, revision,
    conversionReceipt: !duplicate && !revision ? crypto.randomUUID() : null,
  }, { headers: { "Cache-Control": "no-store" } });
}
