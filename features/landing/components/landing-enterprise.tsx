"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { ENTERPRISE_SEGMENTS } from "../lib/landing-data";
import { staggerContainer, staggerItem } from "../lib/motion";
import { SectionHeader } from "./section-header";

export function LandingEnterprise() {
  const t = useTranslations("landing.enterprise");

  return (
    <section id="enterprise" className="relative py-20 sm:py-28">
      <div className="landing-section-glow pointer-events-none absolute inset-0" aria-hidden />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          badge={t("badge")}
          title={t("title")}
          description={t("description")}
        />

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mt-16 grid gap-6 sm:grid-cols-2"
        >
          {ENTERPRISE_SEGMENTS.map(({ id, titleKey, descKey, icon: Icon }) => (
            <motion.div key={id} variants={staggerItem} className="landing-enterprise-card">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-semibold">{t(titleKey)}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{t(descKey)}</p>
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          variants={staggerItem}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mt-12 text-center"
        >
          <Button size="lg" asChild>
            <Link href="#contact">
              {t("cta")}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </motion.div>
      </div>
    </section>
  );
}
