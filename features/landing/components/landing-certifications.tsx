"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";
import { CERTIFICATIONS } from "../lib/landing-data";
import { staggerContainer, staggerItem } from "../lib/motion";
import { SectionHeader } from "./section-header";

export function LandingCertifications() {
  const t = useTranslations("landing.certifications");

  return (
    <section id="certifications" className="relative py-20 sm:py-28">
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
          className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {CERTIFICATIONS.map(({ id, name, abbr, gradient, topics }) => (
            <motion.div
              key={id}
              variants={staggerItem}
              className="landing-cert-card group"
            >
              <div
                className={cn(
                  "mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br text-sm font-bold text-white shadow-lg",
                  gradient,
                )}
              >
                {abbr.slice(0, 3)}
              </div>
              <h3 className="font-semibold">{abbr}</h3>
              <p className="mt-1 text-xs text-muted-foreground">{name}</p>
              <p className="mt-3 text-[10px] font-medium uppercase tracking-wider text-primary">
                {topics}
              </p>
            </motion.div>
          ))}

          <motion.div
            variants={staggerItem}
            className="landing-cert-card flex flex-col items-center justify-center border-dashed text-center"
          >
            <p className="text-2xl font-semibold text-muted-foreground">+</p>
            <p className="mt-2 font-semibold">{t("more")}</p>
            <p className="mt-1 text-xs text-muted-foreground">{t("moreDesc")}</p>
            <Button variant="link" size="sm" className="mt-3" asChild>
              <Link href={ROUTES.register}>
                {t("requestCert")}
                <ArrowRight className="h-3 w-3" />
              </Link>
            </Button>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
