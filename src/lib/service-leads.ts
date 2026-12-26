import { calcLineTotal, includedSuspensionIndex } from "@/lib/booking-cart";
import { getPriceItem } from "@/lib/price-list";
import type { CallRequest, Database, LeadContact, LeadNoticeRecipient, LeadStatus, ServiceLead, SiteLocale } from "@/lib/store";
import { warsawParts } from "@/lib/workshop-schedule";

const LOCALES: SiteLocale[] = ["pl", "uk", "ru", "en"];

export function normalizeSiteLocale(value: unknown): SiteLocale {
  const raw = String(value ?? "").trim().toLowerCase();
  if (raw === "ua") return "uk";
  return LOCALES.includes(raw as SiteLocale) ? (raw as SiteLocale) : "pl";
}

export function siteLocaleLabel(locale: SiteLocale | undefined): string {
  const value = locale ?? "pl";
  return value.toUpperCase();
}

export function missingText(value: string | undefined): string {
  const text = (value ?? "").trim();
  return text || "Не указано";
}

export function quoteService(id: string | undefined, fallbackLabel: string): {
  id?: string;
  label: string;
  priceText: string;
} {
  const label = fallbackLabel.trim();
  const item = id ? getPriceItem(id) : undefined;
  if (!item || !Number.isFinite(item.basePrice) || item.basePrice <= 0) {
    return { id, label: label || "Не указано", priceText: "требует расчёта" };
  }
  return {
    id,
    label: item.nameRu || label || "Не указано",
    priceText: `${item.priceFrom ? "от " : ""}${item.basePrice} zł`,
  };
}

export function quoteSubmittedLine(
  id: string | undefined,
  label: string,
  quantity?: number
): { id?: string; label: string; priceText: string } {
  const item = id ? getPriceItem(id) : undefined;
  const name = label.trim() || item?.nameRu || "Не указано";
  if (!item) return { id, label: name, priceText: "требует расчёта" };
  if (item.unit === "free") return { id: item.id, label: name, priceText: "0 zł" };
  const qty = Math.max(item.minQty ?? 1, Math.min(item.maxQty ?? 99, quantity && quantity > 0 ? quantity : 1));
  const amount = calcLineTotal(item, qty);
  if (!Number.isFinite(amount) || amount <= 0) return { id: item.id, label: name, priceText: "требует расчёта" };
  return { id: item.id, label: name, priceText: `${item.priceFrom ? "от " : ""}${amount} zł` };
}

export function totalQuote(services: { priceText: string }[]): string {
  if (!services.length) return "требует расчёта";
  if (services.some((item) => item.priceText === "требует расчёта")) return "требует расчёта";
  const amounts = services.map((item) => {
    const match = /(\d+(?:[.,]\d+)?)/.exec(item.priceText);
    return match ? Number(match[1].replace(",", ".")) : NaN;
  });
  if (amounts.some((amount) => !Number.isFinite(amount))) return "требует расчёта";
  const prefix = services.some((item) => item.priceText.startsWith("от ")) ? "от " : "";
  return `${prefix}${amounts.reduce((sum, amount) => sum + amount, 0)} zł`;
}

export function splitName(fullName: string): { firstName: string; lastName: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return { firstName: "", lastName: "" };
  return { firstName: parts[0] ?? "", lastName: parts.slice(1).join(" ") };
}

export type IncomingLead = {
  inquiryServiceKey?: string;
  id?: string;
  clientRequestId?: string;
  phone: string;
  name?: string;
  make?: string;
  model?: string;
  plate?: string;
  vin?: string;
  serviceId?: string;
  serviceLabel?: string;
  comment?: string;
  desiredDate?: string;
  desiredTime?: string;
  services?: { id?: string; label?: string; quantity?: number }[];
  siteLocale?: unknown;
  source?: string;
  sourceUrl?: string;
  marketing?: ServiceLead["marketing"];
  now?: Date;
};

const OPEN_LEAD_WINDOW_MS = 24 * 60 * 60 * 1000;
export const LEAD_NOTICE_LEASE_MS = 2 * 60 * 1000;
const LEAD_NOTICE_RETRY_MS = 24 * 60 * 60 * 1000;
const LEAD_NOTICE_MAX_ATTEMPTS = 5;

export function leadNoticeEventId(leadId: string): string {
  return `lead-notice:${leadId}`;
}

function normalizedVin(value: string | undefined): string {
  const vin = (value ?? "").replace(/\s/g, "").toUpperCase();
  return vin.length === 17 ? vin : "";
}

function serviceLabelOf(lead: ServiceLead): string {
  return lead.services[0]?.label ?? "";
}

function inquiryClosed(lead: ServiceLead): boolean {
  return lead.status === "declined" || lead.status === "done" || lead.status === "booked";
}

/** An open inquiry can absorb a retry. A closed or day-old row does not block the next one. */
function inquiryCurrent(lead: ServiceLead, now: Date): boolean {
  if (inquiryClosed(lead)) return false;
  const age = now.getTime() - Date.parse(lead.createdAt);
  return Number.isFinite(age) && age >= 0 && age <= OPEN_LEAD_WINDOW_MS;
}

// A browser may reuse its request ID after the customer edits the form.
// Compare the submitted service details as well as the editable fields. Keep
// attribution, page URL and locale out of retry detection.
function serviceKey(input: IncomingLead): string {
  return JSON.stringify([
    input.serviceId ?? "", input.serviceLabel?.trim() ?? "",
    (input.services ?? []).map(s => [s.id ?? "", s.label?.trim() ?? "", s.quantity ?? 1]),
  ]);
}

function sameVehicleAndSource(lead: ServiceLead, input: IncomingLead): boolean {
  return lead.phone === input.phone && lead.source === (input.source || "website")
    && lead.vin === normalizedVin(input.vin)
    && (lead.make || "") === (input.make || "") && (lead.model || "") === (input.model || "")
    && (lead.plate || "") === (input.plate || "");
}

function sameLead(lead: ServiceLead, input: IncomingLead, now: Date): boolean {
  if (input.inquiryServiceKey !== undefined) {
    if (!inquiryCurrent(lead, now) || !sameVehicleAndSource(lead, input) || lead.appointmentId) return false;
    const names = splitName(input.name ?? "");
    const sameServices = lead.inquiryServiceKey !== undefined
      ? lead.inquiryServiceKey === input.inquiryServiceKey
      : !input.services?.length && lead.services.length === 1 &&
        lead.services[0]?.id === input.serviceId &&
        serviceLabelOf(lead) === quoteService(input.serviceId, input.serviceLabel ?? "").label;
    return sameServices && lead.firstName === names.firstName && lead.lastName === names.lastName
      && (lead.comment ?? "") === (input.comment?.trim() ?? "")
      && (lead.desiredDate ?? "") === (input.desiredDate ?? "")
      && (lead.desiredTime ?? "") === (input.desiredTime ?? "");
  }
  const requestHit =
    Boolean(input.clientRequestId && lead.clientRequestId === input.clientRequestId) ||
    Boolean(input.id && (lead.id === input.id || lead.clientRequestId === input.id));
  if (requestHit) return lead.phone === input.phone && inquiryCurrent(lead, now);
  if (!inquiryCurrent(lead, now)) return false;
  const vin = normalizedVin(input.vin);
  const label = (input.serviceLabel ?? input.services?.[0]?.label ?? "").trim();
  const existingLabel = serviceLabelOf(lead);
  return (
    lead.phone === input.phone &&
    lead.source === (input.source || "website") &&
    (!vin || !lead.vin || vin === lead.vin) &&
    (!label || !existingLabel || label === existingLabel)
  );
}

function openInquiryId(db: Database, input: IncomingLead, now: Date): string {
  const base = websiteInquiryId(input, now);
  const taken = (db.leads ?? []).filter((lead) => lead.id === base || lead.id.startsWith(`${base}-`));
  const open = taken.find((lead) => sameLead(lead, input, now));
  if (open) return open.id;
  let candidate = base;
  let n = 2;
  while (taken.some((lead) => lead.id === candidate)) {
    candidate = `${base}-${n}`;
    n += 1;
  }
  return candidate;
}

/** Stable id for one open request, including two POSTs that have not seen each other yet. */
export function websiteInquiryId(input: IncomingLead, now: Date): string {
  if (input.id) return input.id;
  const day = warsawParts(now).dateKey;
  const raw = [
    input.phone,
    input.source || "website",
    normalizedVin(input.vin),
    JSON.stringify([serviceKey(input), splitName(input.name ?? ""), input.make ?? "", input.model ?? "",
      input.plate ?? "", input.comment?.trim() ?? "", input.desiredDate ?? "", input.desiredTime ?? ""]),
    day,
  ].join("|");
  let hash = 2166136261;
  for (let i = 0; i < raw.length; i++) {
    hash ^= raw.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `lead-${(hash >>> 0).toString(16).padStart(8, "0")}-${day.replace(/-/g, "")}`;
}

/** Save one lead. A repeated request returns the existing row. */
export function upsertWebsiteLead(db: Database, input: IncomingLead): { lead: ServiceLead; created: boolean } {
  const now = input.now ?? new Date();
  db.leads = db.leads ?? [];
  const existing = db.leads.find((lead) => sameLead(lead, input, now));
  if (existing) return { lead: existing, created: false };

  const baseId = input.id || input.clientRequestId || `lead-${now.getTime()}`;
  let id = baseId;
  let suffix = 2;
  while (db.leads.some((lead) => lead.id === id)) {
    id = `${baseId}-${suffix}`;
    suffix += 1;
  }
  const names = splitName(input.name ?? "");
  const services = input.services?.length
    ? input.services.map((item) => quoteSubmittedLine(item.id, item.label ?? "", item.quantity))
    : input.serviceId || input.serviceLabel
      ? [quoteService(input.serviceId, input.serviceLabel ?? "")]
      : [];
  const included = includedSuspensionIndex(services.map(service => service.id), now);
  if (included >= 0 && services[included] && (input.services?.[included]?.quantity ?? 1) === 1) {
    services[included]!.priceText = "0 zł";
  }
  const lead: ServiceLead = {
    id,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    firstName: names.firstName,
    lastName: names.lastName,
    phone: input.phone,
    make: input.make ?? "",
    model: input.model ?? "",
    plate: input.plate ?? "",
    vin: (input.vin ?? "").replace(/\s/g, "").toUpperCase().length === 17
      ? (input.vin ?? "").replace(/\s/g, "").toUpperCase()
      : "",
    services,
    totalText: totalQuote(services),
    comment: input.comment?.trim() || undefined,
    desiredDate: input.desiredDate ?? "",
    desiredTime: input.desiredTime ?? "",
    siteLocale: normalizeSiteLocale(input.siteLocale),
    source: input.source || "website",
    sourceUrl: input.sourceUrl || "",
    marketing: input.marketing,
    status: "new",
    managerId: "",
    contacts: [],
    clientRequestId: input.clientRequestId || input.id,
    inquiryServiceKey: input.inquiryServiceKey,
    notifyEventId: leadNoticeEventId(id),
    notifyStatus: "pending",
    notifyAttempts: 0,
  };
  lead.notifyEventId = leadNoticeEventId(lead.id);
  db.leads.push(lead);
  return { lead, created: true };
}

export type LeadNoticeClaim = { chatId: string; token: string };

export function leadNoticeLeaseActive(lead: ServiceLead, now: Date): boolean {
  const rows = lead.notifyRecipients ?? [];
  if (rows.length > 0) return rows.some((row) => recipientLeaseActive(row, now));
  if (lead.notifyStatus !== "sending") return false;
  const age = now.getTime() - Date.parse(lead.updatedAt);
  return Number.isFinite(age) && age >= 0 && age < LEAD_NOTICE_LEASE_MS;
}

function recipientLeaseActive(row: LeadNoticeRecipient, now: Date): boolean {
  if (row.status !== "sending" || !row.leaseUntil) return false;
  const until = Date.parse(row.leaseUntil);
  return Number.isFinite(until) && until > now.getTime();
}

function newClaimToken(): string {
  const cryptoApi = globalThis.crypto;
  if (cryptoApi?.randomUUID) return cryptoApi.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

function touchLead(lead: ServiceLead, now: Date): void {
  const previous = Date.parse(lead.updatedAt);
  const next = Number.isFinite(previous) ? Math.max(now.getTime(), previous + 1) : now.getTime();
  lead.updatedAt = new Date(next).toISOString();
}

function refreshLeadNotice(lead: ServiceLead, now: Date): void {
  const rows = lead.notifyRecipients ?? [];
  lead.notifyEventId = leadNoticeEventId(lead.id);
  lead.notifyAttempts = rows.reduce((max, row) => Math.max(max, row.attempts), 0);
  if (rows.length === 0) return;
  if (rows.every((row) => row.status === "sent")) lead.notifyStatus = "sent";
  else if (rows.some((row) => recipientLeaseActive(row, now))) lead.notifyStatus = "sending";
  else lead.notifyStatus = "pending";
  touchLead(lead, now);
}

function noticeStillOpen(lead: ServiceLead, now: Date): boolean {
  const age = now.getTime() - Date.parse(lead.createdAt);
  return Number.isFinite(age) && age >= 0 && age <= LEAD_NOTICE_RETRY_MS;
}

/** Reserve delivery for each admin chat that has not been sent. A live lease is left alone. */
export function claimLeadNotice(lead: ServiceLead, now: Date, chatIds: string[]): LeadNoticeClaim[] {
  if (!noticeStillOpen(lead, now)) return [];
  // A lead already marked sent before per-chat rows existed must not be opened again.
  if ((lead.notifyRecipients ?? []).length === 0 && lead.notifyStatus === "sent") return [];
  const wanted = [...new Set(chatIds.map((id) => id.trim()).filter(Boolean))];
  if (wanted.length === 0) return [];
  lead.notifyRecipients = lead.notifyRecipients ?? [];
  const claims: LeadNoticeClaim[] = [];
  for (const chatId of wanted) {
    let row = lead.notifyRecipients.find((item) => item.chatId === chatId);
    if (!row) {
      row = { chatId, status: "pending", attempts: 0, claimToken: "" };
      lead.notifyRecipients.push(row);
    }
    if (row.status === "sent") continue;
    if (recipientLeaseActive(row, now)) continue;
    if (row.attempts >= LEAD_NOTICE_MAX_ATTEMPTS) continue;
    row.claimToken = newClaimToken();
    row.status = "sending";
    row.attempts += 1;
    row.leaseUntil = new Date(now.getTime() + LEAD_NOTICE_LEASE_MS).toISOString();
    claims.push({ chatId, token: row.claimToken });
  }
  refreshLeadNotice(lead, now);
  return claims;
}

/** Apply a result only when the token is still the current claim. A stale attempt cannot finish a newer one. */
export function completeLeadNotice(
  lead: ServiceLead,
  chatId: string,
  token: string,
  delivered: boolean,
  now: Date,
  messageId?: number,
  error?: string
): "applied" | "stale" {
  const row = (lead.notifyRecipients ?? []).find((item) => item.chatId === chatId);
  if (!row || !token || row.claimToken !== token) return "stale";
  if (row.status === "sent") return "applied";
  if (delivered) {
    row.status = "sent";
    row.sentAt = now.toISOString();
    row.leaseUntil = undefined;
    row.lastError = undefined;
    if (messageId != null) row.messageId = messageId;
  } else {
    row.status = "pending";
    row.leaseUntil = undefined;
    row.lastError = error?.trim() || "telegram_send_failed";
  }
  refreshLeadNotice(lead, now);
  return "applied";
}

export type WebsiteInquiryInput = IncomingLead & {
  serviceId?: string;
  serviceLabel?: string;
  comment?: string;
  priority?: "normal" | "urgent";
};

/** One open inquiry: one lead, one call request, and at most one reserved notification. */
export function acceptWebsiteInquiry(
  db: Database,
  input: WebsiteInquiryInput,
  now = input.now ?? new Date(),
  chatIds: string[] = []
): { lead: ServiceLead; created: boolean; callCreated: boolean; decision: "send" | "skip"; claims: LeadNoticeClaim[] } {
  const request = { ...input, inquiryServiceKey: serviceKey(input) };
  const prior = input.clientRequestId && (db.leads ?? []).find(row =>
    row.clientRequestId === input.clientRequestId && !row.appointmentId && inquiryCurrent(row, now)
    && sameVehicleAndSource(row, request) && row.inquiryServiceKey === request.inquiryServiceKey);
  const saved = upsertWebsiteLead(db, { ...request, id: openInquiryId(db, request, now), now });
  if (saved.created && prior) saved.lead.revisionOf = prior.revisionOf ?? prior.id;
  db.callRequests = db.callRequests ?? [];
  const callId = `call-${saved.lead.id}`;
  const callExists = db.callRequests.some((call) => call.id === callId);
  if (!callExists && saved.created) {
    const call: CallRequest = {
      id: callId,
      phone: input.phone,
      clientName: input.name?.trim() || undefined,
      serviceId: input.serviceId ?? "",
      serviceLabel: input.serviceLabel ?? serviceLabelOf(saved.lead),
      comment: input.comment ?? "",
      userId: "guest",
      status: "needs_call",
      source: "website",
      createdAt: now.toISOString(),
      priority: input.priority ?? "normal",
      // A form name (e.g. contacts_form) is not a marketing acquisition channel.
      marketing: input.marketing,
    };
    db.callRequests.push(call);
  }
  const claims = saved.created ? claimLeadNotice(saved.lead, now, chatIds) : [];
  return {
    lead: saved.lead,
    created: saved.created,
    callCreated: saved.created && !callExists,
    decision: claims.length > 0 ? "send" : "skip",
    claims,
  };
}

export type LeadAction = "confirm_call" | "confirm_sms" | "no_answer" | "callback" | "decline" | "done" | "booked";

export function applyLeadAction(lead: ServiceLead, action: LeadAction, now: Date, managerId = ""): void {
  lead.updatedAt = now.toISOString();
  if (managerId) lead.managerId = managerId;
  const push = (kind: LeadContact["kind"]) => {
    lead.contacts = [
      ...(lead.contacts ?? []),
      { id: `contact-${now.getTime()}-${kind}`, kind, at: now.toISOString(), managerId: managerId || undefined },
    ];
  };
  if (action === "confirm_call" || action === "confirm_sms") {
    if (lead.status === "new") lead.status = "processing";
    push(action === "confirm_sms" ? "sms" : "call");
    return;
  }
  if (action === "no_answer") {
    lead.status = "no_answer";
    push("no_answer");
    return;
  }
  if (action === "callback") {
    lead.status = "processing";
    push("callback");
    return;
  }
  if (action === "decline") {
    lead.status = "declined";
    push("decline");
    return;
  }
  if (action === "done") {
    lead.status = "done";
    push("done");
    return;
  }
  lead.status = "booked";
  push("booked");
}

export function leadStatusLabel(status: LeadStatus): string {
  const labels: Record<LeadStatus, string> = {
    new: "Новые",
    processing: "В обработке",
    booked: "Записаны",
    no_answer: "Не дозвонились",
    declined: "Отказались",
    done: "Обработанные",
  };
  return labels[status];
}

/** Telegram uses HTML parse mode. Treat all CRM/website values as text. */
export function telegramText(value: string | undefined, max = 180): string {
  const raw = (value ?? "").trim() || "Не указано";
  const safe = raw.slice(0, max).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return safe + (raw.length > max ? "…" : "");
}

function leadField(value?: string): string {
  const s = value?.trim() ?? "";
  return /^(?:не указан[оа]?|brak|n\/a|null|undefined|[-—])$/i.test(s) ? "" : s;
}

export function formatLeadMessage(lead: ServiceLead, title = "Новая заявка"): string {
  const join = (...parts: (string | undefined)[]) => parts.map(leadField).filter(Boolean).join(" ");
  const car = join(lead.make, lead.model);
  const phone = leadField(lead.phone);
  const name = join(lead.firstName, lead.lastName);
  const digits = name.replace(/\D/g, "");
  const generated = /^(?:klient|клиент|client)?[ +()\d-]*$/i.test(name)
    && (!digits || phone.replace(/\D/g, "").endsWith(digits));
  const lines = ["<b>" + telegramText(title, 60) + "</b>"];
  if (lead.revisionOf) lines.push("Уточнение к открытой заявке. Сверьте изменения перед подтверждением.");
  const field = (label: string, value?: string, limit = 120) => {
    const clean = leadField(value);
    if (clean) lines.push(label + " · " + telegramText(clean, limit));
  };
  if (!generated && name.toLowerCase() !== car.toLowerCase()) field("👤", name);
  field("📞", phone, 40);
  field("🚗", car);
  field("Госномер", lead.plate, 25);
  if (leadField(lead.vin)) lines.push("VIN · <code>" + telegramText(lead.vin, 40) + "</code>");
  const date = leadField(lead.desiredDate).replace(/^(\d{4})-(\d{2})-(\d{2})$/, "$3.$2.$1");
  field("🗓 Желаемое время", join(date, lead.desiredTime));
  const items = lead.services.filter(item => leadField(item.label));
  if (items.length) lines.push("", "<b>Услуги</b>");
  for (const item of items.slice(0, 8)) {
    const price = leadField(item.priceText);
    lines.push("• " + telegramText(item.label, 100) + (price ? " — " + telegramText(price, 40) : ""));
  }
  if (items.length > 8) lines.push("… Остальные позиции в CRM");
  if (items.length > 1 || (items.length === 1 && !leadField(items[0].priceText))) {
    field("Предварительно", lead.totalText, 60);
  }
  const note = leadField(lead.comment).split(/[|\n]/).map(s => s.trim()).filter(s => {
    if (!leadField(s) || /^Szybka rezerwacja [—-] klient podał tylko telefon$/i.test(s)) return false;
    if (/^(?:PROMO BessMotors:|\[RAZEM:[^\]]+\]$)/i.test(s)) return false;
    if (s === "VIN: " + lead.vin || s === "Pojazd: " + car) return false;
    return !items.some(item => s === item.label ||
      (s.startsWith(item.label + ":") && /^:\s*(?:od |от )?\d+(?:[.,]\d+)?\s*zł$/i.test(s.slice(item.label.length))));
  }).join("\n");
  if (note) lines.push("", "<b>Комментарий</b>", telegramText(note, 1500) + (note.length > 1500 ? " (полный текст в CRM)" : ""));
  return lines.join("\n");
}
