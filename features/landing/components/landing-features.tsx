"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";

import { LANDING_FEATURES } from "../lib/landing-data";
import { staggerContainer, staggerItem } from "../lib/motion";
import { SectionHeader } from "./section-header";

export function LandingFeatures() {
  const t = useTranslations("landing.features");

  return (
    <section id="features" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          badge={t("badge")}
          title={t("title")}
          description={t("description")}
        />

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
        >
          {LANDING_FEATURES.map(({ id, icon: Icon, titleKey, descKey }) => (
            <motion.div
              key={id}
              variants={staggerItem}
              className="landing-feature-card group"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-semibold">{t(titleKey)}</h3>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                {t(descKey)}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
