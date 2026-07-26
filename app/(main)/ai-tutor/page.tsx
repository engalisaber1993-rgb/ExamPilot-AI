"use client";

import { useState } from "react";
import { Bot, Loader2, Send, Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { PageHeader, GlassCard } from "@/features/shared";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const suggestedQuestions = [
  "Explain the difference between NPV and IRR",
  "What are the COSO internal control components?",
  "How does activity-based costing work?",
  "Summarize the IMA Code of Ethics standards",
];

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

const initialConversation: ChatMessage[] = [
  {
    role: "user",
    content: "Can you explain working capital management?",
  },
  {
    role: "assistant",
    content:
      "Working capital management focuses on managing current assets and current liabilities to ensure a company can meet its short-term obligations. Key metrics include the current ratio (Current Assets / Current Liabilities), quick ratio (excludes inventory), and cash conversion cycle. Effective management balances liquidity needs with profitability — holding too much working capital ties up cash, while too little risks insolvency.",
  },
];

export default function AiTutorPage() {
  const t = useTranslations("aiTutor");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>(initialConversation);
  const [conversationId, setConversationId] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function sendMessage(question: string) {
    const trimmed = question.trim();
    if (!trimmed || loading) return;

    setError(null);
    setLoading(true);
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: trimmed }]);

    try {
      const response = await fetch("/api/ai/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: trimmed,
          conversationId,
        }),
      });

      const data = (await response.json()) as {
        content?: string;
        conversationId?: string;
        error?: string;
      };

      if (!response.ok) {
        setError(data.error ?? t("apiError"));
        setLoading(false);
        return;
      }

      if (data.conversationId) {
        setConversationId(data.conversationId);
      }

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.content ?? t("noResponse") },
      ]);
    } catch {
      setError(t("networkError"));
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(input);
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-8rem)] max-w-4xl flex-col space-y-6">
      <PageHeader title={t("title")} description={t("description")} />

      <GlassCard className="flex flex-1 flex-col overflow-hidden p-0">
        <div className="flex-1 space-y-4 overflow-y-auto p-6">
          {messages.map((msg, index) => (
            <div
              key={`${msg.role}-${index}`}
              className={`flex gap-3 ${msg.role === "user" ? "justify-end" : ""}`}
            >
              {msg.role === "assistant" && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                  <Bot className="h-4 w-4 text-primary" />
                </div>
              )}
              <div
                className={`max-w-[80%] rounded-xl px-4 py-3 text-sm ${
                  msg.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "border border-white/10 bg-white/5"
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}
          {loading ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              {t("thinking")}
            </div>
          ) : null}
        </div>

        <div className="border-t border-white/10 p-4">
          {error ? (
            <p role="alert" className="mb-3 text-sm text-destructive">
              {error}
            </p>
          ) : null}
          <div className="mb-3 flex flex-wrap gap-2">
            {suggestedQuestions.map((question) => (
              <Badge
                key={question}
                variant="outline"
                className="cursor-pointer hover:bg-accent"
                onClick={() => void sendMessage(question)}
              >
                <Sparkles className="mr-1 h-3 w-3" />
                {question}
              </Badge>
            ))}
          </div>
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder={t("placeholder")}
              disabled={loading}
              className="flex-1 rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-50"
            />
            <Button
              type="submit"
              size="icon"
              className="shrink-0"
              disabled={loading || !input.trim()}
              aria-label={t("send")}
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </GlassCard>
    </div>
  );
}
