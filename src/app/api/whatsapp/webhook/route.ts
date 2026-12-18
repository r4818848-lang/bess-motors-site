import { NextResponse } from "next/server";
import { cleanEnvValue } from "@/lib/server/supabase-config";
import { verifyWhatsAppWebhookSignature } from "@/lib/server/whatsapp-api";
import { handleWhatsAppWebhook } from "@/lib/server/whatsapp-bot/handler";
import { extractInboxRows, relayModeEnabled, storeInboxRows } from "@/lib/server/whatsapp-relay";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge");

  const verifyToken = cleanEnvValue(process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN);
  if (mode === "subscribe" && token && verifyToken && token === verifyToken && challenge) {
    return new NextResponse(challenge, { status: 200 });
  }

  return NextResponse.json({ ok: false, error: "forbidden" }, { status: 403 });
}

export async function POST(req: Request) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-hub-signature-256");

  if (relayModeEnabled()) {
    // Relay for the AI receptionist: signature is mandatory, nothing is answered from here.
    if (!cleanEnvValue(process.env.WHATSAPP_APP_SECRET)) return NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 });
    if (!verifyWhatsAppWebhookSignature(rawBody, signature)) return NextResponse.json({ ok: false }, { status: 403 });
    let body: Parameters<typeof extractInboxRows>[0];
    try {
      body = JSON.parse(rawBody);
    } catch {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
    try {
      await storeInboxRows(extractInboxRows(body));
      return NextResponse.json({ ok: true });
    } catch (e) {
      console.error("[whatsapp relay]", e instanceof Error ? e.message : e);
      return NextResponse.json({ ok: false }, { status: 500 }); // Meta retries; the primary key drops the duplicate
    }
  }

  if (!verifyWhatsAppWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ ok: false }, { status: 403 });
  }

  try {
    const body = JSON.parse(rawBody) as Parameters<typeof handleWhatsAppWebhook>[0];
    await handleWhatsAppWebhook(body);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[whatsapp webhook]", e);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
