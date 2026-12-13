import { getPriceItem, isPublicPriceItem } from "@/lib/price-list";
import { TIRE_PUBLIC_RIM_SIZES } from "@/lib/tire-quick-book";
import { TIRE_PROMO_EXTRAS } from "@/lib/tire-promo-prices";
import { getEffectiveUnitPrice } from "@/lib/site-promo-pricing";

export const MAINTENANCE_ESTIMATE_IDS = ["oil_filter", "air_filter", "cabin_filter", "fuel_filter"] as const;
export type MaintenanceEstimateId = (typeof MAINTENANCE_ESTIMATE_IDS)[number];
export type StorageChoice = "none" | "loose" | "rims";
export type TyreEstimateInput = {
  rim: string;
  wheels: number;
  runFlat: number;
  tpms: number;
  disposal: number;
  storage: StorageChoice;
};

export function publicEstimatePrice(id: string): number | null {
  const item = getPriceItem(id);
  return item && isPublicPriceItem(item) && item.unit !== "free" ? getEffectiveUnitPrice(item) : null;
}

// A set has its own tariff. Never divide it by four to invent single-wheel prices.
export function tyreEstimate(input: TyreEstimateInput) {
  if (!(TIRE_PUBLIC_RIM_SIZES as readonly string[]).includes(input.rim) ||
      input.wheels !== 4 ||
      ![input.runFlat, input.tpms, input.disposal].every(n => Number.isInteger(n) && n >= 0 && n <= input.wheels) ||
      !["none", "loose", "rims"].includes(input.storage)) return null;
  const base = publicEstimatePrice("tire_change_" + input.rim.toLowerCase());
  if (base === null) return null;
  const runFlat = input.runFlat * TIRE_PROMO_EXTRAS.runFlatPerWheelZl;
  const tpms = input.tpms * TIRE_PROMO_EXTRAS.tpmsPerWheelZl;
  const disposal = input.disposal * TIRE_PROMO_EXTRAS.disposalPerWheelZl;
  const storage = input.storage === "loose" ? TIRE_PROMO_EXTRAS.storageLooseSeasonZl :
    input.storage === "rims" ? TIRE_PROMO_EXTRAS.storageRimsSeasonZl : 0;
  return { base, runFlat, tpms, disposal, storage, total: base + runFlat + tpms + disposal + storage };
}

export function maintenanceEstimate(ids: readonly string[]) {
  const lines = [...new Set(ids)]
    .filter(id => (MAINTENANCE_ESTIMATE_IDS as readonly string[]).includes(id))
    .flatMap(id => {
      const item = getPriceItem(id);
      const price = publicEstimatePrice(id);
      return item && price !== null && item.unit === "fixed" ? [{ id, item, price }] : [];
    });
  return { lines, total: lines.reduce((sum, line) => sum + line.price, 0) };
}
