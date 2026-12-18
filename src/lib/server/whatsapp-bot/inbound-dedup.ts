import { getSupabaseConfig } from "@/lib/server/supabase-config";

export type ClaimResult = "new" | "duplicate" | "unavailable";

type FetchLike = typeof fetch;

/**
 * Claim a WhatsApp message id before handling it. Meta retries webhooks, so the same
 * wamid can arrive several times; only the first claim returns "new".
 * "unavailable" (no Supabase / table not migrated yet) keeps the previous behaviour: handle it.
 */
export async function claimWhatsAppMessage(id: string, fetchImpl: FetchLike = fetch): Promise<ClaimResult> {
  const cfg = getSupabaseConfig();
  if (!cfg || !id) return "unavailable";
  try {
    const res = await fetchImpl(`${cfg.url}/rest/v1/whatsapp_inbound_messages?on_conflict=id`, {
      method: "POST",
      headers: {
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
        "Content-Type": "application/json",
        Prefer: "return=representation,resolution=ignore-duplicates",
      },
      body: JSON.stringify({ id }),
    });
    if (!res.ok) {
      console.warn("[whatsapp] dedup claim failed", res.status);
      return "unavailable";
    }
    const rows = (await res.json()) as unknown[];
    return Array.isArray(rows) && rows.length > 0 ? "new" : "duplicate";
  } catch (e) {
    console.warn("[whatsapp] dedup claim error", e instanceof Error ? e.message : e);
    return "unavailable";
  }
}

/** Handling failed: drop the claim so Meta's retry is processed. */
export async function releaseWhatsAppMessage(id: string, fetchImpl: FetchLike = fetch): Promise<void> {
  const cfg = getSupabaseConfig();
  if (!cfg || !id) return;
  try {
    await fetchImpl(`${cfg.url}/rest/v1/whatsapp_inbound_messages?id=eq.${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: { apikey: cfg.key, Authorization: `Bearer ${cfg.key}`, Prefer: "return=minimal" },
    });
  } catch {
    /* the claim stays; the message will not be retried automatically */
  }
}
