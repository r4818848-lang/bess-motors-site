"use client";

import { RepairGuide } from "@/components/seo/RepairGuide";

import { GearboxLinks } from "@/components/seo/GearboxLinks";

import { motion } from "framer-motion";
import { FullPriceListView } from "@/components/pricing/FullPriceListView";
import { OfflinePriceBanner } from "@/components/pwa/OfflinePriceBanner";
import { useMetaViewContent } from "@/hooks/useMetaViewContent";

export default function CennikPage() {
  useMetaViewContent("Price List");

  return (
    <motion.div className="pt-28 pb-20">
      <div className="mx-auto max-w-5xl px-4 lg:px-8">
        <OfflinePriceBanner />
        <FullPriceListView />
        <RepairGuide slug="cennik" />
        <GearboxLinks />
      </div>
    </motion.div>
  );
}
