import { getSupabaseConfig } from "@/lib/server/supabase-config";

/**
 * WhatsApp relay for the BESS AI receptionist.
 * With WHATSAPP_INBOUND_MODE=relay the site does not answer WhatsApp itself: the webhook only checks Meta's
 * signature and stores each inbound message once (primary key = Meta message id) in public.whatsapp_inbox.
 * The receptionist reads the inbox through /api/internal/receptionist and acknowledges what it processed.
 */

type FetchLike = typeof fetch;

export type InboxKind = "message" | "echo";
export type InboxRow = { id: string; kind: InboxKind; phone_number_id: string | null; payload: Record<string, unknown> };

type Change = {
  field?: string;
  value?: {
    metadata?: { phone_number_id?: string; display_phone_number?: string };
    contacts?: { wa_id?: string; profile?: { name?: string } }[];
    messages?: ({ id?: string; from?: string } & Record<string, unknown>)[];
    message_echoes?: ({ id?: string; to?: string } & Record<string, unknown>)[];
  };
};
type Body = { object?: string; entry?: { changes?: Change[] }[] };

export function relayModeEnabled(): boolean {
  return (process.env.WHATSAPP_INBOUND_MODE ?? "").trim().toLowerCase() === "relay";
}

/** One row per inbound message or Coexistence echo. Status updates are ignored. */
export function extractInboxRows(body: Body): InboxRow[] {
  if (body?.object !== "whatsapp_business_account") return [];
  const rows: InboxRow[] = [];
  for (const entry of body.entry ?? []) {
    for (const change of entry.changes ?? []) {
      const v = change.value ?? {};
      const metadata = v.metadata ?? null;
      const phoneNumberId = metadata?.phone_number_id ?? null;
      if (change.field === "messages") {
        for (const m of v.messages ?? []) {
          if (!m?.id) continue;
          const contact = v.contacts?.find((c) => c.wa_id === m.from) ?? v.contacts?.[0] ?? null;
          rows.push({ id: String(m.id), kind: "message", phone_number_id: phoneNumberId, payload: { message: m, contact, metadata } });
        }
      } else if (change.field === "smb_message_echoes") {
        for (const e of v.message_echoes ?? []) {
          if (!e?.id) continue;
          rows.push({ id: `echo:${e.id}`, kind: "echo", phone_number_id: phoneNumberId, payload: { echo: e, metadata } });
        }
      }
    }
  }
  return rows;
}

function rest(path: string): { url: string; headers: Record<string, string> } | null {
  const cfg = getSupabaseConfig();
  if (!cfg) return null;
  return { url: `${cfg.url}/rest/v1/${path}`, headers: { apikey: cfg.key, Authorization: `Bearer ${cfg.key}`, "Content-Type": "application/json" } };
}

/** Store rows; duplicates (Meta retries) are ignored by the primary key. Throws so the webhook answers 500 and Meta retries. */
export async function storeInboxRows(rows: InboxRow[], fetchImpl: FetchLike = fetch): Promise<number> {
  if (!rows.length) return 0;
  const r = rest("whatsapp_inbox?on_conflict=id");
  if (!r) throw new Error("crm_unavailable");
  const res = await fetchImpl(r.url, {
    method: "POST",
    headers: { ...r.headers, Prefer: "return=representation,resolution=ignore-duplicates" },
    body: JSON.stringify(rows),
  });
  if (!res.ok) throw new Error(`inbox_store_${res.status}`);
  const inserted = (await res.json().catch(() => [])) as unknown[];
  return Array.isArray(inserted) ? inserted.length : 0;
}

export type InboxItem = InboxRow & { received_at: string };

/** Unacknowledged rows, oldest first. */
export async function listInbox(limit: number, fetchImpl: FetchLike = fetch): Promise<InboxItem[]> {
  const r = rest(`whatsapp_inbox?select=id,kind,phone_number_id,payload,received_at&done_at=is.null&order=received_at.asc&limit=${Math.min(Math.max(limit, 1), 50)}`);
  if (!r) throw new Error("crm_unavailable");
  const res = await fetchImpl(r.url, { headers: r.headers, cache: "no-store" });
  if (!res.ok) throw new Error(`inbox_list_${res.status}`);
  return (await res.json()) as InboxItem[];
}

const SAFE_ID = /^[A-Za-z0-9:._=+\-]{1,200}$/;

/** Mark rows as processed by the receptionist. */
export async function ackInbox(ids: string[], fetchImpl: FetchLike = fetch): Promise<number> {
  const clean = [...new Set(ids)].filter((id) => SAFE_ID.test(id)).slice(0, 100);
  if (!clean.length) return 0;
  const list = clean.map((id) => `"${id}"`).join(",");
  const r = rest(`whatsapp_inbox?id=in.(${encodeURIComponent(list)})&done_at=is.null`);
  if (!r) throw new Error("crm_unavailable");
  const res = await fetchImpl(r.url, {
    method: "PATCH",
    headers: { ...r.headers, Prefer: "return=representation" },
    body: JSON.stringify({ done_at: new Date().toISOString() }),
  });
  if (!res.ok) throw new Error(`inbox_ack_${res.status}`);
  const rows = (await res.json().catch(() => [])) as unknown[];
  return Array.isArray(rows) ? rows.length : 0;
}
