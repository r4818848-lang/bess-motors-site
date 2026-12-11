"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import type { Locale } from "./types";
import { getTranslations, type TranslationKeys } from "./translations";

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: TranslationKeys;
}

const I18nContext = createContext<I18nContextValue | null>(null);

const LOCALES: Locale[] = ["pl", "ru", "en", "uk"];

function readStoredLocale(): Locale | null {
  if (typeof window === "undefined") return null;
  const saved = localStorage.getItem("bess-locale") as Locale | null;
  return saved && LOCALES.includes(saved) ? saved : null;
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "";
  const match = pathname.match(/^\/(ru|uk|en)\/[^/]+\/?$/);
  const routeLocale = match ? match[1] as Locale : null;
  const [selectedLocale, setLocaleState] = useState<Locale>("pl");
  const locale = routeLocale ?? selectedLocale;

  useEffect(() => {
    // Polish is the rendered language. Do not follow navigator.language:
    // that swap happens after paint and moves the hero (desktop CLS ~0.28).
    if (routeLocale) {
      setLocaleState(routeLocale);
      document.documentElement.lang = routeLocale;
      localStorage.setItem("bess-locale", routeLocale);
      return;
    }
    const saved = readStoredLocale();
    if (!saved || saved === "pl") {
      document.documentElement.lang = "pl";
      return;
    }
    setLocaleState(saved);
    document.documentElement.lang = saved;
  }, [routeLocale]);

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l);
    localStorage.setItem("bess-locale", l);
    document.documentElement.lang = l;
  }, []);

  const t = getTranslations(locale);

  return (
    <I18nContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
