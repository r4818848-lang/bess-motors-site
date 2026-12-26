"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n/context";

const copy = {
  pl: ["Nie wykonujemy geometrii kół", "Nie wykonujemy chip tuningu", "Zobacz dostępne usługi"],
  ru: ["Мы не делаем развал-схождение", "Мы не выполняем чип-тюнинг", "Посмотреть доступные услуги"],
  uk: ["Ми не регулюємо розвал-сходження", "Ми не виконуємо чип-тюнінг", "Переглянути доступні послуги"],
  en: ["We don’t offer wheel alignment", "We don’t offer chip tuning", "View available services"],
};

export function UnavailableService({ alignment }: { alignment: boolean }) {
  const { locale } = useI18n();
  const labels = copy[locale];
  return (
    <section lang={locale} className="mx-auto max-w-3xl px-6 py-32">
      <h1 className="mb-6 text-3xl font-bold">{labels[alignment ? 0 : 1]}</h1>
      <Link className="inline-block py-3 underline" href="/services">{labels[2]}</Link>
    </section>
  );
}
