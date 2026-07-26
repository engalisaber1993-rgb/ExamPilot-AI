"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, Layers, PenLine, Send, Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { DEMO_MESSAGES } from "../lib/landing-data";
import { fadeInUp } from "../lib/motion";
import { SectionHeader } from "./section-header";

type DemoTab = "chat" | "dashboard" | "questions" | "flashcards";

export function LandingDemo() {
  const t = useTranslations("landing.demo");
  const [activeTab, setActiveTab] = useState<DemoTab>("chat");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; text: string }[]>([]);

  const tabs: { id: DemoTab; labelKey: string; icon: typeof Bot }[] = [
    { id: "chat", labelKey: "tabChat", icon: Bot },
    { id: "dashboard", labelKey: "tabDashboard", icon: Sparkles },
    { id: "questions", labelKey: "tabQuestions", icon: PenLine },
    { id: "flashcards", labelKey: "tabFlashcards", icon: Layers },
  ];

  function handleSend() {
    if (!input.trim()) return;
    const userText = input.trim();
    setMessages((prev) => [...prev, { role: "user", text: userText }]);
    setInput("");
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: t("demoResponse") },
      ]);
    }, 800);
  }

  function loadPreset() {
    setMessages(
      DEMO_MESSAGES.map((m) => ({
        role: m.role,
        text: t(m.textKey),
      })),
    );
  }

  return (
    <section id="demo" className="relative py-20 sm:py-28">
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
          className="mx-auto mt-16 max-w-5xl"
        >
          <div className="mb-4 flex flex-wrap gap-2">
            {tabs.map(({ id, labelKey, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all",
                  activeTab === id
                    ? "bg-primary text-primary-foreground shadow-md shadow-primary/25"
                    : "bg-secondary/80 text-muted-foreground hover:bg-secondary hover:text-foreground",
                )}
              >
                <Icon className="h-4 w-4" />
                {t(labelKey)}
              </button>
            ))}
          </div>

          <div className="landing-glass-panel overflow-hidden rounded-2xl shadow-xl">
            <AnimatePresence mode="wait">
              {activeTab === "chat" ? (
                <motion.div
                  key="chat"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="flex min-h-[420px] flex-col"
                >
                  <div className="flex items-center justify-between border-b border-border/60 px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Bot className="h-4 w-4 text-primary" />
                      <span className="text-sm font-medium">{t("chatTitle")}</span>
                    </div>
                    <Button variant="ghost" size="sm" onClick={loadPreset}>
                      {t("loadExample")}
                    </Button>
                  </div>

                  <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-4">
                    {messages.length === 0 ? (
                      <p className="m-auto max-w-sm text-center text-sm text-muted-foreground">
                        {t("chatEmpty")}
                      </p>
                    ) : (
                      messages.map((msg, i) => (
                        <div
                          key={i}
                          className={cn(
                            "max-w-[85%] rounded-2xl px-4 py-2.5 text-sm",
                            msg.role === "user"
                              ? "ms-auto rounded-br-md bg-primary text-primary-foreground"
                              : "me-auto rounded-bl-md border border-border/50 bg-background/60",
                          )}
                        >
                          {msg.text}
                        </div>
                      ))
                    )}
                  </div>

                  <div className="flex items-center gap-2 border-t border-border/60 p-4">
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleSend()}
                      placeholder={t("chatPlaceholder")}
                      className="flex-1 rounded-xl border border-border/50 bg-background/50 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/30"
                    />
                    <Button size="icon" onClick={handleSend} aria-label={t("send")}>
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </motion.div>
              ) : null}

              {activeTab === "dashboard" ? (
                <motion.div
                  key="dashboard"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="grid min-h-[420px] gap-4 p-6 sm:grid-cols-3"
                >
                  {[
                    { label: t("metricReadiness"), value: "87%", color: "from-emerald-500 to-teal-500" },
                    { label: t("metricAccuracy"), value: "92%", color: "from-indigo-500 to-violet-500" },
                    { label: t("metricStreak"), value: "14", color: "from-orange-500 to-amber-500" },
                  ].map(({ label, value, color }) => (
                    <div
                      key={label}
                      className="rounded-xl border border-border/50 bg-background/50 p-6 text-center"
                    >
                      <div
                        className={cn(
                          "mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br text-2xl font-bold text-white",
                          color,
                        )}
                      >
                        {value}
                      </div>
                      <p className="text-sm text-muted-foreground">{label}</p>
                    </div>
                  ))}
                </motion.div>
              ) : null}

              {activeTab === "questions" ? (
                <motion.div
                  key="questions"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="min-h-[420px] p-6"
                >
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    {t("questionLabel")}
                  </p>
                  <p className="mt-3 text-lg font-medium">{t("sampleQuestion")}</p>
                  <div className="mt-6 space-y-3">
                    {(["a", "b", "c", "d"] as const).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        className="flex w-full items-center gap-3 rounded-xl border border-border/50 bg-background/50 px-4 py-3 text-left text-sm transition-colors hover:border-primary/40 hover:bg-primary/5"
                      >
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-secondary text-xs font-semibold uppercase">
                          {opt}
                        </span>
                        {t(`option${opt.toUpperCase()}` as "optionA")}
                      </button>
                    ))}
                  </div>
                </motion.div>
              ) : null}

              {activeTab === "flashcards" ? (
                <motion.div
                  key="flashcards"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="flex min-h-[420px] items-center justify-center p-6"
                >
                  <div className="landing-flashcard w-full max-w-md rounded-2xl border border-border/50 bg-gradient-to-br from-indigo-500/10 to-violet-500/10 p-8 text-center shadow-lg">
                    <p className="text-xs font-medium uppercase tracking-wider text-primary">
                      {t("flashcardFront")}
                    </p>
                    <p className="mt-4 text-xl font-semibold">{t("flashcardTerm")}</p>
                    <div className="my-6 h-px bg-border/60" />
                    <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      {t("flashcardBack")}
                    </p>
                    <p className="mt-4 text-sm text-muted-foreground">{t("flashcardDefinition")}</p>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
