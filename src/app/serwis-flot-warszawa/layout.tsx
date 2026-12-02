import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo-metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Serwis flot i aut z wypożyczalni – Warszawa Włochy",
  description:
    "Obsługa samochodów firmowych i aut z wypożyczalni. Przeglądy, wymiana oleju i opon, hamulce i diagnostyka. Zapytaj o terminy między wynajmami. Warszawa Włochy.",
  path: "/serwis-flot-warszawa",
  keywords: [
    "serwis flot Warszawa",
    "serwis samochodów firmowych Warszawa",
    "warsztat flotowy Włochy",
  ],
});

export default function FleetLayout({ children }: { children: React.ReactNode }) {
  return children;
}
