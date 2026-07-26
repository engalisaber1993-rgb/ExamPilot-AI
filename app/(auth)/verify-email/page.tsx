import type { Metadata } from "next";
import { Suspense } from "react";

import { AuthCard, SessionProvider, VerifyEmailForm } from "@/features/auth";

export const metadata: Metadata = {
  title: "Verify Email",
  description: "Verify your ExamPilot AI account email address.",
};

export default function VerifyEmailPage() {
  return (
    <SessionProvider>
      <AuthCard
        title="Verify your email"
        description="Confirm your email address to activate your account."
      >
        <Suspense fallback={<p className="text-sm text-muted-foreground">Loading...</p>}>
          <VerifyEmailForm />
        </Suspense>
      </AuthCard>
    </SessionProvider>
  );
}
