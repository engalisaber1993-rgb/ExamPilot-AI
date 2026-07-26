"use client";

import { motion } from "framer-motion";
import { Star, Trophy } from "lucide-react";
import { useTranslations } from "next-intl";

import { STATS, TESTIMONIALS } from "../lib/landing-data";
import { staggerContainer, staggerItem } from "../lib/motion";
import { SectionHeader } from "./section-header";

export function LandingSocialProof() {
  const t = useTranslations("landing.socialProof");

  return (
    <section className="relative py-20 sm:py-28">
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
          viewport={{ once: true }}
          className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {STATS.map(({ value, labelKey }) => (
            <motion.div
              key={labelKey}
              variants={staggerItem}
              className="landing-stat-card text-center"
            >
              <p className="text-3xl font-semibold tracking-tight sm:text-4xl">{value}</p>
              <p className="mt-2 text-sm text-muted-foreground">{t(labelKey)}</p>
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mt-16 grid gap-6 lg:grid-cols-3"
        >
          {TESTIMONIALS.map(({ id, quoteKey, authorKey, roleKey, rating }) => (
            <motion.blockquote
              key={id}
              variants={staggerItem}
              className="landing-testimonial-card"
            >
              <div className="mb-4 flex gap-0.5">
                {Array.from({ length: rating }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-sm leading-relaxed">&ldquo;{t(quoteKey)}&rdquo;</p>
              <footer className="mt-6 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-xs font-semibold text-white">
                  {t(authorKey).charAt(0)}
                </div>
                <div>
                  <cite className="text-sm font-semibold not-italic">{t(authorKey)}</cite>
                  <p className="text-xs text-muted-foreground">{t(roleKey)}</p>
                </div>
              </footer>
            </motion.blockquote>
          ))}
        </motion.div>

        <motion.div
          variants={staggerItem}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mt-16 flex flex-wrap items-center justify-center gap-6"
        >
          {[
            t("achievement1"),
            t("achievement2"),
            t("achievement3"),
          ].map((achievement) => (
            <div
              key={achievement}
              className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-background/50 px-4 py-2 text-sm backdrop-blur-sm"
            >
              <Trophy className="h-4 w-4 text-amber-500" />
              {achievement}
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
