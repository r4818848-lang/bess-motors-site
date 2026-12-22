import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo-metadata";

// This campaign-specific callback form is not an organic search landing.
export const metadata: Metadata = buildPageMetadata({
  title: "Zamów kontakt z serwisem",
  description: "Zostaw numer telefonu i opisz potrzebną usługę. BESS MOTORS, Warszawa Włochy.",
  path: "/sms",
  noIndex: true,
});

export default function SmsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
