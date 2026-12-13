/** Public website inquiry input: bounded, typed and never trusted as a price. */
const limits = {
  phone: 40, clientName: 160, serviceId: 100, serviceLabel: 6000,
  comment: 10000, vin: 40, vehicleLabel: 180, source: 40, clientRequestId: 128,
  siteLocale: 8, sourceUrl: 2048, plate: 30, make: 90, model: 90,
  desiredDate: 10, desiredTime: 5,
} as const;
type StringKey = keyof typeof limits;
export type WebsiteInquiryBody = Partial<Record<StringKey, string>> & {
  marketing?: unknown;
  services?: { id?: string; label?: string; quantity?: number }[];
};
export function parseWebsiteInquiryBody(value: unknown): WebsiteInquiryBody | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const raw = value as Record<string, unknown>;
  const out: WebsiteInquiryBody = {};
  for (const key of Object.keys(limits) as StringKey[]) {
    const v = raw[key];
    if (v == null) continue;
    if (typeof v !== "string" || v.length > limits[key]) return null;
    out[key] = v.trim();
  }
  if (!out.phone || out.phone.replace(/\D/g, "").length < 9 || out.phone.replace(/\D/g, "").length > 15) return null;
  if (out.desiredDate && !/^\d{4}-\d{2}-\d{2}$/.test(out.desiredDate)) return null;
  if (out.desiredTime && !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(out.desiredTime)) return null;
  if (Boolean(out.desiredDate) !== Boolean(out.desiredTime)) return null;
  if (raw.services != null) {
    if (!Array.isArray(raw.services) || raw.services.length > 40) return null;
    const services: NonNullable<WebsiteInquiryBody["services"]> = [];
    for (const item of raw.services) {
      if (!item || typeof item !== "object" || Array.isArray(item)) return null;
      const { id, label, quantity } = item as Record<string, unknown>;
      if (id != null && (typeof id !== "string" || id.length > 100)) return null;
      if (label != null && (typeof label !== "string" || label.length > 180)) return null;
      if (quantity != null && (typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 1 || quantity > 99)) return null;
      services.push({ id: typeof id === "string" ? id.trim() : undefined, label: typeof label === "string" ? label.trim() : undefined, quantity: typeof quantity === "number" ? quantity : undefined });
    }
    out.services = services;
  }
  out.marketing = raw.marketing;
  return out;
}

/** Limit actual bytes, including requests that omit Content-Length. */
export async function readInquiryJson(req: Request, maxBytes = 48_000): Promise<unknown> {
  const claimed = Number(req.headers.get("content-length") || "0");
  if (Number.isFinite(claimed) && claimed > maxBytes) throw new Error("too_large");
  const reader = req.body?.getReader();
  if (!reader) throw new Error("invalid");
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0, text = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        throw new Error("too_large");
      }
      text += decoder.decode(value, { stream: true });
    }
    return JSON.parse(text + decoder.decode());
  } finally {
    reader.releaseLock();
  }
}
