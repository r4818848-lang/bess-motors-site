import type { Metadata } from "next";
import { StructuredData } from "@/components/seo/StructuredData";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { servicesItemListSchema } from "@/lib/seo-structured-data";

export const metadata: Metadata = buildPageMetadata({
  title: "Mechanik Warszawa Włochy – usługi i marki aut",
  description:
    "Sprawdź zakres napraw, ceny i obsługiwane marki aut w BESS MOTORS przy al. Krakowskiej 48/52. Wybierz serwis olejowy, hamulce, zawieszenie lub diagnostykę.",
  path: "/services",
  keywords: [
    "usługi serwis samochodowy Warszawa",
    "wymiana oleju Warszawa",
    "wulkanizacja Warszawa",
    "diagnostyka komputerowa",
  ],
});

export default function ServicesLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <StructuredData data={servicesItemListSchema()} />
      {children}
    </>
  );
}
