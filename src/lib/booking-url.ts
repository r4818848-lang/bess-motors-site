import { getPriceItem, isPublicPriceItem, type PriceListItem } from "@/lib/price-list";
import { defaultQuantity } from "@/lib/booking-cart";
import type { ServiceId } from "@/lib/services-catalog";
import { getServicePackage } from "@/lib/service-packages";
import { serviceBasePriceId } from "@/lib/service-price-map";
import type { SubmissionSnapshot } from "@/lib/submission-thank-you";
import { saveSubmissionSnapshot } from "@/lib/submission-thank-you";

export type BookingUrlParams = {
  items: string[];
  plate?: string;
  serviceId?: string;
  packageId?: string;
  quantities: Record<string, number>;
};

/** Parse ?items=... &service=diagnostic &plate=WA123 &package=to_standard */
export function parseBookingParamsFromSearch(search: string): BookingUrlParams {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const items = parseBookingItemsFromSearch(search);
  const plate = params.get("plate")?.trim().toUpperCase();
  const packageId = params.get("package")?.trim();
  const pkg = packageId ? getServicePackage(packageId) : undefined;
  if (pkg) {
    for (const id of pkg.priceItemIds) {
      if (!items.includes(id)) items.push(id);
    }
  }
  const serviceRaw = params.get("service")?.trim() as ServiceId | undefined;
  let serviceId: string | undefined;
  if (serviceRaw && serviceBasePriceId[serviceRaw]) {
    const priceId = serviceBasePriceId[serviceRaw];
    if (priceId && !items.includes(priceId)) {
      items.push(priceId);
    }
    serviceId = serviceRaw;
  }
  const publicItems = [...new Set(items.map(id => getPriceItem(id)).filter((item): item is PriceListItem => !!item && isPublicPriceItem(item)).map(item => item.id))];
  const quantities: Record<string, number> = {};
  for (const entry of (params.get("qty") ?? "").slice(0, 3000).split(",")) {
    const [id, raw] = entry.split(":");
    const item = getPriceItem(id);
    if (!item || !publicItems.includes(item.id) || !/^\d{1,2}$/.test(raw ?? "")) continue;
    quantities[item.id] = normalizedEstimateQuantity(item, Number(raw));
  }
  return { items: publicItems, plate: plate || undefined, serviceId, packageId: pkg?.id, quantities };
}

/** Parse ?items=oil_filter,brake_pads_front from URL */
export function parseBookingItemsFromSearch(search: string): string[] {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const raw = params.get("items") ?? params.get("services") ?? "";
  if (!raw.trim()) return [];
  return [...new Set(raw.slice(0, 6000)
    .split(",")
    .map((s) => getPriceItem(s.trim()))
    .filter((item): item is PriceListItem => !!item && isPublicPriceItem(item))
    .map(item => item.id))];
}

export function buildBookingUrl(itemIds: string[], base = "/booking"): string {
  const valid = [...new Set(itemIds.map(getPriceItem).filter((item): item is PriceListItem => !!item && isPublicPriceItem(item)).map(item => item.id))];
  if (!valid.length) return base;
  return `${base}?items=${valid.join(",")}`;
}

/** Both the public calculator and booking use the same validated quantities. */
export function normalizedEstimateQuantity(item: PriceListItem, value: number): number {
  const variable = ["per_cylinder", "per_wheel", "per_100g"].includes(item.unit);
  if (!variable) return Math.max(item.minQty ?? 1, defaultQuantity(item));
  const n = Number.isFinite(value) ? Math.round(value) : defaultQuantity(item);
  return Math.max(item.minQty ?? 1, Math.min(item.maxQty ?? 99, n));
}

export function buildBookingEstimateUrl(entries: { itemId: string; quantity: number }[]): string {
  const valid = entries.flatMap(entry => {
    const item = getPriceItem(entry.itemId);
    return item && isPublicPriceItem(item) ? [{ item, quantity: normalizedEstimateQuantity(item, entry.quantity) }] : [];
  });
  const href = buildBookingUrl(valid.map(row => row.item.id));
  const nonDefault = valid.filter(row => row.quantity !== normalizedEstimateQuantity(row.item, defaultQuantity(row.item)));
  return nonDefault.length ? href + "&qty=" + nonDefault.map(row => row.item.id + ":" + row.quantity).join(",") : href;
}

export const LAST_BOOKING_STORAGE_KEY = "bess-last-booking";

/** @deprecated Use SubmissionSnapshot from submission-thank-you */
export type LastBookingSnapshot = Pick<
  SubmissionSnapshot,
  "date" | "time" | "clientFirstName" | "clientLastName" | "clientPhone" | "estimatedTotal" | "serviceLabels"
> & { clientName?: string };

export function saveLastBooking(snapshot: LastBookingSnapshot): void {
  const nameParts = snapshot.clientName?.trim().split(/\s+/) ?? [];
  saveSubmissionSnapshot({
    kind: "booking",
    submittedAt: new Date().toISOString(),
    clientFirstName: snapshot.clientFirstName ?? nameParts[0],
    clientLastName: snapshot.clientLastName ?? nameParts.slice(1).join(" "),
    clientPhone: snapshot.clientPhone ?? "",
    date: snapshot.date,
    time: snapshot.time,
    estimatedTotal: snapshot.estimatedTotal,
    serviceLabels: snapshot.serviceLabels,
  });
}

export function loadLastBooking(): LastBookingSnapshot | null {
  return null;
}
