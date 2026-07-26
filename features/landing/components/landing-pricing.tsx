"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";
import { PRICING_PLANS } from "../lib/landing-data";
import { fadeInUp, staggerContainer, staggerItem } from "../lib/motion";
import { SectionHeader } from "./section-header";

export function LandingPricing() {
  const t = useTranslations("landing.pricing");
  const [annual, setAnnual] = useState(true);

  return (
    <section id="pricing" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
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
          className="mt-10 flex items-center justify-center gap-3"
        >
          <span className={cn("text-sm", !annual && "font-semibold")}>{t("monthly")}</span>
          <button
            type="button"
            role="switch"
            aria-checked={annual}
            aria-label={t("billingToggle")}
            onClick={() => setAnnual((v) => !v)}
            className={cn(
              "relative h-7 w-12 rounded-full transition-colors",
              annual ? "bg-primary" : "bg-secondary",
            )}
          >
            <span
              className={cn(
                "absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform",
                annual ? "translate-x-5" : "translate-x-0.5",
              )}
            />
          </button>
          <span className={cn("text-sm", annual && "font-semibold")}>
            {t("annual")}
            <span className="ms-1.5 rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs text-emerald-600 dark:text-emerald-400">
              {t("savePercent")}
            </span>
          </span>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mt-12 grid gap-6 lg:grid-cols-3"
        >
          {PRICING_PLANS.map((plan) => {
            const price =
              plan.priceMonthly === -1
                ? null
                : annual
                  ? plan.priceAnnual
                  : plan.priceMonthly;

            const features = t(plan.featuresKey).split("|");

            return (
              <motion.div
                key={plan.id}
                variants={staggerItem}
                className={cn(
                  "landing-pricing-card",
                  plan.highlighted && "landing-pricing-card-highlighted",
                )}
              >
                {plan.highlighted ? (
                  <span className="landing-badge mb-4">{t("mostPopular")}</span>
                ) : null}
                <h3 className="text-lg font-semibold">{t(plan.nameKey)}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{t(plan.descKey)}</p>
                <div className="mt-6">
                  {price === null ? (
                    <p className="text-3xl font-semibold">{t("custom")}</p>
                  ) : (
                    <p className="text-3xl font-semibold">
                      ${price}
                      <span className="text-sm font-normal text-muted-foreground">
                        /{t("month")}
                      </span>
                    </p>
                  )}
                </div>
                <ul className="mt-8 space-y-3">
                  {features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-sm">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Button
                  className="mt-8 w-full"
                  variant={plan.highlighted ? "default" : "outline"}
                  asChild
                >
                  <Link href={plan.id === "enterprise" ? "#contact" : ROUTES.register}>
                    {t(plan.ctaKey)}
                  </Link>
                </Button>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
