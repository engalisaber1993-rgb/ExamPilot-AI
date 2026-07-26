"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Star, Download } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";
import { MARKETPLACE_ITEMS, MARKETPLACE_TABS } from "../lib/landing-data";
import { fadeInUp, staggerContainer, staggerItem } from "../lib/motion";
import { SectionHeader } from "./section-header";

export function LandingMarketplace() {
  const t = useTranslations("landing.marketplace");
  const [activeTab, setActiveTab] = useState<string>("trending");

  const filtered = MARKETPLACE_ITEMS.filter(
    (item) => item.category === activeTab || activeTab === "trending",
  ).slice(0, 4);

  return (
    <section id="marketplace" className="relative py-20 sm:py-28">
      <div className="landing-section-glow pointer-events-none absolute inset-0" aria-hidden />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          badge={t("badge")}
          title={t("title")}
          description={t("description")}
        />

        <motion.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mt-10 flex flex-wrap justify-center gap-2"
        >
          {MARKETPLACE_TABS.map(({ id, labelKey }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-medium transition-all",
                activeTab === id
                  ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                  : "bg-secondary/80 text-muted-foreground hover:bg-secondary",
              )}
            >
              {t(labelKey)}
            </button>
          ))}
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {filtered.map((item) => (
            <motion.div key={item.id} variants={staggerItem} className="landing-marketplace-card">
              <div className="mb-4 flex h-32 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/10 to-violet-500/10">
                <Download className="h-8 w-8 text-primary/60" />
              </div>
              <h3 className="line-clamp-2 text-sm font-semibold">{t(item.titleKey)}</h3>
              <p className="mt-1 text-xs text-muted-foreground">{t(item.authorKey)}</p>
              <div className="mt-4 flex items-center justify-between">
                <div className="flex items-center gap-1 text-xs">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  <span>{item.rating}</span>
                  <span className="text-muted-foreground">({item.sales})</span>
                </div>
                <span className="text-sm font-semibold">
                  {item.price === 0 ? t("free") : `$${item.price}`}
                </span>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
