import { oilBrakePromoActive } from "./oil-brake-promo";
import {
  getPriceItem,
  type PriceListItem,
  type PriceUnit,
} from "./price-list";
import { getTranslations } from "./i18n/translations";
import type { Locale } from "./i18n/types";
import { fillTemplate } from "./i18n/locale-utils";
import {
  getCompareAtUnitPrice,
  getEffectiveUnitPrice,
} from "./site-promo-pricing";

export interface CartLineParams {
  cylinders?: number;
  wheels?: number;
  grams100?: number;
}

export interface CartLine {
  id: string;
  itemId: string;
  label: string;
  unit: PriceUnit;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  priceFrom: boolean;
  isFree: boolean;
  params?: CartLineParams;
}

export function defaultQuantity(item: PriceListItem): number {
  if (item.unit === "per_cylinder") return 4;
  if (item.unit === "per_wheel") return 4;
  if (item.unit === "per_100g") return 5;
  return 1;
}

export function calcLineTotal(
  item: PriceListItem,
  quantity: number
): number {
  if (item.unit === "free") return 0;
  const q = Math.max(item.minQty ?? 1, quantity);
  return getEffectiveUnitPrice(item) * q;
}

export function buildCartLine(
  item: PriceListItem,
  label: string,
  quantity: number
): CartLine {
  const q = Math.max(item.minQty ?? 1, Math.min(item.maxQty ?? 99, quantity));
  const lineTotal = calcLineTotal(item, q);
  return {
    id: `${item.id}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    itemId: item.id,
    label,
    unit: item.unit,
    quantity: q,
    unitPrice: getEffectiveUnitPrice(item),
    lineTotal,
    priceFrom: !!item.priceFrom && item.unit !== "free",
    isFree: item.unit === "free",
    params:
      item.unit === "per_cylinder"
        ? { cylinders: q }
        : item.unit === "per_wheel"
          ? { wheels: q }
          : item.unit === "per_100g"
            ? { grams100: q }
            : undefined,
  };
}

/** One complimentary check with an oil change. Never trust a browser-supplied price. */
export function includedSuspensionIndex(ids: readonly (string | undefined)[], now = new Date()): number {
  return ids.includes("oil_filter") && oilBrakePromoActive(now) ? ids.indexOf("suspension_diag") : -1;
}

export function priceOilBundle(lines: CartLine[], now = new Date()): CartLine[] {
  const index = includedSuspensionIndex(lines.map(l => l.itemId), now);
  if (index < 0 || lines[index]?.quantity !== 1) return lines;
  return lines.map((line, i) => i === index
    ? { ...line, unitPrice: 0, lineTotal: 0, isFree: true, priceFrom: false }
    : line);
}

export function cartSubtotal(lines: CartLine[]): number {
  return lines.reduce((s, l) => s + l.lineTotal, 0);
}

export function cartHasFromPrices(lines: CartLine[]): boolean {
  return lines.some((l) => l.priceFrom && !l.isFree);
}

export function formatPln(amount: number): string {
  return `${amount.toFixed(2)} zł`;
}

export function quantityLabel(
  item: PriceListItem,
  qty: number,
  locale: Locale
): string {
  const c = getTranslations(locale).priceCart;
  if (item.unit === "per_cylinder") {
    return fillTemplate(c.cylinderQty, { qty });
  }
  if (item.unit === "per_wheel") {
    return fillTemplate(c.wheelQty, { qty });
  }
  if (item.unit === "per_100g") {
    return fillTemplate(c.gramsQty, { qty: qty * 100 });
  }
  return qty > 1 ? `×${qty}` : "";
}

export function unitPriceHint(item: PriceListItem, locale: Locale): string {
  const c = getTranslations(locale).priceCart;
  if (item.unit === "free") {
    return c.free;
  }
  const from = item.priceFrom ? c.fromPrefix : "";
  const price = getEffectiveUnitPrice(item);
  if (item.unit === "per_cylinder") {
    return `${from}${price} zł / ${c.perCylinder}`;
  }
  if (item.unit === "per_wheel") {
    return `${from}${price} zł / ${c.perWheel}`;
  }
  if (item.unit === "per_100g") {
    return `${from}${price} zł / ${c.per100g}`;
  }
  return `${from}${price} zł`;
}

export function compareAtUnitPriceHint(item: PriceListItem, locale: Locale): string | null {
  const compareAt = getCompareAtUnitPrice(item);
  if (compareAt == null) return null;
  const c = getTranslations(locale).priceCart;
  const from = item.priceFrom ? c.fromPrefix : "";
  if (item.unit === "per_cylinder") {
    return `${from}${compareAt} zł / ${c.perCylinder}`;
  }
  if (item.unit === "per_wheel") {
    return `${from}${compareAt} zł / ${c.perWheel}`;
  }
  if (item.unit === "per_100g") {
    return `${from}${compareAt} zł / ${c.per100g}`;
  }
  return `${from}${compareAt} zł`;
}

/** A disc set already includes the pads on that axle. */
export function coveredBrakePads(id: string) {
  if (id === "brake_disc_front") return "brake_pads_front";
  if (id === "brake_disc_rear") return "brake_pads_rear";
  return undefined;
}

export function withoutIncludedPads<T extends { itemId: string }>(lines: T[]): T[] {
  const included = new Set<string | undefined>(lines.map(line => coveredBrakePads(line.itemId)));
  return lines.filter(line => !included.has(line.itemId));
}

export function mergeCartLine(
  lines: CartLine[],
  itemId: string,
  newLine: CartLine
): CartLine[] {
  const existing = lines.find((l) => l.itemId === itemId);
  if (!existing) return [...lines, newLine];
  return lines.map((l) =>
    l.itemId === itemId
      ? { ...newLine, id: l.id }
      : l
  );
}

export function updateCartQuantity(
  lines: CartLine[],
  lineId: string,
  quantity: number
): CartLine[] {
  return lines.map((line) => {
    if (line.id !== lineId) return line;
    const item = getPriceItem(line.itemId);
    if (!item) return line;
    const label = line.label.split(" (")[0];
    return buildCartLine(item, label, quantity);
  });
}