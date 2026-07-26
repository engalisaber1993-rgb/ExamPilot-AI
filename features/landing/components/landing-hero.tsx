"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Play, Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { TRUSTED_ORGS } from "../lib/landing-data";
import { fadeInUp, staggerContainer, staggerItem } from "../lib/motion";
import { DashboardPreview } from "./product-previews/dashboard-preview";
import { TutorPreview } from "./product-previews/tutor-preview";

export function LandingHero() {
  const t = useTranslations("landing.hero");

  return (
    <section className="relative overflow-hidden pt-28 pb-16 sm:pt-32 sm:pb-24 lg:pt-36 lg:pb-32">
      <div className="landing-hero-glow pointer-events-none absolute inset-0" aria-hidden />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="mx-auto max-w-4xl text-center"
        >
          <motion.div variants={staggerItem}>
            <span className="landing-badge mb-6 inline-flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              {t("badge")}
            </span>
          </motion.div>

          <motion.h1
            variants={staggerItem}
            className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl lg:text-7xl"
          >
            <span className="landing-gradient-text">{t("headline")}</span>
          </motion.h1>

          <motion.p
            variants={staggerItem}
            className="mx-auto mt-6 max-w-2xl text-pretty text-base text-muted-foreground sm:text-lg lg:text-xl"
          >
            {t("subheadline")}
          </motion.p>

          <motion.div
            variants={staggerItem}
            className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row"
          >
            <Button size="lg" asChild className="h-12 px-8 text-base shadow-lg shadow-primary/25">
              <Link href={ROUTES.register}>
                {t("ctaPrimary")}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="h-12 px-8 text-base">
              <Link href="#demo">
                <Play className="h-4 w-4" />
                {t("ctaSecondary")}
              </Link>
            </Button>
          </motion.div>
        </motion.div>

        <motion.div
          variants={fadeInUp}
          initial="hidden"
          animate="visible"
          transition={{ delay: 0.4 }}
          className="relative mx-auto mt-16 max-w-6xl lg:mt-20"
        >
          <div className="grid gap-6 lg:grid-cols-5 lg:gap-8">
            <div className="lg:col-span-3">
              <DashboardPreview />
            </div>
            <div className="lg:col-span-2">
              <TutorPreview />
            </div>
          </div>
        </motion.div>

        <motion.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mt-16 text-center lg:mt-20"
        >
          <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            {t("trustedBy")}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
            {TRUSTED_ORGS.map((org) => (
              <span
                key={org}
                className="text-sm font-medium text-muted-foreground/80 transition-colors hover:text-foreground"
              >
                {org}
              </span>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
