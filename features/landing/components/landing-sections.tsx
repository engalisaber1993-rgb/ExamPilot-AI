"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Mail, MapPin } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { fadeInUp } from "../lib/motion";

export function LandingAbout() {
  const t = useTranslations("landing.about");

  return (
    <section id="about" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mx-auto max-w-3xl text-center"
        >
          <span className="landing-badge mb-4 inline-flex">{t("badge")}</span>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{t("title")}</h2>
          <p className="mt-6 text-pretty text-muted-foreground">{t("description")}</p>
        </motion.div>
      </div>
    </section>
  );
}

export function LandingBlog() {
  const t = useTranslations("landing.blog");
  const posts = ["post1", "post2", "post3"] as const;

  return (
    <section id="blog" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="text-center"
        >
          <span className="landing-badge mb-4 inline-flex">{t("badge")}</span>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{t("title")}</h2>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">{t("description")}</p>
        </motion.div>

        <div className="mt-12 grid gap-6 sm:grid-cols-3">
          {posts.map((post) => (
            <article key={post} className="landing-feature-card">
              <p className="text-xs font-medium uppercase tracking-wider text-primary">
                {t(`${post}Category`)}
              </p>
              <h3 className="mt-3 font-semibold">{t(`${post}Title`)}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{t(`${post}Excerpt`)}</p>
              <p className="mt-4 text-xs text-muted-foreground">{t(`${post}Date`)}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function LandingContact() {
  const t = useTranslations("landing.contact");

  return (
    <section id="contact" className="relative py-20 sm:py-28">
      <div className="landing-section-glow pointer-events-none absolute inset-0" aria-hidden />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="landing-glass-panel mx-auto max-w-2xl rounded-2xl p-8 sm:p-12">
          <div className="text-center">
            <span className="landing-badge mb-4 inline-flex">{t("badge")}</span>
            <h2 className="text-3xl font-semibold tracking-tight">{t("title")}</h2>
            <p className="mt-4 text-muted-foreground">{t("description")}</p>
          </div>

          <form
            className="mt-8 space-y-4"
            onSubmit={(e) => e.preventDefault()}
          >
            <div>
              <label htmlFor="contact-name" className="text-sm font-medium">
                {t("name")}
              </label>
              <input
                id="contact-name"
                type="text"
                required
                className="mt-1.5 w-full rounded-xl border border-border/50 bg-background/50 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
            <div>
              <label htmlFor="contact-email" className="text-sm font-medium">
                {t("email")}
              </label>
              <input
                id="contact-email"
                type="email"
                required
                className="mt-1.5 w-full rounded-xl border border-border/50 bg-background/50 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
            <div>
              <label htmlFor="contact-message" className="text-sm font-medium">
                {t("message")}
              </label>
              <textarea
                id="contact-message"
                rows={4}
                required
                className="mt-1.5 w-full resize-none rounded-xl border border-border/50 bg-background/50 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
            <Button type="submit" className="w-full">
              {t("submit")}
            </Button>
          </form>

          <div className="mt-8 flex flex-col items-center gap-4 border-t border-border/60 pt-8 sm:flex-row sm:justify-center">
            <a
              href="mailto:hello@exampilot.ai"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
            >
              <Mail className="h-4 w-4" />
              hello@exampilot.ai
            </a>
            <span className="hidden text-border sm:inline">|</span>
            <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4" />
              {t("location")}
            </span>
          </div>

          <p className="mt-6 text-center text-xs text-muted-foreground">
            {t("enterpriseNote")}{" "}
            <Link href={ROUTES.register} className="text-primary hover:underline">
              {t("startTrial")}
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
