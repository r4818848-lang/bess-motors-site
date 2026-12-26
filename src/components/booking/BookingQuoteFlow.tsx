"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingCart,
  Plus,
  Trash2,
  ChevronRight,
  ChevronLeft,
  Check,
  AlertTriangle,
  Minus,
} from "lucide-react";
import { BookingStepBack } from "@/components/booking/BookingStepBack";
import { useI18n } from "@/lib/i18n/context";
import { pickName } from "@/lib/i18n/locale-utils";
import type { Locale } from "@/lib/i18n/types";
import {
  publicPriceCategories,
  priceListItems,
  itemsByCategory,
  isPublicPriceCategory,
  type PriceCategoryId,
  type PriceListItem,
} from "@/lib/price-list";
import {
  buildCartLine,
  priceOilBundle,
  withoutIncludedPads,
  coveredBrakePads,
  cartSubtotal,
  cartHasFromPrices,
  calcLineTotal,
  defaultQuantity,
  formatPln,
  quantityLabel,
  type CartLine,
} from "@/lib/booking-cart";
import { PromoPriceDisplay } from "@/components/pricing/PromoPriceDisplay";
import { createBookingAppointment } from "@/lib/booking-actions";
import { trackMetaCustomizeProduct } from "@/lib/meta-pixel";
import { trackBookingStep } from "@/lib/gtag";
import { useAuth } from "@/lib/auth/session-context";
import { BookingCalendar } from "@/components/booking/BookingCalendar";
import { formatDateKey } from "@/lib/appointments";
import { formatDisplayDateKey } from "@/lib/display-date";
import { Button } from "@/components/ui/Button";
import { siteConfig } from "@/lib/site";
import { CarProblemWizard } from "@/components/booking/CarProblemWizard";
import { BookingVinLookup } from "@/components/booking/BookingVinLookup";
import {
  parseBookingParamsFromSearch,
  normalizedEstimateQuantity,
} from "@/lib/booking-url";
import { PhoneOnlyBookingForm } from "@/components/booking/PhoneOnlyBookingForm";
import { AcBookingChoiceFlow } from "@/components/booking/AcBookingChoiceFlow";
import {
  isAcQuickBookingUrl,
  isPhoneContactValid,
  isPhoneOnlyBookingUrl,
  resolveBookingClientName,
} from "@/lib/booking-form-mode";
import { saveSubmissionSnapshot, THANK_YOU_PATH } from "@/lib/submission-thank-you";
import { getServicePackage } from "@/lib/service-packages";

const WORKSHOP_PHONE = "+48 791 257 229";

function withPhone(template: string): string {
  return template.replace("{phone}", WORKSHOP_PHONE);
}
import type { ServiceId } from "@/lib/services-catalog";

type Phase = "services" | "acChoice" | "phone" | "done";

function ServiceCard({
  item,
  locale,
  labels,
  inCart,
  onAdd,
}: {
  item: PriceListItem;
  locale: Locale;
  labels: Record<string, string>;
  inCart: boolean;
  onAdd: (qty: number) => void;
}) {
  const [qty, setQty] = useState(defaultQuantity(item));
  const needsQty =
    item.unit === "per_cylinder" ||
    item.unit === "per_wheel" ||
    item.unit === "per_100g";

  return (
    <div
      className={`rounded-2xl border p-4 transition-colors ${
        inCart
          ? "border-bm-red/70 bg-bm-red/10 shadow-[0_0_16px_rgba(225,6,0,0.2)]"
          : "border-white/10 bg-[#191d25] hover:border-bm-red/40"
      }`}
    >
      <div className="flex justify-between gap-3 items-start">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-white leading-snug">
            {pickName(item, locale)}
          </p>
          <div className="mt-1">
            <PromoPriceDisplay item={item} size="xs" />
          </div>
        </div>
        <button
          type="button"
          disabled={inCart && !needsQty}
          data-fbq-track="AddToCart"
          onClick={() => onAdd(qty)}
          className="shrink-0 w-9 h-9 rounded-full border border-bm-red/60 flex items-center justify-center text-bm-red hover:bg-bm-red/20 transition-colors"
          title={labels.addService}
        >
          <Plus size={18} />
        </button>
      </div>
      {needsQty && (
        <div className="mt-3 flex items-center gap-2">
          <span className="text-[10px] uppercase text-bm-muted tracking-wide">
            {labels.quantity}:
          </span>
          <button
            type="button"
            className="w-8 h-8 rounded-lg border border-bm-border flex items-center justify-center"
            onClick={() =>
              setQty((q) => Math.max(item.minQty ?? 1, q - 1))
            }
          >
            <Minus size={14} />
          </button>
          <span className="font-mono text-sm w-8 text-center">{qty}</span>
          <button
            type="button"
            className="w-8 h-8 rounded-lg border border-bm-border flex items-center justify-center"
            onClick={() =>
              setQty((q) => Math.min(item.maxQty ?? 99, q + 1))
            }
          >
            <Plus size={14} />
          </button>
          <span className="text-xs text-bm-muted">
            = {formatPln(calcLineTotal(item, qty))}
          </span>
        </div>
      )}
      {inCart && (
        <p className="text-[10px] text-emerald-400 mt-2 uppercase tracking-wide">
          ✓ {labels.inCart}
        </p>
      )}
    </div>
  );
}

function CartPanel({
  lines,
  locale,
  labels,
  onRemove,
  onQtyChange,
  sticky,
}: {
  lines: CartLine[];
  locale: Locale;
  labels: Record<string, string>;
  onRemove: (id: string) => void;
  onQtyChange: (id: string, qty: number) => void;
  sticky?: boolean;
}) {
  const total = cartSubtotal(lines);
  const hasFrom = cartHasFromPrices(lines);

  const inner = (
    <>
      <div className="flex items-center gap-2 mb-3">
        <ShoppingCart className="w-5 h-5 text-bm-red" />
        <h3 className="font-display text-sm uppercase tracking-wide">
          {labels.cartTitle}
        </h3>
        <span className="ml-auto text-xs text-bm-muted">{lines.length}</span>
      </div>
      {lines.length === 0 ? (
        <p className="text-sm text-bm-muted py-6 text-center">{labels.cartEmpty}</p>
      ) : (
        <ul className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
          {lines.map((line) => {
            const item = priceListItems.find((i) => i.id === line.itemId);
            const qLabel = item ? quantityLabel(item, line.quantity, locale) : "";
            return (
              <li
                key={line.id}
                className="rounded-lg border border-bm-border/50 bg-bm-black/40 px-3 py-2 text-sm"
              >
                <div className="flex justify-between gap-2">
                  <span className="text-white font-medium leading-tight">
                    {line.label}
                    {qLabel ? (
                      <span className="text-bm-muted font-normal"> ({qLabel})</span>
                    ) : null}
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemove(line.id)}
                    className="text-bm-muted hover:text-bm-red shrink-0"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <div className="flex justify-between items-center mt-1">
                  {item &&
                  (item.unit === "per_cylinder" ||
                    item.unit === "per_wheel" ||
                    item.unit === "per_100g") ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        className="w-6 h-6 rounded border border-bm-border text-xs"
                        onClick={() =>
                          onQtyChange(line.id, line.quantity - 1)
                        }
                      >
                        −
                      </button>
                      <span className="font-mono text-xs w-6 text-center">
                        {line.quantity}
                      </span>
                      <button
                        type="button"
                        className="w-6 h-6 rounded border border-bm-border text-xs"
                        onClick={() =>
                          onQtyChange(line.id, line.quantity + 1)
                        }
                      >
                        +
                      </button>
                    </div>
                  ) : (
                    <span />
                  )}
                  <span className="font-mono text-bm-red font-bold">
                    {line.isFree ? labels.free : formatPln(line.lineTotal)}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <div className="mt-4 pt-3 border-t border-bm-red/30">
        <div className="flex justify-between items-baseline">
          <span className="text-xs uppercase tracking-widest text-bm-muted">
            {labels.total}
          </span>
          <span className="font-display text-2xl font-bold text-bm-red font-mono">
            {formatPln(total)}
          </span>
        </div>
        {hasFrom && (
          <p className="text-[10px] text-amber-400/90 mt-2 flex gap-1 items-start">
            <AlertTriangle className="w-3 h-3 shrink-0 mt-0.5" />
            {labels.fromWarning}
          </p>
        )}
      </div>
    </>
  );

  if (sticky) {
    return null;
  }

  return (
    <div className="sticky top-24 h-fit rounded-2xl border border-white/15 bg-[#1c2028] p-5 shadow-[0_20px_50px_rgba(0,0,0,.25)]">
      {inner}
    </div>
  );
}

interface Props {
  onDone?: () => void;
}

export function BookingQuoteFlow({ onDone }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const quickFromAds = isPhoneOnlyBookingUrl(searchParams.toString());

  const [phase, setPhase] = useState<Phase>("services");
  const { t, locale } = useI18n();
  const { clientUser, sessionReady } = useAuth();
  const bq = t.bookingQuote;
  const progress = {
    pl: { title: "Etapy rezerwacji", services: "Auto i usługa", phone: "Termin i kontakt", done: "Potwierdzenie" },
    ru: { title: "Шаги записи", services: "Авто и услуга", phone: "Время и контакты", done: "Подтверждение" },
    uk: { title: "Етапи запису", services: "Авто й послуга", phone: "Час і контакти", done: "Підтвердження" },
    en: { title: "Booking steps", services: "Car and service", phone: "Time and contact", done: "Confirmation" },
  }[locale];
  const categoryLabel = { pl: "Wybierz kategorię", ru: "Выберите категорию", uk: "Оберіть категорію", en: "Choose a category" }[locale];
  const [category, setCategory] = useState<PriceCategoryId>("maintenance");
  const [selectedLines, setCart] = useState<CartLine[]>([]);
  const cart = priceOilBundle(selectedLines);
  const [date, setDate] = useState<Date | null>(null);
  const [time, setTime] = useState("");
  const [note, setNote] = useState("");
  const [clientFirstName, setClientFirstName] = useState("");
  const [clientLastName, setClientLastName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [vehicleNote, setVehicleNote] = useState("");
  const [clientVin, setClientVin] = useState("");
  const [clientPlate, setClientPlate] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [activePackageId, setActivePackageId] = useState<string | undefined>();
  const submitLock = useRef(false);

  const onSelectDate = useCallback((d: Date | null) => {
    setDate(d);
    setTime("");
    if (d) trackMetaCustomizeProduct("booking_date");
  }, []);

  const prefillFromUrl = useCallback(() => {
    const { items: ids, plate, packageId, quantities } = parseBookingParamsFromSearch(
      searchParams.toString()
    );
    if (searchParams.get("category") === "brakes") setCategory("brakes");
    setActivePackageId(packageId);
    if (plate) {
      setVehicleNote(plate);
      setClientPlate(plate);
    }
    if (!ids.length) return;
    const lines: CartLine[] = [];
    for (const id of ids) {
      const item = priceListItems.find((i) => i.id === id);
      if (!item) continue;
      lines.push(buildCartLine(item, pickName(item, locale), normalizedEstimateQuantity(item, quantities[item.id] ?? defaultQuantity(item))));
    }
    if (lines.length) setCart(withoutIncludedPads(lines));
  }, [searchParams, locale]);

  useEffect(() => {
    prefillFromUrl();
  }, [prefillFromUrl]);

  useEffect(() => {
    if (!quickFromAds || cart.length === 0) return;
    if (isAcQuickBookingUrl(searchParams.toString())) {
      setPhase("acChoice");
    } else {
      setPhase("phone");
    }
  }, [quickFromAds, cart.length, searchParams]);

  useEffect(() => {
    if (!sessionReady || !clientUser) return;
    const parts = clientUser.name.trim().split(/\s+/);
    setClientFirstName(parts[0] ?? "");
    setClientLastName(parts.slice(1).join(" "));
    setClientPhone(clientUser.phone);
  }, [sessionReady, clientUser]);

  const clientFullName = resolveBookingClientName(clientPhone, clientUser?.name);

  const contactValid = isPhoneContactValid(clientPhone);

  const labels: Record<string, string> = {
    addService: bq.addService,
    quantity: bq.quantity,
    inCart: bq.inCart,
    cartTitle: bq.cartTitle,
    cartEmpty: bq.cartEmpty,
    total: bq.total,
    free: bq.free,
    fromWarning: bq.fromWarning,
  };

  const addItem = (item: PriceListItem, qty: number) => {
    trackBookingStep("service_selected", "booking_page");
    const line = buildCartLine(item, pickName(item, locale), qty);
    setCart((prev) => {
      const without = prev.filter((l) => l.itemId !== item.id);
      return withoutIncludedPads([...without, line]);
    });
  };

  const cartIds = new Set(cart.map((l) => l.itemId));
  const subtotal = cartSubtotal(cart);
  const activePackage = activePackageId ? getServicePackage(activePackageId) : undefined;
  const packageMatchesCart =
    !!activePackage &&
    activePackage.priceItemIds.length > 0 &&
    activePackage.priceItemIds.every((id) => cartIds.has(id)) &&
    cart.every((line) => activePackage.priceItemIds.includes(line.itemId));
  const packageDiscount =
    packageMatchesCart && activePackage
      ? Math.max(0, subtotal - activePackage.packagePricePln)
      : 0;
  const afterPackage = subtotal - packageDiscount;
  const total = afterPackage;
  const hasFrom = cartHasFromPrices(cart);

  const goToPhone = () => {
    if (cart.length === 0) return;
    trackBookingStep("contact_open", "booking_page");
    setPhase("phone");
    if (typeof window !== "undefined") {
      window.requestAnimationFrame(() => {
        document.getElementById("wybor-uslug")?.scrollIntoView({ block: "start", behavior: "smooth" });
      });
    }
  };

  return (
    <div id="wybor-uslug" className="scroll-mt-[calc(5rem+env(safe-area-inset-top))] pb-28 lg:pb-8" data-testid="booking-quote-flow">
      <p className="text-center text-sm text-bm-muted mb-6">{siteConfig.workingHours}</p>

      <ol className="mb-7 grid grid-cols-3 gap-2 rounded-2xl border border-white/10 bg-[#1a1e26] p-3 text-xs text-bm-label sm:gap-4 sm:p-4 sm:text-sm" aria-label={progress.title}>
        {[
          { id: "services", label: progress.services },
          { id: "phone", label: progress.phone },
          { id: "done", label: progress.done },
        ].map((item, index) => {
          const active =
            item.id === phase || (item.id === "phone" && phase === "acChoice");
          return (
            <li key={item.id} className="flex min-h-[44px] flex-col items-center justify-center gap-2 text-center sm:flex-row sm:text-left" aria-current={active ? "step" : undefined}>
              <span
                className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                  active ? "bg-bm-red text-white shadow-[0_4px_16px_rgba(225,6,0,.3)]" : "border border-white/20 bg-white/5 text-bm-label"
                }`}
              >
                {index + 1}
              </span>
              {item.label}
            </li>
          );
        })}
      </ol>

      <AnimatePresence mode="wait">
        {phase === "services" && (
          <motion.div
            key="svc"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid lg:grid-cols-[1fr_320px] gap-8"
          >
            <div>
              <BookingVinLookup
                onVinChange={setClientVin}
                onDecoded={(info) => {
                  const label = [info.make, info.model, info.year].filter(Boolean).join(" ");
                  setVehicleNote(label);
                  if (note.trim()) return;
                  setNote(label);
                }}
              />
              <div>
                <nav aria-label={categoryLabel} data-testid="booking-category-nav"
                  className="sticky top-[calc(3.5rem+env(safe-area-inset-top)+1px)] sm:top-[calc(4rem+env(safe-area-inset-top)+1px)] z-30 mb-3 bg-[#10141b] py-2 lg:static lg:mb-6 lg:bg-transparent lg:py-0">
                  <select
                    aria-label={categoryLabel}
                    data-testid="booking-mobile-category"
                    value={category}
                    onChange={(event) => {
                      setCategory(event.currentTarget.value as PriceCategoryId);
                      window.requestAnimationFrame(() => {
                        document.getElementById("booking-service-list")?.scrollIntoView({ block: "start", behavior: "auto" });
                      });
                    }}
                    className="block min-h-11 w-full min-w-0 rounded-xl border border-bm-border bg-bm-card px-3 py-2 text-base font-semibold text-white lg:hidden"
                  >
                    {publicPriceCategories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{pickName(cat, locale)}</option>
                    ))}
                  </select>
                  <div className="hidden flex-wrap gap-2 lg:flex">
                    {publicPriceCategories.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setCategory(cat.id)}
                        aria-pressed={category === cat.id}
                        className={`min-h-10 rounded-full border px-3 py-2 text-[11px] font-bold uppercase tracking-wide transition-colors ${
                          category === cat.id
                            ? "bg-bm-red/20 border-bm-red text-bm-red shadow-neon-sm"
                            : "border-bm-border text-bm-muted hover:text-white"
                        }`}
                      >
                        {pickName(cat, locale)}
                      </button>
                    ))}
                  </div>
                </nav>
                <div id="booking-service-list" data-testid="booking-service-list" className="grid scroll-mt-[calc(8.5rem+env(safe-area-inset-top))] gap-3 sm:grid-cols-2 sm:scroll-mt-[calc(10rem+env(safe-area-inset-top))]">
                  {itemsByCategory(category).map((item) => (
                    <ServiceCard
                      key={item.id}
                      item={item}
                      locale={locale}
                      labels={labels}
                      inCart={cartIds.has(item.id) || cart.some(line => coveredBrakePads(line.itemId) === item.id)}
                      onAdd={(qty) => addItem(item, qty)}
                    />
                  ))}
                </div>
              </div>
              {cart.length > 0 && (
                <div className="lg:hidden mt-6">
                  <CartPanel
                    lines={cart}
                    locale={locale}
                    labels={labels}
                    onRemove={(id) => setCart((c) => c.filter((l) => l.id !== id))}
                    onQtyChange={(id, qty) =>
                      setCart((c) =>
                        c.map((l) => {
                          if (l.id !== id) return l;
                          const item = priceListItems.find((i) => i.id === l.itemId);
                          if (!item) return l;
                          return buildCartLine(
                            item,
                            l.label.split(" (")[0],
                            qty
                          );
                        })
                      )
                    }
                  />
                </div>
              )}
              <div className="mt-8">
                <CarProblemWizard
                  onApply={(lines, cat) => {
                    setCart((prev) => {
                      const map = new Map(prev.map((l) => [l.itemId, l]));
                      for (const line of lines) map.set(line.itemId, line);
                      return withoutIncludedPads([...map.values()]);
                    });
                    if (isPublicPriceCategory(cat)) setCategory(cat);
                  }}
                />
                <p className="text-xs text-bm-muted mt-3 leading-relaxed">
                  {t.carWizard.helpHint}
                </p>
              </div>
            </div>
            <div className="hidden lg:block">
              <CartPanel
                lines={cart}
                locale={locale}
                labels={labels}
                onRemove={(id) => setCart((c) => c.filter((l) => l.id !== id))}
                onQtyChange={(id, qty) =>
                  setCart((c) =>
                    c.map((l) => {
                      if (l.id !== id) return l;
                      const item = priceListItems.find((i) => i.id === l.itemId);
                      if (!item) return l;
                      return buildCartLine(
                        item,
                        l.label.split(" (")[0],
                        qty
                      );
                    })
                  )
                }
              />
              <Button
                type="button"
                className="w-full mt-4"
                data-fbq-track="InitiateCheckout"
                disabled={cart.length === 0}
                onClick={goToPhone}
              >
                {bq.continue}
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </motion.div>
        )}

        {phase === "acChoice" && (
          <motion.div
            key="ac-choice"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-lg mx-auto glass-red rounded-2xl p-6 sm:p-8"
          >
            <AcBookingChoiceFlow
              trackSource="booking_page_ac"
              showBackOnChoice
              onClose={() => setPhase("services")}
            />
          </motion.div>
        )}

        {phase === "phone" && cart.length > 0 && (
          <motion.div
            key="phone"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-lg mx-auto glass-red rounded-2xl p-6 sm:p-8"
          >
            <BookingStepBack label={bq.back} onClick={() => setPhase("services")} />
            <PhoneOnlyBookingForm
              serviceId="booking-quote"
              serviceLabel={cart.map((l) => l.label).join(", ")}
              cartLines={cart}
              estimatedTotal={total}
              clientVin={clientVin}
              vehicleLabel={vehicleNote}
              trackSource="booking_page"
              offerPreferredArrival
              onDone={() => onDone?.()}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {phase === "services" && (
        <div data-testid="booking-mobile-cart" className="fixed inset-x-0 bottom-0 z-[100] border-t border-bm-red/40 bg-[#151922] shadow-[0_-8px_32px_rgba(0,0,0,0.65)] safe-area-pb lg:hidden">
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-3 pt-2">
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-wide text-bm-muted">
                {labels.cartTitle} ({cart.length})
              </p>
              <p className="font-mono text-lg font-bold text-bm-red">
                {formatPln(total)}
              </p>
            </div>
            <Button
              type="button"
              className="min-h-11 max-w-[65%] shrink-0 text-center disabled:cursor-not-allowed disabled:opacity-50"
              data-fbq-track="InitiateCheckout"
              disabled={cart.length === 0}
              onClick={goToPhone}
            >
              {bq.continue}
              <ChevronRight className="h-4 w-4 shrink-0" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
