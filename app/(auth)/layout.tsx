/** Auth pages use a minimal layout without the main app shell. */
import { LanguageSelector } from "@/features/i18n";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-full bg-gradient-to-b from-background to-background/80">
      <div className="absolute end-4 top-4 z-10">
        <LanguageSelector variant="auth" />
      </div>
      {children}
    </div>
  );
}
