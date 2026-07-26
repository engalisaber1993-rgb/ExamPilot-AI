"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, Mail } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";

type VerifyState = "pending" | "verifying" | "success" | "error" | "awaiting";

export function VerifyEmailForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const email = searchParams.get("email");

  const [state, setState] = useState<VerifyState>(token ? "verifying" : "awaiting");
  const [message, setMessage] = useState<string | null>(null);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (!token) return;

    const verifyToken = token;
    let cancelled = false;

    async function verify() {
      try {
        const response = await fetch(
          `/api/auth/verify-email?token=${encodeURIComponent(verifyToken)}`
        );
        const data = (await response.json()) as { error?: string; message?: string };

        if (cancelled) return;

        if (response.ok) {
          setState("success");
          setMessage(data.message ?? "Email verified successfully.");
          setTimeout(() => router.push(ROUTES.login), 2500);
          return;
        }

        setState("error");
        setMessage(data.error ?? "Verification link is invalid or expired.");
      } catch {
        if (!cancelled) {
          setState("error");
          setMessage("Unable to verify email. Please try again.");
        }
      }
    }

    void verify();

    return () => {
      cancelled = true;
    };
  }, [token, router]);

  async function handleResend() {
    if (!email) {
      setMessage("Enter your email on the registration page to receive a new link.");
      return;
    }

    setResending(true);
    setMessage(null);

    try {
      const response = await fetch("/api/auth/verify-email/resend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await response.json()) as { error?: string; message?: string };

      if (response.ok) {
        setMessage(data.message ?? "Verification email sent.");
      } else {
        setMessage(data.error ?? "Unable to resend verification email.");
      }
    } catch {
      setMessage("Unable to resend verification email.");
    } finally {
      setResending(false);
    }
  }

  if (state === "verifying") {
    return (
      <div className="flex flex-col items-center gap-3 py-6 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden="true" />
        <p className="text-sm text-muted-foreground">Verifying your email...</p>
      </div>
    );
  }

  if (state === "success") {
    return (
      <div className="flex flex-col items-center gap-3 py-6 text-center">
        <CheckCircle2 className="h-10 w-10 text-emerald-500" aria-hidden="true" />
        <p className="text-sm">{message}</p>
        <p className="text-xs text-muted-foreground">Redirecting to sign in...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 py-2 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
        <Mail className="h-6 w-6 text-primary" aria-hidden="true" />
      </div>

      {state === "error" ? (
        <p role="alert" className="text-sm text-destructive">
          {message}
        </p>
      ) : (
        <p className="text-sm text-muted-foreground">
          {email
            ? `We sent a verification link to ${email}. Check your inbox to activate your account.`
            : "Check your inbox for a verification link to activate your account."}
        </p>
      )}

      {message && state !== "error" ? (
        <p className="text-xs text-muted-foreground">{message}</p>
      ) : null}

      <div className="flex flex-col gap-2">
        {email ? (
          <Button
            type="button"
            variant="outline"
            onClick={handleResend}
            disabled={resending}
          >
            {resending ? (
              <>
                <Loader2 className="animate-spin" aria-hidden="true" />
                Sending...
              </>
            ) : (
              "Resend verification email"
            )}
          </Button>
        ) : null}
        <Button asChild variant="ghost">
          <Link href={ROUTES.login}>Back to sign in</Link>
        </Button>
      </div>
    </div>
  );
}
