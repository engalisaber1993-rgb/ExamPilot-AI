import Link from "next/link";
import { Sparkles, Calendar } from "lucide-react";
import { cfmService } from "@/services/certifications/cfm";
import { ROUTES } from "@/constants/routes";
import { GlassCard, ExamCountdown } from "@/features/shared";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function WelcomeCard() {
  const userProfile = cfmService.getUserProfile();

  return (
    <GlassCard glow className="relative overflow-hidden">
      <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-primary/20 blur-2xl" />
      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <Badge variant="secondary" className="gap-1">
            <Sparkles className="h-3 w-3" />
            CFM Certification Track
          </Badge>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Welcome back, {userProfile.name.split(" ")[0]}!
          </h2>
          <p className="max-w-lg text-muted-foreground">
            You&apos;re making great progress toward your{" "}
            <span className="font-medium text-foreground">
              {userProfile.certification}
            </span>{" "}
            certification. Keep up the momentum!
          </p>
        </div>
        <div className="flex flex-col items-start gap-2 sm:items-end">
          <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2">
            <Calendar className="h-4 w-4 text-primary" />
            <div className="text-sm">
              <span className="text-muted-foreground">Exam in </span>
              <span className="font-bold text-primary">
                <ExamCountdown examDate={userProfile.examDate} /> days
              </span>
            </div>
          </div>
          <Button asChild size="sm">
            <Link href={ROUTES.study}>Continue Studying</Link>
          </Button>
        </div>
      </div>
    </GlassCard>
  );
}
