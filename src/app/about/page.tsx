"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Gauge, Users, Award, Zap } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { Card } from "@/components/ui/Card";
import { WorkshopGallerySection } from "@/components/home/WorkshopGallerySection";
import { WORKSHOP_HERO_PHOTO } from "@/lib/workshop-photos";
import { businessConfig } from "@/lib/businessConfig";
import { PhoneLink } from "@/components/analytics/PhoneLink";

export default function AboutPage() {
  const { t, locale } = useI18n();

  const icons = [Gauge, Users, Award, Zap];
  const values = t.aboutFeatures.map((v, i) => ({ ...v, icon: icons[i] ?? Gauge }));

  return (
    <div className="pt-28 pb-20">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-bm-red">BESS MOTORS</p>
          <h1 className="mt-3 font-display text-4xl md:text-5xl font-bold uppercase text-white">
            {t.about.title}
          </h1>
          <div className="mt-4 h-1 w-16 bg-bm-red" />
          <p className="mt-4 text-xl text-bm-red font-display uppercase tracking-wide">
            {t.about.subtitle}
          </p>
        </motion.div>

        <div className="mt-16 grid lg:grid-cols-2 gap-12 items-center">
          <div className="relative aspect-video rounded-2xl metallic neon-border overflow-hidden">
            <Image
              src={WORKSHOP_HERO_PHOTO.src}
              alt={t.workshopPhotos.exterior.alt}
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 glass rounded-lg p-4">
              <p className="font-mono text-xs text-bm-red">BESS MOTORS</p>
              <p className="text-sm text-bm-muted">{t.workshopPhotos.exterior.caption}</p>
            </div>
          </div>
          <div>
            <p className="text-lg text-bm-muted leading-relaxed">
              {t.about.mission} {t.hero.slogan1} {t.hero.slogan2}
            </p>
            <p className="mt-4 text-bm-red font-display font-bold uppercase">
              {t.hero.pillFast} · {t.hero.pillPro} · {t.hero.pillPrices}
            </p>
            <div className="mt-8 grid grid-cols-2 gap-4">
              {values.map((v, i) => {
                const Icon = v.icon;
                return (
                  <Card key={i} delay={i * 0.1}>
                    <Icon className="w-8 h-8 text-bm-red mb-3" />
                    <h2 className="font-display text-sm font-bold uppercase">{v.title}</h2>
                    <p className="text-xs text-bm-muted mt-1">{v.desc}</p>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
        <section className="mt-12 rounded-2xl border border-bm-border/50 p-5 md:p-8" aria-labelledby="about-contact-heading">
          <h2 id="about-contact-heading" className="font-display text-xl font-bold">
            {locale === "ru" ? "Как найти BESS MOTORS" : locale === "uk" ? "Як знайти BESS MOTORS" : locale === "en" ? "Find BESS MOTORS" : "Gdzie znajduje się BESS MOTORS?"}
          </h2>
          <address className="mt-3 not-italic text-bm-muted">
            <p>{businessConfig.addressLine}</p>
            <p>{t.contacts.hoursValue}</p>
            <PhoneLink trackSource="about_contact" className="mt-2 inline-block text-white underline">{businessConfig.phoneDisplay}</PhoneLink>
          </address>
          <nav className="mt-5 flex flex-wrap gap-3" aria-label={t.nav.services}>
            <Link href="/wymiana-opon-warszawa" className="btn-outline">{t.serviceItems.tires}</Link>
            <Link href="/services" className="btn-outline">{t.nav.services}</Link>
            <Link href="/personalizacja-samochodu-warszawa" className="btn-outline">
              {locale === "ru" ? "Персонализация автомобилей" : locale === "uk" ? "Персоналізація автомобілів" : locale === "en" ? "Car customization" : "Personalizacja samochodu"}
            </Link>
            <Link href="/serwis-flot-warszawa" className="btn-outline">
              {locale === "ru" ? "Обслуживание автопарков" : locale === "uk" ? "Обслуговування автопарків" : locale === "en" ? "Fleet service" : "Serwis flot"}
            </Link>
          </nav>
        </section>
        <WorkshopGallerySection />
      </div>
    </div>
  );
}
