"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n/context";

const labels = {
  pl: ["Serwis skrzyni biegów", "Serwis automatu i statyczna wymiana ATF", "Wymiana oleju w DSG", "Nie znasz typu skrzyni? Poproś o wycenę po VIN"],
  en: ["Gearbox maintenance", "Automatic gearbox service and static ATF change", "DSG oil change", "Unsure which gearbox you have? Request a quote by VIN"],
  ru: ["Обслуживание коробки передач", "Обслуживание АКПП и статическая замена ATF", "Замена масла DSG", "Не знаете тип коробки? Запросите расчёт по VIN"],
  uk: ["Обслуговування коробки передач", "Обслуговування АКПП і статична заміна ATF", "Заміна оливи DSG", "Не знаєте тип коробки? Замовте розрахунок за VIN"],
};

export function GearboxLinks() {
  const { locale } = useI18n();
  const [title, auto, dsg, vin] = labels[locale];
  return (
    <section className="my-8 rounded-2xl border border-white/10 bg-bm-card p-5">
      <h2 className="text-lg font-bold text-white">{title}</h2>
      <div className="mt-3 flex flex-wrap gap-3">
        <Link className="btn-outline inline-flex min-h-12 items-center px-4 text-sm" href="/serwis-skrzyni-automatycznej-warszawa">{auto}</Link>
        <Link className="btn-outline inline-flex min-h-12 items-center px-4 text-sm" href="/wymiana-oleju-dsg-warszawa">{dsg}</Link>
      </div>
      <Link href="/#wyceń-po-vin" className="mt-2 inline-flex min-h-11 items-center text-sm text-bm-silver underline">{vin}</Link>
    </section>
  );
}
