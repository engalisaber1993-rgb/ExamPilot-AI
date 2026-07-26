"use client";

import { motion } from "framer-motion";
import { Bot, Send } from "lucide-react";
import { useTranslations } from "next-intl";

export function TutorPreview() {
  const t = useTranslations("landing.hero.tutorPreview");

  const messages = [
    { role: "user" as const, text: t("userMessage") },
    { role: "assistant" as const, text: t("assistantMessage") },
  ];

  return (
    <div className="landing-glass-panel flex h-full min-h-[320px] flex-col overflow-hidden rounded-2xl shadow-2xl shadow-black/10 dark:shadow-black/40">
      <div className="flex items-center gap-3 border-b border-border/60 px-4 py-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600">
          <Bot className="h-4 w-4 text-white" />
        </div>
        <div>
          <p className="text-sm font-medium">{t("title")}</p>
          <p className="text-[10px] text-emerald-500">{t("online")}</p>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 overflow-hidden p-4">
        {messages.map((msg, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 + i * 0.4 }}
            className={
              msg.role === "user"
                ? "ms-auto max-w-[85%] rounded-2xl rounded-br-md bg-primary px-3 py-2 text-xs text-primary-foreground"
                : "me-auto max-w-[90%] rounded-2xl rounded-bl-md border border-border/50 bg-background/60 px-3 py-2 text-xs backdrop-blur-sm"
            }
          >
            {msg.text}
          </motion.div>
        ))}

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.6 }}
          className="mt-auto flex items-center gap-2 rounded-xl border border-border/50 bg-background/50 px-3 py-2"
        >
          <span className="flex-1 text-xs text-muted-foreground">{t("placeholder")}</span>
          <Send className="h-3.5 w-3.5 text-primary" />
        </motion.div>
      </div>
    </div>
  );
}
